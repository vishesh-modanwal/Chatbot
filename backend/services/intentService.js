export function detectIntent(message) {
  const msg = message.toLowerCase();

  if (msg.includes("hotel")) return "hotel";
  if (msg.includes("bus") || msg.includes("train")) return "transport";
  if (msg.includes("safe") || msg.includes("scam")) return "safety";

  return "general";
}