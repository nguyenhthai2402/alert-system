const express = require("express");
const router = express.Router();
const {
  getTranscoding3Days,
  getTranscoding1Hour,
} = require("../controllers/transcodingController");

router.get("/three-days", getTranscoding3Days);
router.get("/one-hour", getTranscoding1Hour);

module.exports = router;
