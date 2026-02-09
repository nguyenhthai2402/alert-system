const { tvConfig } = require("../config/tvConfig");
const transcodingSocket = require("../sockets/transcodingSocket");
const { getConfigByIp } = require("../utils/index");

const initDowntimeSocket = require("./downtimeSocket");
const initStoplineSocket = require("./stoplineSocket");
const initArticleSocket = require("./articleSocket");

// Cache lưu theo từng tầng
let cache = {
  downtime: {},
  stopline: {},
  article: {},
};

function initSocket(io) {
  // Khởi tạo các socket module
  const downtimeSocket = initDowntimeSocket(io, cache, tvConfig);
  const stoplineSocket = initStoplineSocket(io, cache, tvConfig);
  const articleSocket = initArticleSocket(io, cache, tvConfig);

  io.on("connection", (socket) => {
    const ip = socket.handshake.address.replace("::ffff:", "");
    const config = getConfigByIp(ip, tvConfig);

    // Đăng ký TV với scheduler service nếu IP có trong config
    if (tvConfig[ip]) {
      transcodingSocket.registerTV(ip, socket.id);

      // Gửi config cho client
      socket.emit("tvConfig", config);

      // Gửi thông báo đăng ký thành công
      socket.emit("tv-registered", {
        success: true,
        ip: ip,
        floor: config.transcodingFloor,
        message: "TV đã được đăng ký thành công",
      });
    } else {
      socket.emit("tv-registration-failed", {
        success: false,
        ip: ip,
        message: "IP không có trong cấu hình TV",
      });
    }

    // Gửi dữ liệu hiện tại cho client từ cache
    sendDataToSocket(socket, config, cache, {
      downtimeSocket,
      stoplineSocket,
      articleSocket,
    });

    socket.on("disconnect", () => {
      // Hủy đăng ký TV khỏi scheduler service
      transcodingSocket.unregisterTV(socket.id);
    });

    // Thêm sự kiện để client có thể yêu cầu kiểm tra thủ công
    socket.on("request-transcoding-check", () => {
      // Kiểm tra và gửi thông báo ngay lập tức cho TV này
      checkTranscodingForTV(ip, socket.id, config);
    });
  });
}

// Gửi dữ liệu cho socket cụ thể
async function sendDataToSocket(socket, config, cache, socketModules) {
  const { downtimeSocket, stoplineSocket, articleSocket } = socketModules;

  // Downtime
  downtimeSocket.sendDowntimeToSocket(socket, config, cache);

  // Stopline
  stoplineSocket.sendStoplineToSocket(socket, config, cache);

  // Article
  articleSocket.sendArticleToSocket(socket, config, cache);
}

// Hàm check transcoding cho một TV cụ thể
async function checkTranscodingForTV(ip, socketId, config) {
  try {
    if (!config || !tvConfig[ip]) {
      return;
    }

    const floor = config.transcodingFloor;

    // Check dữ liệu 3 ngày tới
    const threeDaysData = await getTranscoding3DaysByFloor(floor);
    if (threeDaysData.length > 0) {
      io.to(socketId).emit("transcoding-notification", {
        type: "3-days-before",
        message: `Có ${threeDaysData.length} lịch downtime trong 3 ngày tới`,
        data: threeDaysData,
        timestamp: new Date(),
        ip: ip,
        floor: floor,
      });
    }

    // Check dữ liệu 1 giờ tới
    const oneHourData = await getTranscoding1HourByFloor(floor);
    if (oneHourData.length > 0) {
      io.to(socketId).emit("transcoding-notification", {
        type: "1-hour-before",
        message: `Có ${oneHourData.length} lịch downtime trong 1 giờ tới`,
        data: oneHourData,
        timestamp: new Date(),
        ip: ip,
        floor: floor,
      });
    }
  } catch (error) {
    console.error(`Lỗi khi check transcoding cho TV ${ip}:`, error.message);
  }
}

module.exports = { initSocket };
