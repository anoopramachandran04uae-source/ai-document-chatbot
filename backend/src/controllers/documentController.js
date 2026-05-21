const fs = require("fs");
const Document = require("../models/Document");
const { chunkText } = require("../utils/textChunker");
const { PDFParse } = require("pdf-parse");

const uploadDocument = async (req, res) => {
  try {
    console.log("REQ FILE:", req.file);
    console.log("REQ BODY:", req.body);

    if (!req.file) {
      return res.status(400).json({
        message: "PDF file is required",
      });
    }

    // Read uploaded PDF
    const dataBuffer = fs.readFileSync(req.file.path);

    // Extract text from PDF
    const parser = new PDFParse({
      data: dataBuffer,
    });

    const pdfData = await parser.getText();
    const chunks = chunkText(pdfData.text);
    // Save document in MongoDB
    const document = await Document.create({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      text: pdfData.text,
      chunks: chunks.map((chunk, index) => ({
        content: chunk,
        chunkIndex: index,
      })),
    });

    return res.status(200).json({
      message: "PDF uploaded, chunked, and saved successfully",
      data: {
        documentId: document._id,
        originalName: document.originalName,
        fileName: document.fileName,
        totalChunks: document.chunks.length,
      },
    });
  } catch (error) {
    console.error("PDF ERROR:", error);

    return res.status(500).json({
      message: "Error processing PDF",
      error: error.message,
    });
  }
};

const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .select("originalName fileName createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Documents fetched successfully",
      data: documents,
    });
  } catch (error) {
    console.error("DOCUMENT LIST ERROR:", error);

    return res.status(500).json({
      message: "Error fetching documents",
      error: error.message,
    });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
};
