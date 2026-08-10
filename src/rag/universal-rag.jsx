// UniversalRAG.jsx
// deps: npm install react-markdown remark-gfm

import { useState, useRef, useEffect } from "react";
import { backendUrl, FileChip, TypingIndicator } from "../lib/functions";
import Message from "./Message";

const DEFAULT_BACKEND_URL = backendUrl ? backendUrl : "http://localhost:8000";

const SUPPORTED_FILE_TYPES = [
  ".pdf", ".doc", ".docx", ".ppt", ".pptx",
  ".xls", ".xlsx", ".odt", ".odp", ".ods",
  ".txt", ".md", ".markdown", ".csv", ".tsv",
  ".html", ".htm", ".xhtml", ".xml", ".rtf",
  ".png", ".jpg", ".jpeg", ".tif", ".tiff",
  ".webp", ".gif", ".bmp", ".svg",
  ".json", ".jsonl", ".ndjson",
].join(",");

// ── API helpers ───────────────────────────────────────────────────────────────

async function uploadFiles(backendUrl, files) {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch(`${backendUrl}/api/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function askQuestion(backendUrl, query, sessionId) {
  const res = await fetch(`${backendUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      session_id: sessionId || undefined,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function UniversalRAG() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! Upload files from the sidebar and ask me anything. I'll search through your documents to find accurate answers.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [indexedFiles, setIndexedFiles] = useState([]);
  const [uploadError, setUploadError] = useState(null);
  const [chatError, setChatError] = useState(null);
  const [sessionId, setSessionId] = useState(
    () => localStorage.getItem("universal_rag_session_id") || ""
  );

  console.log("Index file", indexedFiles)
  const textareaRef = useRef(null);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [input]);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  async function handleUpload(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadFiles(DEFAULT_BACKEND_URL, files);
      setIndexedFiles((prev) => {
        const existing = new Set(prev.map((f) => f.filename));
        const newFiles = (result.files || []).filter((f) => !existing.has(f.filename));
        return [...prev, ...newFiles];
      });
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setChatError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);
    try {
      const result = await askQuestion(DEFAULT_BACKEND_URL, text, sessionId);
      if (result.session_id && result.session_id !== sessionId) {
        setSessionId(result.session_id);
        localStorage.setItem("universal_rag_session_id", result.session_id);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.response || "No response returned.",
          context: result.context || [],
        },
      ]);
    } catch (err) {
      setChatError(err.message);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Error: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-white font-sans">

      {/* ── Sidebar ──────────────────────────────────────────────────────────── */}
      <aside className="w-60 shrink-0 flex flex-col h-full border-r border-gray-200 bg-gray-50 overflow-hidden">

        {/* Sidebar header */}
        <div className="px-4 py-3.5 border-b border-gray-200 shrink-0">
          <p className="text-[10px] font-bold text-gray-400 tracking-widest m-0 uppercase">
            Knowledge Base
          </p>
        </div>

        {/* Upload zone */}
        <div className="p-3 shrink-0">
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl py-5 px-3 text-center cursor-pointer transition-all
              ${uploading
                ? "border-blue-300 bg-blue-50"
                : "border-gray-300 hover:border-gray-400 hover:bg-gray-100"
              }`}
          >
            <p className="text-lg mb-1 leading-none m-0">
              {uploading ? "⏳" : "⬆"}
            </p>
            <p className="text-xs text-gray-500 m-0">
              {uploading ? "Uploading…" : "Drop files or click to upload"}
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={SUPPORTED_FILE_TYPES}
            className="hidden"
            onChange={handleUpload}
          />
          {uploadError && (
            <p className="text-xs text-red-500 mt-2 m-0">⚠️ {uploadError}</p>
          )}
        </div>

        {/* Indexed files list */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {indexedFiles.length > 0 ? (
            <>
              <p className="text-[10px] font-bold text-gray-400 tracking-wider mb-2 m-0 uppercase">
                Indexed Files
              </p>
              {indexedFiles.map((f, i) => (
                <FileChip key={i} file={f} />
              ))}
            </>
          ) : (
            <p className="text-xs text-gray-400 text-center mt-4 m-0">
              No files indexed yet
            </p>
          )}
        </div>
      </aside>

      {/* ── Main chat area ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">

        {/* Header */}
        <header className="shrink-0 flex items-center gap-3 px-6 py-3.5 border-b border-gray-200 bg-white">
          <h1 className="text-sm font-semibold text-gray-900 m-0">Universal RAG</h1>
          {indexedFiles.length > 0 && (
            <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-0.5 rounded-md">
              {indexedFiles.length} file{indexedFiles.length !== 1 ? "s" : ""} indexed
            </span>
          )}
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5">
          {messages.map((msg, i) => (
            <Message key={i} msg={msg} />
          ))}
          {loading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="shrink-0 px-6 pb-5 pt-3 border-t border-gray-200 bg-white">
          {chatError && (
            <p className="text-xs text-red-500 mb-2 m-0">⚠️ {chatError}</p>
          )}
          <div className="flex items-end gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 focus-within:border-gray-400 focus-within:bg-white transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your documents… (Enter to send, Shift+Enter for newline)"
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-gray-900 leading-relaxed placeholder-gray-400 overflow-auto font-sans"
              style={{ maxHeight: 120 }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              aria-label="Send"
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold transition-all
                ${input.trim() && !loading
                  ? "bg-gray-900 text-white cursor-pointer hover:bg-gray-700 active:scale-95"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
            >
              ↑
            </button>
          </div>
          <p className="text-[11px] text-gray-400 text-center mt-2 m-0">
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
}