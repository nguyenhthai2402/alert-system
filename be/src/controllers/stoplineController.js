const { getStoplineByBuilding } = require("../models/stoplineModel");

async function getStoplineData(req, res) {
  const builiding = req.query.builiding || "G4";
  const data = await getStoplineByBuilding(builiding);
  const leans = [...new Set(data.map((d) => d.Lean))];
  res.json({ builiding, leans, detail: data });
}

module.exports = { getStoplineData };
