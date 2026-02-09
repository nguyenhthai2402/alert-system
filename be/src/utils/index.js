const { tvConfig } = require("../config/tvConfig");

// Hàm lấy config theo IP
function getConfigByIp(ip) {
  return tvConfig[ip] || tvConfig["default"];
}

// Hàm chuyển đổi seconds sang format hh:mm:ss
function secondsToHMS(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");
}

// Hàm xử lý data từ backend
function processBackendData(data) {
  if (!data) return data;
  return data;
}

// Hàm kiểm tra dữ liệu có thay đổi không
function isEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Hàm chạy job với tham số động
function runJob(io, cache, options) {
  const { fn, eventName, cacheKey, formatFn, delay, getParamFn, tvConfig } =
    options;

  const execute = async () => {
    try {
      // Lấy danh sách các tham số cần lấy dữ liệu
      const allParams = [
        ...new Set(Object.values(tvConfig).map((config) => getParamFn(config))),
      ];

      // Lấy dữ liệu cho từng tham số
      for (const param of allParams) {
        try {
          const data = await fn(param);
          const processedData = processBackendData(data);
          updateAndEmit(
            io,
            cache,
            eventName,
            cacheKey,
            processedData,
            formatFn,
            param,
            tvConfig
          );
        } catch (err) {
          console.error(`${eventName} error for ${param}:`, err.message);
        }
      }
    } catch (err) {
      console.error(`${eventName} general error:`, err);
    } finally {
      setTimeout(execute, delay);
    }
  };
  execute();
}

// Cập nhật cache và emit cho tất cả socket
function updateAndEmit(
  io,
  cache,
  eventName,
  cacheKey,
  newData,
  formatFn,
  param,
  tvConfig
) {
  const formattedData = formatFn(newData, param);

  // Kiểm tra xem dữ liệu có thay đổi không
  if (!isEqual(cache[cacheKey][param], formattedData)) {
    // Cập nhật cache
    cache[cacheKey][param] = formattedData;

    // Gửi đến tất cả socket có config phù hợp
    io.sockets.sockets.forEach((socket) => {
      const ip = socket.handshake.address.replace("::ffff:", "");
      const config = getConfigByIp(ip, tvConfig);

      // Kiểm tra xem socket này có cần dữ liệu này không
      let shouldSend = false;
      if (cacheKey === "downtime" && config.downtimeFloor === param) {
        shouldSend = true;
      } else if (cacheKey === "stopline" && config.stoplineBuilding === param) {
        shouldSend = true;
      } else if (cacheKey === "article" && config.articleLoc === param) {
        shouldSend = true;
      }

      if (shouldSend) {
        socket.emit(eventName, formattedData);
      }
    });
  }
}

module.exports = {
  getConfigByIp,
  secondsToHMS,
  processBackendData,
  isEqual,
  runJob,
  updateAndEmit,
};
