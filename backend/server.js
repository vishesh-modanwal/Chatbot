import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { websiteData } from "./data/websiteData.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
    const { message, location } = req.body;

    console.log("Message:", message);
    console.log("Location:", location);

    const context = `
You are Dhoomchhalle Travel Assistant.

About Platform:
Dhoomchhalle helps travelers explore cities like Varanasi.

Main Features:
- Hotel recommendations (budget, premium, solo, family)
- Transport info (bus, train, routes)
- Travel alerts (scams, safety tips)
- Route guidance and comparison
- Reviews and ratings

Hotels Available:
- Ganga View Residency (Budget, near ghats)
- Temple Stay Inn (Affordable, family)
- Backpacker Nest (Cheap, solo travelers)

Transport:
- AC Bus, Non-AC Bus
- Train routes available
- Local auto services

Safety Alerts:
- Avoid overcharging near Dashashwamedh Ghat
- Beware of fake guides

Your Job:
- Help users plan travel
- Suggest hotels based on budget
- Give transport guidance
- Warn about safety issues

Rules:
- Answer like a real travel assistant
- Be short and helpful
- Suggest options when possible
`;
    if (message.toLowerCase().includes("map")) {
        return res.json({
            type: "map",
            location: {
                lat: 25.3176,
                lon: 82.9739,
                name: "Varanasi Ghats"
            }
        });
    }
    // 🌍 NEARBY LOCATION FEATURE
    if (
        message.toLowerCase().includes("near") ||
        message.toLowerCase().includes("around") ||
        message.toLowerCase().includes("nearby")
    ) {
        return res.json({
            type: "map",
            location: {
                lat: location?.lat || 25.3176,
                lon: location?.lon || 82.9739,
                name: "Nearby Places"
            },
            reply: "Here are some places around you 👇"
        });
    }
    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama3-70b-8192",
                messages: [
                    { role: "system", content: context },
                    { role: "user", content: message }
                ]
            })
        });

        const data = await response.json();

        const reply =
            data?.choices?.[0]?.message?.content || "No response";

        res.json({ type: "text", reply });
    } catch (err) {
        console.log("ERROR:", err);   // 👈 ADD THIS
        res.json({ type: "text", reply: "Server error" });
    }
});

app.listen(5000, () => console.log("Backend running 🔥"));