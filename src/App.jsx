import React, { useState } from "react";
import { UploadCloud, File, Files } from "lucide-react";
import axios from "axios";

export default function FileUploadUI() {
  const [mode, setMode] = useState("single");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [agentName, setAgentName] = useState("");
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e) => {
    if (mode === "single") {
      setFiles([e.target.files[0]]);
    } else {
      setFiles(Array.from(e.target.files));
    }
  };

  const uploadSingleFile = async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    // ✅ OPTIONAL AGENT NAME
    formData.append(
      "agent_name",
      agentName?.trim() ? agentName.trim() : "Unknown"
    );

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await axios.post(
          "https://YOUR_N8N_DOMAIN/webhook/upload-call",
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (progressEvent) => {
              const percent = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setProgress(percent);
            },
          }
        );
        return;
      } catch (err) {
        if (attempt === 2) throw err;
      }
    }
  };

  const handleUpload = async () => {
    if (!files.length) return alert("No files selected");

    setLoading(true);
    setProgress(0);

    try {
      for (const file of files) {
        await uploadSingleFile(file);
      }

      alert("Upload successful → n8n pipeline triggered");
      setFiles([]);
      setProgress(0);
    } catch (err) {
      console.error(err);
      alert("Upload failed. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Call Upload Portal
        </h1>

        {/* Optional Agent Name */}
        <input
          type="text"
          placeholder="Agent Name (optional)"
          value={agentName}
          onChange={(e) => setAgentName(e.target.value)}
          className="w-full mb-4 p-3 rounded-lg bg-gray-800 text-white outline-none"
        />

        {/* Mode Toggle */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setMode("single")}
            className={`flex-1 p-3 rounded-xl ${
              mode === "single"
                ? "bg-blue-600"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            <File size={18} /> Single
          </button>

          <button
            onClick={() => setMode("bulk")}
            className={`flex-1 p-3 rounded-xl ${
              mode === "bulk"
                ? "bg-purple-600"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            <Files size={18} /> Bulk
          </button>
        </div>

        {/* Upload Area */}
        <div className="border-2 border-dashed border-gray-500 rounded-xl p-8 text-center">
          <UploadCloud className="mx-auto mb-4" size={40} />
          <input
            type="file"
            accept="audio/*"
            multiple={mode === "bulk"}
            onChange={handleFileChange}
          />
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mt-4">
            {files.map((f, i) => (
              <p key={i}>{f.name}</p>
            ))}
          </div>
        )}

        {/* Progress */}
        {loading && <p className="mt-4">Uploading... {progress}%</p>}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={loading}
          className="w-full mt-6 p-3 bg-green-600 rounded-xl"
        >
          {loading ? "Uploading..." : "Upload & Analyze"}
        </button>
      </div>
    </div>
  );
}