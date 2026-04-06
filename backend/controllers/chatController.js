import { detectIntent } from "../services/intentService.js";
import { getAIResponse } from "../services/aiService.js";
import { updateMemory, getMemory } from "../services/memoryService.js";
import { hotelData } from "../data/hotelData.js";

export const handleChat = async (req, res) => {
  const { message, location } = req.body;

  const intent = detectIntent(message);

  // Update memory
  updateMemory(message);

  const userMemory = getMemory();

  // HOTEL RESPONSE (cards)
  if (intent === "hotel") {
    let filtered = hotelData;

    if (userMemory.budget === "low") {
      filtered = hotelData.filter(h => h.price.includes("₹900"));
    }

    return res.json({
      type: "cards",
      data: filtered
    });
  }

  // TRANSPORT
  if (intent === "transport") {
    return res.json({
      type: "text",
      reply: "AC Bus: 10:30 AM, Train: 12:00 PM"
    });
  }

  // SAFETY
  if (intent === "safety") {
    return res.json({
      type: "text",
      reply: "Avoid overcharging near Dashashwamedh Ghat."
    });
  }

  // DEFAULT → AI
  const reply = await getAIResponse(message, userMemory, location);

  res.json({
    type: "text",
    reply
  });
};