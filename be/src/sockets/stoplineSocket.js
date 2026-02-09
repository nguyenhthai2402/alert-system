const { getStoplineByBuilding } = require("../models/stoplineModel");
const { secondsToHMS, runJob } = require("../utils/index");

function initStoplineSocket(io, cache, tvConfig) {
  // Định nghĩa hàm format dữ liệu stopline
  const formatStoplineData = (data, building) => {
    return {
      building: building,
      leans: [...new Set(data.map((d) => d.Lean))],
      detail: data,
      summary: {
        total: data.length,
        totalDuration: secondsToHMS(
          data.reduce(
            (sum, item) => sum + (Math.abs(item.total_seconds) || 0),
            0
          )
        ),
        avgDuration:
          data.length > 0
            ? secondsToHMS(
                Math.round(
                  data.reduce(
                    (sum, item) => sum + (Math.abs(item.total_seconds) || 0),
                    0
                  ) / data.length
                )
              )
            : "00:00:00",
      },
    };
  };

  // Chạy job cho stopline - 20 giây
  runJob(io, cache, {
    fn: getStoplineByBuilding,
    eventName: "stoplineData",
    cacheKey: "stopline",
    formatFn: formatStoplineData,
    delay: 20000,
    getParamFn: (config) => config.stoplineBuilding,
    tvConfig,
  });

  // Hàm gửi dữ liệu stopline cho socket cụ thể
  function sendStoplineToSocket(socket, config, cache) {
    const stoplineData = cache.stopline[config.stoplineBuilding];
    if (stoplineData) {
      socket.emit("stoplineData", stoplineData);
    }
  }

  return {
    sendStoplineToSocket,
  };
}

module.exports = initStoplineSocket;
