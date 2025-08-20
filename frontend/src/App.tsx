import { useEffect, useMemo, useRef, useState } from "react";

// read room from URL (?room=xyz), fallback "demo"
function useRoom() {
  return useMemo(() => new URLSearchParams(window.location.search).get("room") || "demo", []);
}

export default function App() {
  const room = useRoom();
  const editorRef = useRef<HTMLDivElement>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [status, setStatus] = useState("connecting…");
  const debounceRef = useRef<number | null>(null);
  const suppressLocalEvent = useRef(false); // prevent feedback loops

  const [roomInput, setRoomInput] = useState("");

  const saveTimer = useRef<number | null>(null);

function scheduleSave() {
  if (saveTimer.current) window.clearTimeout(saveTimer.current);
  saveTimer.current = window.setTimeout(() => {
    if (!editorRef.current) return;
    fetch(`/api/rooms/${room}/save`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editorRef.current.innerText }),
    }).catch(() => {});
  }, 500);
}

function goToRoom() {
  const target = (roomInput || "demo").trim();
  const params = new URLSearchParams(window.location.search);
  params.set("room", target);
  window.location.search = params.toString(); // reloads with ?room=target
}

  useEffect(() => {

    fetch(`/api/rooms/${room}/`)
    .then(r => r.json())
    .then(data => {
      if (editorRef.current) {
        // prevent triggering your onInput loop
        suppressLocalEvent.current = true;
        editorRef.current.innerText = data.content || "";
        suppressLocalEvent.current = false;
      }
    })
    .catch(() => {});
    const scheme = window.location.protocol === "https:" ? "wss" : "ws";
    const socket = new WebSocket(`${scheme}://localhost:8000/ws/room/${room}/`);

    socket.onopen = () => setStatus("connected");
    socket.onclose = () => setStatus("disconnected");
    socket.onerror = () => setStatus("error");
    socket.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "edit" && editorRef.current) {
          suppressLocalEvent.current = true;
          editorRef.current.innerText = msg.content ?? "";
          placeCaretAtEnd(editorRef.current);
          suppressLocalEvent.current = false;
        }
      } catch {}
    };

    setWs(socket);
    return () => socket.close();
  }, [room]);

  // Debounced sender
  const onInput = () => {
    if (!ws || !editorRef.current || suppressLocalEvent.current) return;
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      ws.send(JSON.stringify({ type: "edit", content: editorRef.current!.innerText }));
    }, 60); // ~16 msgs/sec max
    scheduleSave();
  };

  return (
    <main style={{ maxWidth: 800, margin: "24px auto", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1 style={{ margin: 0 }}>CollabPad</h1>
        <small style={{ opacity: 0.7 }}>Room: <code>{room}</code> • {status}</small>
      </header>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
  <input
    value={roomInput}
    onChange={(e) => setRoomInput(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && goToRoom()}
    placeholder="room name (e.g. team-notes)"
    style={{ flex: 1, padding: 8, border: "1px solid #ddd", borderRadius: 8 }}
  />
  <button onClick={goToRoom} style={{ padding: "8px 12px", borderRadius: 8 }}>
    Join
  </button>
</div>
      <div
        ref={editorRef}
        contentEditable
        onInput={onInput}
        spellCheck={false}
        style={{
          border: "1px solid #ddd",
          borderRadius: 12,
          padding: 16,
          minHeight: 320,
          marginTop: 12,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          outline: "none"
        }}
      />

      <p style={{ opacity: 0.7, marginTop: 12 }}>
        Tip: open <code>?room=mytest</code> in a second tab to collaborate.
      </p>
    </main>
  );
}

function placeCaretAtEnd(el: HTMLElement) {
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}
