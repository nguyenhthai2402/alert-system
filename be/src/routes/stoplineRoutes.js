const express = require("express");
const router = express.Router();

const { getStoplineData } = require("../controllers/stoplineController");

router.get("/", getStoplineData);

module.exports = router;
