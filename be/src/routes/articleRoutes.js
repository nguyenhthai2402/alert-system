const express = require("express");
const router = express.Router();
const { getArticleData } = require("../controllers/articleController");

router.get("/", getArticleData);

module.exports = router;
