export const backendUrl = "http://localhost:8000";





export function FileChip({ file }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
      borderRadius: 8, border: "0.5px solid var(--color-border-tertiary, #e5e7eb)",
      background: "var(--color-background-primary, #fff)", marginBottom: 6,
    }}>
      <span style={{ fontSize: 16, color: "#3b82f6" }}>📄</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 12, fontWeight: 500, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {file.filename}
        </p>
        <span style={{ fontSize: 11, color: "#6b7280" }}>
          {file.pages} pages · {file.chunks} chunks {file.cached ? "· cached" : "· indexed"}
        </span>
      </div>
      <span style={{ fontSize: 10, background: "#dcfce7", color: "#16a34a", borderRadius: 4, padding: "2px 6px" }}>✓</span>
    </div>
  );
}



export function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <div style={{
        width: 30, height: 30, borderRadius: "50%", display: "flex",
        alignItems: "center", justifyContent: "center", flexShrink: 0,
        fontSize: 12, fontWeight: 500, background: "#eff6ff", color: "#3b82f6",
      }}>AI</div>
      <div style={{
        padding: "10px 14px", borderRadius: "4px 14px 14px 14px",
        background: "#f9fafb", border: "0.5px solid #e5e7eb",
        display: "flex", gap: 5, alignItems: "center",
      }}>
        {[0, 0.2, 0.4].map((delay, i) => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%", background: "#9ca3af",
            animation: `blink 1.2s ${delay}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}