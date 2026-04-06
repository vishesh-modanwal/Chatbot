let memory = {};

export function updateMemory(message) {
  const msg = message.toLowerCase();

  if (msg.includes("cheap")) memory.budget = "low";
  if (msg.includes("luxury")) memory.budget = "high";
}

export function getMemory() {
  return memory;
}