const express = require("express");
const router = express.Router();
const { getDowntimeData } = require("../controllers/downtimeController");

router.get("/", getDowntimeData);

module.exports = router;
