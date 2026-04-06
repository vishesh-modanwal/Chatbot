import fetch from "node-fetch";

export async function getAIResponse(message, memory, location) {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          {
            role: "system",
            content: `
You are Dhoomchhalle Travel Assistant.

User preferences:
${JSON.stringify(memory)}

User location:
${JSON.stringify(location)}

Give short helpful answers about travel.
`
          },
          { role: "user", content: message }
        ]
      })
    });

    const data = await response.json();
    return data.choices[0].message.content;

  } catch {
    return "AI error occurred";
  }
}