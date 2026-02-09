const { getDowntimeByFloor } = require("../models/downtimeModel");

async function getDowntimeData(req, res) {
  const floor = req.query.floor || "G-F4";
  const data = await getDowntimeByFloor(floor);
  const lines = [...new Set(data.map((d) => d.Line))];
  res.json({ floor, lines, detail: data });
}

module.exports = { getDowntimeData };
