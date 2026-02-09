const { getDowntimeByFloor } = require("../models/downtimeModel");
const { secondsToHMS, runJob } = require("../utils/index");

function initDowntimeSocket(io, cache, tvConfig) {
  // Định nghĩa hàm format dữ liệu downtime
  const formatDowntimeData = (data, floor) => {
    return {
      floor: floor,
      lines: [...new Set(data.map((d) => d.Line))],
      detail: data,
      summary: {
        total: data.length,
        byStatus: data.reduce((acc, item) => {
          acc[item.status] = (acc[item.status] || 0) + 1;
          return acc;
        }, {}),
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

  // Chạy job cho downtime - 15 giây
  runJob(io, cache, {
    fn: getDowntimeByFloor,
    eventName: "downtimeData",
    cacheKey: "downtime",
    formatFn: formatDowntimeData,
    delay: 15000,
    getParamFn: (config) => config.downtimeFloor,
    tvConfig,
  });

  // Hàm gửi dữ liệu downtime cho socket cụ thể
  function sendDowntimeToSocket(socket, config, cache) {
    const downtimeData = cache.downtime[config.downtimeFloor];
    if (downtimeData) {
      socket.emit("downtimeData", downtimeData);
    }
  }

  return {
    sendDowntimeToSocket,
  };
}

module.exports = initDowntimeSocket;
