const { getAllArticlesByFloor } = require("../models/articleModel");

async function getArticleData(req, res) {
  const loc = req.query.Loc || "G-4";
  const data = await getAllArticlesByFloor(loc);

  // Phân loại theo Type_Article
  const lnaData = data.filter((d) => ["LNA", "3MA"].includes(d.Type_Article));
  const qiData = data.filter((d) => d.Type_Article === "QI");
  const tnData = data.filter((d) => d.Type_Article === "TN");

  res.json({
    loc,
    depName: [...new Set(data.map((d) => d.DepName))],
    detail: data,
    summary: {
      lna: lnaData.length,
      qi: qiData.length,
      tn: tnData.length,
      total: data.length,
    },
  });
}

module.exports = { getArticleData };
