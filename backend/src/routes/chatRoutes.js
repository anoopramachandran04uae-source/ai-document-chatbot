const express = require("express");

const { askAI, getChatHistory } = require("../controllers/chatController");

const router = express.Router();

router.post("/ask", askAI);

router.get("/history/:documentId", getChatHistory);

module.exports = router;
