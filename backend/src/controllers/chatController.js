const Document = require("../models/Document");
const { generateAIResponse } = require("../services/aiService");
const Chat = require("../models/Chat");

const findRelevantChunks = (chunks, question) => {
  const questionWords = question
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const scoredChunks = chunks.map((chunk) => {
    const content = chunk.content.toLowerCase();

    let score = 0;

    questionWords.forEach((word) => {
      if (content.includes(word)) {
        score++;
      }
    });

    return {
      content: chunk.content,
      chunkIndex: chunk.chunkIndex,
      score,
    };
  });

  return scoredChunks
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
};

const askAI = async (req, res) => {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({
        message: "documentId and question are required",
      });
    }

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    let relevantChunks = findRelevantChunks(document.chunks, question);

    if (relevantChunks.length === 0) {
      relevantChunks = document.chunks.slice(0, 3).map((chunk) => ({
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
        score: 0,
      }));
    }

    const context = relevantChunks
      .map((chunk) => chunk.content)
      .join("\n\n---\n\n");

    const answer = await generateAIResponse(context, question);

    await Chat.create({
      documentId,
      question,
      answer,
    });

    return res.status(200).json({
      message: "AI response generated successfully",
      data: {
        question,
        answer,
        usedChunks: relevantChunks.map((chunk) => ({
          chunkIndex: chunk.chunkIndex,
          score: chunk.score,
        })),
      },
    });
  } catch (error) {
    console.error("AI ERROR:", error);

    return res.status(500).json({
      message: "Error generating AI response",
      error: error.message,
    });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const { documentId } = req.params;

    const chats = await Chat.find({
      documentId,
    }).sort({
      createdAt: 1,
    });

    return res.status(200).json({
      message: "Chat history fetched successfully",
      data: chats,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching chat history",
    });
  }
};

module.exports = {
  askAI,
  getChatHistory,
};
