

import { useState, useEffect } from "react";

/* 🎨 STYLES */
const styles = `
.typing-dots span {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 2px;
  background: white;
  border-radius: 50%;
  animation: bounce 1.4s infinite;
}

.typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

/* Gradient Animation */
@keyframes gradientMove {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
`;

/* 🔊 SOUND */
const playSound = () => {
  const audio = new Audio("https://www.soundjay.com/buttons/sounds/button-3.mp3");
  audio.play();
};

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);

  /* 🧠 Load chat */
  useEffect(() => {
    const saved = localStorage.getItem("chat");
    if (saved) setMessages(JSON.parse(saved));
  }, []);

  /* 💾 Save chat */
  useEffect(() => {
    localStorage.setItem("chat", JSON.stringify(messages));
  }, [messages]);

  /* 📜 Auto scroll */
  useEffect(() => {
    const chat = document.getElementById("chatBox");
    if (chat) chat.scrollTop = chat.scrollHeight;
  }, [messages]);

  /* 👋 Welcome message */
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          sender: "bot",
          type: "text",
          text: "👋 Hi, I am visu ✨ your travel assistant. How can I help you?"
        }
      ]);
    }
  }, []);

  /* 🎤 Voice */
  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();

    recognition.onresult = (e) => {
      setInput(e.results[0][0].transcript);
    };

    recognition.start();
  };

  /* 📡 API */
  const callAPI = async (messageToSend, location) => {
    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: messageToSend,
          location
        })
      });

      const data = await res.json();
      setTyping(false);
      playSound();

      if (data.type === "cards") {
        setMessages(prev => [...prev, { sender: "bot", type: "cards", data: data.data }]);

      } else if (data.type === "map") {
        setMessages(prev => [...prev, { sender: "bot", type: "map", location: data.location }]);

      } else {
        setMessages(prev => [...prev, { sender: "bot", type: "text", text: data.reply }]);
      }

    } catch (err) {
      console.error(err);
      setTyping(false);
      setMessages(prev => [
        ...prev,
        { sender: "bot", type: "text", text: "Server error" }
      ]);
    }
  };

  /* 🚀 Send */
  const sendMessage = async (msg) => {
    const messageToSend = msg || input;
    if (!messageToSend) return;

    setMessages(prev => [...prev, { sender: "user", type: "text", text: messageToSend }]);
    setInput("");
    setTyping(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const location = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
        callAPI(messageToSend, location);
      },
      () => {
        callAPI(messageToSend, null);
      }
    );
  };

  return (
    <>
      {/* Inject CSS */}
      <style>{styles}</style>

      {/* 💬 Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          background: "rgba(255,255,255,0.2)",
          backdropFilter: "blur(10px)",
          borderRadius: "50%",
          width: 60,
          height: 60,
          border: "1px solid rgba(255,255,255,0.3)",
          cursor: "pointer"
        }}
      >
        💬
      </button>

      {/* 📦 Chat */}
      {open && (
        <div style={{
          position: "fixed",
          bottom: 90,
          right: 20,
          width: 350,
          height: 500,
          background: "linear-gradient(50deg, #040b0e26, #111417, #0439473b, #2d292627)",
          backgroundSize: "800% 800%",
          animation: "gradientMove 12s ease infinite",
          backdropFilter: "blur(-15px)",
          borderRadius: 15,
          border: "1px solid rgba(255,255,255,0.3)",
          display: "flex",
          flexDirection: "column"
        }}>

          {/* Header */}
          <div style={{
            padding: "12px",
            textAlign: "center",
            fontWeight: "bold",
            fontSize: "18px",
            color: "#fff"
          }}>
            visu ✨
          </div>

          {/* Messages */}
          <div id="chatBox" style={{ flex: 1, overflowY: "auto", padding: 10 }}>
            {messages.map((msg, i) => (
              <div key={i}>

                {/* TEXT */}
                {msg.type === "text" && (
                  <div style={{
                    display: "flex",
                    justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
                    alignItems: "center",
                    gap: "6px"
                  }}>

                    {msg.sender === "bot" && <div style={{ fontSize: "20px" }}>🤖</div>}

                    <div style={{
                      background: msg.sender === "user"
                        ? "linear-gradient(135deg,#00c6ff,#0072ff)"
                        : "rgba(255,255,255,0.3)",
                      padding: "8px",
                      borderRadius: "12px",
                      color: "#fff",
                      maxWidth: "70%"
                    }}>
                      {msg.text}
                    </div>

                    {msg.sender === "user" && <div style={{ fontSize: "20px" }}>🧑</div>}
                  </div>
                )}

                {/* MAP */}
                {msg.type === "map" && (
                  <iframe
                    width="100%"
                    height="200"
                    style={{ borderRadius: "10px" }}
                    src={`https://maps.google.com/maps?q=${msg.location.lat},${msg.location.lon}&z=15&output=embed`}
                  />
                )}

                {/* CARDS */}
                {msg.type === "cards" && (
                  <div style={{ display: "flex", gap: 10 }}>
                    {msg.data.map((h, idx) => (
                      <div key={idx} style={{
                        background: "rgba(70, 20, 20, 0.3)",
                        padding: 10,
                        borderRadius: 10
                      }}>
                        <h4>{h.name}</h4>
                        <p>{h.price}</p>
                        <p>{h.rating}</p>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            ))}

            {/* Typing */}
            {typing && (
              <div className="typing-dots">
                <span></span><span></span><span></span>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {/* <div style={{ padding: "10px", display: "flex", flexWrap: "wrap", gap: "5px" }}>
            <button onClick={() => sendMessage("best hotels")}>1️⃣ Hotels</button>
            <button onClick={() => sendMessage("cheap hotels")}>2️⃣ Budget</button>
            <button onClick={() => sendMessage("transport")}>3️⃣ Transport</button>
            <button onClick={() => sendMessage("safety tips")}>4️⃣ Safety</button>
            <button onClick={() => sendMessage("about dhoomchhalle")}>5️⃣ About</button>
          </div> */}

          <div style={{ padding: "10px" }}>
            <p style={{ color: "#fff", fontSize: "12px" }}>Start your journey:</p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>

              <button onClick={() => sendMessage("plan my trip")}>
                1️⃣ Plan Trip
              </button>

              <button onClick={() => sendMessage("best places to visit")}>
                2️⃣ Explore Places
              </button>

              <button onClick={() => sendMessage("show me map")}>
                3️⃣ View Map
              </button>

              <button onClick={() => sendMessage("suggest hotels")}>
                4️⃣ Hotels
              </button>

              <button onClick={() => sendMessage("travel safety tips")}>
                5️⃣ Safety
              </button>

            </div>
          </div>

          {/* Input */}
          <div style={{ display: "flex", padding: "10px", gap: "8px" }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask visu anything ✨"
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "20px",
                border: "none",
                background: "rgba(255,255,255,0.2)",
                color: "#fff"
              }}
            />

            <button onClick={startVoice}>🎤</button>
            <button onClick={() => sendMessage()}>➤</button>
          </div>
        </div>
      )}
    </>
  );
}


