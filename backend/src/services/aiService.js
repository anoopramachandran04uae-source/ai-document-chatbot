const axios = require("axios");

const generateAIResponse = async (context, question) => {
  const prompt = `
You are an AI assistant.

Answer the question only from the provided document context.

If answer is not available in the context, say:
"I could not find the answer in the document."

DOCUMENT CONTEXT:
${context}

QUESTION:
${question}
`;

  const response = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3",
    prompt,
    stream: false,
  });

  return response.data.response;
};

module.exports = {
  generateAIResponse,
};
