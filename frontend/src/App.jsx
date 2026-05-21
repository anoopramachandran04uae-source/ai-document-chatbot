import { useEffect, useState } from "react";
import {
  uploadDocument,
  getDocuments,
  askQuestion,
  getChatHistory,
} from "./services/api";

function App() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [question, setQuestion] = useState("");
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadDocuments = async () => {
    const response = await getDocuments();
    setDocuments(response.data.data);
  };

  const loadChatHistory = async (documentId) => {
    const response = await getChatHistory(documentId);
    setChats(response.data.data);
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async () => {
    if (!file) return alert("Please select a PDF file");

    setLoading(true);

    try {
      await uploadDocument(file);
      setFile(null);
      await loadDocuments();
      alert("Document uploaded successfully");
    } catch (error) {
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDocument = async (doc) => {
    setSelectedDocument(doc);
    await loadChatHistory(doc._id);
  };

  const handleAsk = async () => {
    if (!selectedDocument) return alert("Please select a document");
    if (!question.trim()) return alert("Please enter a question");

    setLoading(true);

    try {
      const response = await askQuestion(selectedDocument._id, question);

      setChats((prev) => [
        ...prev,
        {
          question,
          answer: response.data.data.answer,
        },
      ]);

      setQuestion("");
    } catch (error) {
      alert("Failed to get AI response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-4xl font-bold text-center text-blue-700 mb-6">
        AI Document Chatbot
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="text-xl font-semibold mb-4">Upload PDF</h2>

          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-4"
          />

          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg"
          >
            {loading ? "Processing..." : "Upload"}
          </button>

          <h2 className="text-xl font-semibold mt-8 mb-4">Documents</h2>

          <div className="space-y-2">
            {documents.map((doc) => (
              <button
                key={doc._id}
                onClick={() => handleSelectDocument(doc)}
                className={`w-full text-left p-3 rounded-lg border ${
                  selectedDocument?._id === doc._id
                    ? "bg-blue-100 border-blue-500"
                    : "bg-gray-50"
                }`}
              >
                {doc.originalName}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-xl shadow p-5 flex flex-col h-[75vh]">
          <h2 className="text-xl font-semibold mb-4">
            {selectedDocument
              ? `Chat with: ${selectedDocument.originalName}`
              : "Select a document to chat"}
          </h2>

          <div className="flex-1 overflow-y-auto border rounded-lg p-4 bg-gray-50 mb-4 space-y-4">
            {chats.map((chat, index) => (
              <div key={index}>
                <div className="bg-blue-100 p-3 rounded-lg mb-2">
                  <strong>You:</strong> {chat.question}
                </div>

                <div className="bg-white p-3 rounded-lg border">
                  <strong>AI:</strong> {chat.answer}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask question from selected document..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 border rounded-lg px-4 py-2"
            />

            <button
              onClick={handleAsk}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-lg"
            >
              {loading ? "Thinking..." : "Ask"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
