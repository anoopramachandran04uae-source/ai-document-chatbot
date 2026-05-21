import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append("document", file);

  return api.post("/documents/upload", formData);
};

export const getDocuments = () => {
  return api.get("/documents");
};

export const askQuestion = (documentId, question) => {
  return api.post("/chat/ask", {
    documentId,
    question,
  });
};

export const getChatHistory = (documentId) => {
  return api.get(`/chat/history/${documentId}`);
};
