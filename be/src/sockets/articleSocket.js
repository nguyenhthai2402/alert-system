const { getAllArticlesByFloor } = require("../models/articleModel");
const { secondsToHMS, runJob } = require("../utils/index");

function initArticleSocket(io, cache, tvConfig) {
  // Định nghĩa hàm format dữ liệu article
  const formatArticleData = (data, loc) => {
    const lnaData = data.filter((d) => ["LNA", "3MA"].includes(d.Type_Article));
    const qiData = data.filter((d) => d.Type_Article === "QI");
    const tnData = data.filter((d) => d.Type_Article === "TN");

    const totalSeconds = data.reduce(
      (sum, item) => sum + (Math.abs(item.total_seconds) || 0),
      0
    );

    return {
      Loc: loc,
      depName: [...new Set(data.map((d) => d.DepName))],
      detail: data,
      summary: {
        lna: lnaData.length,
        qi: qiData.length,
        tn: tnData.length,
        total: data.length,
        avgDuration:
          data.length > 0
            ? secondsToHMS(Math.round(totalSeconds / data.length))
            : "00:00:00",
      },
    };
  };

  // Chạy job cho article - 25 giây
  runJob(io, cache, {
    fn: getAllArticlesByFloor,
    eventName: "articleData",
    cacheKey: "article",
    formatFn: formatArticleData,
    delay: 25000,
    getParamFn: (config) => config.articleLoc,
    tvConfig,
  });

  // Hàm gửi dữ liệu article cho socket cụ thể
  function sendArticleToSocket(socket, config, cache) {
    const articleData = cache.article[config.articleLoc];
    if (articleData) {
      socket.emit("articleData", articleData);
    }
  }

  return {
    sendArticleToSocket,
  };
}

module.exports = initArticleSocket;
