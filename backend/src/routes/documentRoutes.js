const express = require("express");
const upload = require("../middlewares/uploadMiddleware");

const {
  uploadDocument,
  getDocuments,
} = require("../controllers/documentController");

const router = express.Router();

router.post("/upload", upload.single("document"), uploadDocument);

router.get("/", getDocuments);

module.exports = router;
