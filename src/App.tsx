import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [entered, setEntered] = useState(false);
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<{ sender: string; message: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleEnter = () => {
    if (name.trim()) setEntered(true);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setChat([...chat, { sender: name, message: input }]);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const data = await res.json();
      setChat((prev) => [...prev, { sender: "Bot", message: data.response }]);
    } catch (err) {
      setChat((prev) => [...prev, { sender: "Bot", message: "Sorry, I cannot answer now!" }]);
    }

    setInput("");
    setLoading(false);
  };

  if (!entered) {
    return (
      <div style={{
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #667eea, #764ba2)",
      }}>
        <div style={{
          backgroundColor: "#fff",
          padding: "30px",
          borderRadius: "20px",
          textAlign: "center",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)"
        }}>
          <h2 style={{ marginBottom: "20px", color: "#333" }}>Enter Your Name</h2>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            style={{
              padding: "10px 15px",
              borderRadius: "10px",
              border: "1px solid #ccc",
              fontSize: "16px",
              width: "250px",
              marginBottom: "20px"
            }}
          />
          <br />
          <button
            onClick={handleEnter}
            style={{
              padding: "10px 25px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "#4f46e5",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            Start Chatting
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      maxWidth: "600px",
      margin: "50px auto",
      padding: "20px",
      borderRadius: "15px",
      background: "linear-gradient(to bottom, #f0f4f8, #d9e2ec)",
      boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
    }}>
      <h1 style={{ textAlign: "center", color: "#333" }}>Welcome, {name}!</h1>

      <div style={{
        height: "400px",
        overflowY: "auto",
        padding: "10px",
        border: "1px solid #ddd",
        borderRadius: "15px",
        backgroundColor: "#fff",
        marginBottom: "20px"
      }}>
        {chat.map((c, i) => (
          <div key={i} style={{
            marginBottom: "10px",
            display: "flex",
            justifyContent: c.sender === "Bot" ? "flex-start" : "flex-end"
          }}>
            <div style={{
              background: c.sender === "Bot" ? "#e0e0e0" : "#4f46e5",
              color: c.sender === "Bot" ? "#000" : "#fff",
              padding: "10px 15px",
              borderRadius: "15px",
              maxWidth: "70%",
              wordBreak: "break-word",
              position: "relative"
            }}>
              {c.message}
              {c.sender === "Bot" && (
                <span role="img" aria-label="bot" style={{ marginLeft: "8px" }}>🤖</span>
              )}
              {c.sender !== "Bot" && (
                <span role="img" aria-label="user" style={{ marginLeft: "8px" }}>🙂</span>
              )}
            </div>
          </div>
        ))}
        {loading && <div style={{ color: "#999" }}>Bot is typing...</div>}
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid #ccc",
            fontSize: "16px",
          }}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button
          onClick={handleSend}
          style={{
            padding: "10px 20px",
            borderRadius: "10px",
            border: "none",
            backgroundColor: "#4f46e5",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
