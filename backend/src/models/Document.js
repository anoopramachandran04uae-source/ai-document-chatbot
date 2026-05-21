const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    originalName: String,
    fileName: String,
    filePath: String,
    text: String,
    chunks: [
      {
        content: String,
        chunkIndex: Number,
      },
    ],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Document", documentSchema);
