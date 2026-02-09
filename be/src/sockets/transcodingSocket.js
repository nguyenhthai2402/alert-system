const cron = require("node-cron");
const { tvConfig } = require("../config/tvConfig");
const {
  getTranscoding3DaysByFloor,
  getTranscoding1HourByFloor,
} = require("../models/transcodingModel");

let io;

// Map để lưu trữ socket.id theo IP của TV
const tvSockets = new Map();

function setSocketIO(socketIO) {
  io = socketIO;
}

// Hàm để đăng ký TV khi socket kết nối (được gọi từ socketHandler)
function registerTV(ip, socketId) {
  // Kiểm tra xem IP có trong cấu hình không
  if (!tvConfig[ip]) {
    return false;
  }

  tvSockets.set(ip, socketId);

  return true;
}

// Hàm để hủy đăng ký TV khi socket ngắt kết nối
function unregisterTV(socketId) {
  // Tìm IP theo socketId
  let foundIp = null;
  for (let [ip, sid] of tvSockets.entries()) {
    if (sid === socketId) {
      foundIp = ip;
      break;
    }
  }

  if (foundIp) {
    tvSockets.delete(foundIp);
  }
}

// Hàm để lấy danh sách TV đang kết nối
function getConnectedTVs() {
  const connected = [];
  for (const [ip, socketId] of tvSockets.entries()) {
    if (tvConfig[ip]) {
      connected.push({
        ip,
        socketId,
        floor: tvConfig[ip].transcodingFloor,
        config: tvConfig[ip],
      });
    }
  }
  return connected;
}

// Hàm check và gửi thông báo cho từng TV theo IP
async function checkAndNotify() {
  try {
    let total3DaysNotifications = 0;
    let total1HourNotifications = 0;

    // Lặp qua tất cả các TV đang kết nối
    for (const [ip, socketId] of tvSockets.entries()) {
      const config = tvConfig[ip];
      if (!config) {
        continue;
      }

      const floor = config.transcodingFloor;

      // Check dữ liệu 3 ngày tới cho floor của TV này
      const threeDaysData = await getTranscoding3DaysByFloor(floor);

      if (threeDaysData.length > 0 && io) {
        total3DaysNotifications++;
        // Gửi thông báo tới TV cụ thể qua socketId
        io.to(socketId).emit("transcoding-notification", {
          type: "3-days-before",
          message: `Có ${threeDaysData.length} lịch downtime trong 3 ngày tới`,
          data: threeDaysData,
          timestamp: new Date(),
          ip: ip,
          floor: floor,
        });
      }

      // Check dữ liệu 1 giờ tới cho floor của TV này
      const oneHourData = await getTranscoding1HourByFloor(floor);

      if (oneHourData.length > 0 && io) {
        total1HourNotifications++;
        // Gửi thông báo tới TV cụ thể qua socketId
        io.to(socketId).emit("transcoding-notification", {
          type: "1-hour-before",
          message: `Có ${oneHourData.length} lịch downtime trong 1 giờ tới`,
          data: oneHourData,
          timestamp: new Date(),
          ip: ip,
          floor: floor,
        });
      }
    }
  } catch (error) {
    console.error("Lỗi:", error.message);
  }
}

// Schedule chạy mỗi 5 phút
// cron.schedule("*/5 * * * *", async () => {
//   await checkAndNotify();
// });

// Schedule chạy vào đầu mỗi giờ (00 phút)
cron.schedule("0 * * * *", async () => {
  await checkAndNotify();
});

// Schedule chạy vào mỗi nửa giờ (30 phút)
cron.schedule("30 * * * *", async () => {
  await checkAndNotify();
});

module.exports = {
  setSocketIO,
  registerTV,
  unregisterTV,
  getConnectedTVs,
  checkAndNotify,
};
