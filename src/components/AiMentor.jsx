import { useState, useEffect, useRef } from "react";

export default function AiMentor({ student, API_URL, authHeader }) {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(() => "chat-" + Date.now());
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const chatEndRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadHistory = async () => {
    try {
      const res = await fetch(API_URL + "/ai/history", { headers: authHeader });
      const data = await res.json();
      if (!data.history) return;

      const grouped = {};
      data.history.forEach((item) => {
        const sid = item.sessionId || "default";
        if (!grouped[sid]) {
          grouped[sid] = { id: sid, title: item.sessionTitle || item.question.slice(0, 28), msgs: [] };
        }
        grouped[sid].msgs.push({
          id: item._id,
          question: item.question,
          fileName: item.fileName,
          answer: item.answer,
        });
      });
      const list = Object.values(grouped).reverse();
      setSessions(list);
      if (list.length > 0 && messages.length === 0) {
        setActiveSessionId(list[0].id);
        setMessages(list[0].msgs);
      }
    } catch {}
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const startNewChat = () => {
    const newId = "chat-" + Date.now();
    setActiveSessionId(newId);
    setMessages([]);
    setAttachment(null);
  };

  const selectSession = (sess) => {
    setActiveSessionId(sess.id);
    setMessages(sess.msgs);
  };

  const deleteSession = async (e, sid) => {
    e.stopPropagation();
    try {
      await fetch(API_URL + "/ai/history?sessionId=" + encodeURIComponent(sid), { method: "DELETE", headers: authHeader });
      const remaining = sessions.filter((s) => s.id !== sid);
      setSessions(remaining);
      if (activeSessionId === sid) startNewChat();
    } catch {}
  };
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    if (file.type.startsWith("image/")) {
      reader.onload = () => {
        setAttachment({ type: "image", name: file.name, mime: file.type, base64: reader.result.split(",")[1], preview: reader.result });
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = () => setAttachment({ type: "file", name: file.name, text: reader.result });
      reader.readAsText(file);
    }
    e.target.value = "";
  };

  const handleStop = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setLoading(false);
    }
  };

  const handleAsk = async (e, customPrompt = null) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt !== null ? customPrompt : question.trim();
    if ((!promptToSend && !attachment) || loading) return;

    const currentFile = attachment;
    if (customPrompt === null) setQuestion("");
    setAttachment(null);
    setLoading(true);

    const msgId = Date.now();
    const titleForSession = messages.length === 0 ? (promptToSend || currentFile?.name || "New Chat").slice(0, 30) : null;

    setMessages((prev) => [
      ...prev,
      { id: msgId, question: promptToSend || "Analyze attached file", fileName: currentFile?.name || null, imagePreview: currentFile?.preview || null, answer: "" },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(API_URL + "/ai/ask", {
        method: "POST",
        headers: authHeader,
        signal: controller.signal,
        body: JSON.stringify({
          question: promptToSend,
          course: student.course,
          sessionId: activeSessionId,
          sessionTitle: titleForSession,
          imageBase64: currentFile?.base64 || null,
          imageMime: currentFile?.mime || null,
          fileText: currentFile?.text || null,
          fileName: currentFile?.name || null,
        }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") { setLoading(false); break; }
          try {
            const parsed = JSON.parse(payload);
            if (parsed.text) {
              setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, answer: m.answer + parsed.text } : m)));
            }
          } catch {}
        }
      }
      loadHistory();
    } catch (err) {
      if (err.name !== "AbortError") {
        setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, answer: m.answer || "⚠️ Connection failed." } : m)));
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };
  const renderFormattedText = (text) => {
    if (!text) return null;
    const tick = String.fromCharCode(96);
    const inlineRegex = new RegExp("(\\*\\*.*?\\*\\*|" + tick + "[^" + tick + "]+" + tick + ")", "g");

    return text.split("\n").map((line, lineIdx) => {
      if (line.startsWith("### ")) return <h4 key={lineIdx} style={{ color: "#38bdf8", margin: "12px 0 6px", fontSize: "15.5px", fontWeight: "800" }}>{line.slice(4)}</h4>;
      if (line.startsWith("## ")) return <h3 key={lineIdx} style={{ color: "#34d399", margin: "14px 0 6px", fontSize: "17px", fontWeight: "800" }}>{line.slice(3)}</h3>;

      const parts = line.split(inlineRegex);
      const formattedLine = parts.map((part, pIdx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={pIdx} style={{ color: "#f8fafc", fontWeight: "700" }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith(tick) && part.endsWith(tick) && part.length > 2) {
          return <code key={pIdx} style={{ background: "rgba(56,189,248,0.16)", color: "#38bdf8", padding: "2px 6px", borderRadius: "5px", fontFamily: "monospace", fontSize: "12.5px" }}>{part.slice(1, -1)}</code>;
        }
        return part;
      });
      return <div key={lineIdx} style={{ minHeight: line.trim() === "" ? "8px" : "auto" }}>{formattedLine}</div>;
    });
  };

  const containerStyle = isFullScreen
    ? { position: "fixed", inset: 0, zIndex: 9999, background: "#070b14", display: "flex", height: "100vh" }
    : { display: "flex", height: "calc(100vh - 56px)", minHeight: "600px", background: "#080c17", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.09)", overflow: "hidden" };

  return (
    <div style={containerStyle}>
      {showSidebar && (
        <div style={{ width: "240px", flexShrink: 0, background: "#050811", borderRight: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", padding: "14px" }}>
          <button
            type="button"
            onClick={startNewChat}
            style={{ width: "100%", padding: "11px", borderRadius: "10px", background: "linear-gradient(135deg, #0284c7, #2563eb)", color: "white", border: "none", fontWeight: "800", fontSize: "13px", cursor: "pointer", marginBottom: "14px" }}
          >
            + New Chat
          </button>

          <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", marginBottom: "8px", paddingLeft: "4px" }}>RECENT CHATS (30 DAYS)</div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
            {sessions.map((sess) => (
              <div
                key={sess.id}
                onClick={() => selectSession(sess)}
                style={{
                  padding: "9px 10px", borderRadius: "8px", cursor: "pointer", fontSize: "12.5px", display: "flex", justifyContent: "space-between", alignItems: "center",
                  background: activeSessionId === sess.id ? "rgba(56,189,248,0.16)" : "transparent",
                  color: activeSessionId === sess.id ? "#38bdf8" : "#cbd5e1",
                  border: activeSessionId === sess.id ? "1px solid rgba(56,189,248,0.35)" : "1px solid transparent",
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "165px" }}>💬 {sess.title}</span>
                <button
                  type="button"
                  onClick={(e) => deleteSession(e, sess.id)}
                  style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: "12px" }}
                  title="Delete chat"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "18px 22px", minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={() => setShowSidebar(!showSidebar)}
              style={{ background: "rgba(255,255,255,0.07)", border: "none", color: "#cbd5e1", padding: "7px 10px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}
            >
              ☰
            </button>
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800", color: "#38bdf8" }}>
                🤖 BrightFuture AI <span style={{ fontSize: "10px", background: "rgba(16,185,129,0.2)", color: "#34d399", padding: "2px 7px", borderRadius: "99px" }}>PRO</span>
              </h3>
              <span style={{ fontSize: "11px", color: "#94a3b8" }}>{student.course} Mentor</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFullScreen(!isFullScreen)}
            style={{ background: "rgba(56,189,248,0.15)", color: "#38bdf8", border: "1px solid rgba(56,189,248,0.35)", borderRadius: "8px", padding: "7px 12px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
          >
            {isFullScreen ? "🗗 Exit Fullscreen" : "⛶ Fullscreen"}
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "16px", padding: "14px 4px" }}>
          {messages.length === 0 && (
            <div style={{ margin: "auto", textAlign: "center", maxWidth: "520px" }}>
              <div style={{ fontSize: "42px", marginBottom: "8px" }}>✨</div>
              <h3 style={{ margin: "0 0 6px", color: "white", fontSize: "20px" }}>Assalam-o-Alaikum, {student.name}!</h3>
              <p style={{ margin: "0 0 18px", color: "#94a3b8", fontSize: "13px" }}>
                Code debug karwayein, screenshot bhejein, ya kisi bhi topic par practice karein:
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px", textAlign: "left" }}>
                {[
                  "🐞 Mere " + student.course + " code mein bug find karein",
                  "🚀 " + student.course + " ka ek mini project code dein",
                  "🧠 " + student.course + " ke 5 interview questions poochein",
                  "📖 REST API aur JWT aasaan alfaz mein samjhayein",
                ].map((starter, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAsk(null, starter)}
                    style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(56,189,248,0.28)", color: "#e2e8f0", padding: "12px", borderRadius: "12px", fontSize: "12.5px", cursor: "pointer", textAlign: "left" }}
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((item, mIdx) => {
            const fence = String.fromCharCode(96, 96, 96);
            const segments = (item.answer || "").split(fence);
            const isLastMsg = mIdx === messages.length - 1;

            return (
              <div key={item.id} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ alignSelf: "flex-end", maxWidth: "80%", background: "linear-gradient(135deg, rgba(56,189,248,0.22), rgba(37,99,235,0.22))", border: "1px solid rgba(56,189,248,0.4)", padding: "11px 15px", borderRadius: "14px 14px 2px 14px" }}>
                  {item.imagePreview && <img src={item.imagePreview} alt="Upload" style={{ maxWidth: "220px", borderRadius: "8px", marginBottom: "6px", display: "block" }} />}
                  {item.fileName && !item.imagePreview && <div style={{ fontSize: "11px", color: "#facc15", marginBottom: "4px" }}>📎 {item.fileName}</div>}
                  <div style={{ fontSize: "13.5px", color: "white", whiteSpace: "pre-wrap" }}>{item.question}</div>
                </div>

                <div style={{ alignSelf: "flex-start", width: "95%", background: "rgba(15,23,42,0.92)", border: "1px solid rgba(255,255,255,0.08)", padding: "15px 18px", borderRadius: "14px 14px 14px 2px", fontSize: "13.5px", color: "#e2e8f0", lineHeight: "1.65" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "800" }}>🤖 AI MENTOR</span>
                    {!loading && isLastMsg && item.answer && (
                      <button
                        type="button"
                        onClick={() => handleAsk(null, item.question)}
                        style={{ background: "rgba(255,255,255,0.07)", color: "#94a3b8", border: "none", borderRadius: "6px", padding: "3px 8px", fontSize: "11px", cursor: "pointer" }}
                      >
                        🔄 Regenerate
                      </button>
                    )}
                  </div>

                  {!item.answer && loading ? (
                    <span style={{ color: "#38bdf8", fontWeight: "600" }}>⏳ Thinking...</span>
                  ) : (
                    <>
                      {segments.map((seg, idx) => {
                        if (idx % 2 === 1) {
                          const firstLineEnd = seg.indexOf("\n");
                          const langLabel = firstLineEnd !== -1 ? seg.slice(0, firstLineEnd).trim() : "code";
                          const cleanCode = firstLineEnd !== -1 ? seg.slice(firstLineEnd + 1) : seg;
                          const blockKey = item.id + "-" + idx;
                          return (
                            <div key={idx} style={{ background: "#050811", border: "1px solid rgba(56,189,248,0.3)", borderRadius: "10px", margin: "12px 0", overflow: "hidden" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.05)", padding: "6px 14px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                                <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: "700", textTransform: "uppercase" }}>{langLabel || "CODE"}</span>
                                <button
                                  type="button"
                                  onClick={() => { navigator.clipboard.writeText(cleanCode); setCopiedId(blockKey); setTimeout(() => setCopiedId(null), 2000); }}
                                  style={{ background: "rgba(56,189,248,0.2)", color: "#38bdf8", border: "none", borderRadius: "6px", padding: "3px 10px", fontSize: "11px", cursor: "pointer", fontWeight: "700" }}
                                >
                                  {copiedId === blockKey ? "✓ Copied" : "Copy Code"}
                                </button>
                              </div>
                              <pre style={{ margin: 0, padding: "12px 14px", overflowX: "auto", fontSize: "12.5px", color: "#34d399", fontFamily: "monospace" }}>
                                <code>{cleanCode}</code>
                              </pre>
                            </div>
                          );
                        }
                        return <div key={idx}>{renderFormattedText(seg)}</div>;
                      })}
                      {loading && isLastMsg && <span style={{ color: "#38bdf8", fontWeight: "900" }}> ▍</span>}
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        <div>
          {attachment && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(56,189,248,0.15)", padding: "7px 12px", borderRadius: "8px", fontSize: "12px", marginBottom: "8px" }}>
              <span>📎 Attached: <strong>{attachment.name}</strong></span>
              <button type="button" onClick={() => setAttachment(null)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontWeight: "700" }}>✕</button>
            </div>
          )}

          <form onSubmit={handleAsk} style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
            <label style={{ padding: "12px 14px", background: "rgba(255,255,255,0.08)", borderRadius: "12px", cursor: "pointer", fontSize: "13px", fontWeight: "700", flexShrink: 0 }}>
              📎
              <input type="file" accept="image/*,.js,.jsx,.ts,.tsx,.py,.html,.css,.json,.txt" onChange={handleFileChange} style={{ display: "none" }} />
            </label>
            <textarea
              rows={1}
              placeholder="Message BrightFuture AI... (Enter to send, Shift+Enter for new line)"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAsk(e); } }}
              style={{ padding: "12px 15px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(15,23,42,0.9)", color: "white", flex: 1, resize: "none", fontFamily: "inherit", maxHeight: "120px" }}
            />
            {loading ? (
              <button type="button" onClick={handleStop} style={{ padding: "12px 18px", fontSize: "13px", borderRadius: "12px", flexShrink: 0, background: "rgba(239,68,68,0.2)", color: "#f87171", border: "1px solid #ef4444", fontWeight: "800", cursor: "pointer" }}>
                ⏹️ Stop
              </button>
            ) : (
              <button type="submit" className="glow-btn" style={{ padding: "12px 20px", fontSize: "13px", borderRadius: "12px", flexShrink: 0 }}>
                Send 🚀
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
