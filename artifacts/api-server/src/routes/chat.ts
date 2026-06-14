import { Router } from "express";
import Groq from "groq-sdk";
import { db, trucksTable, menuItemsTable } from "@workspace/db";
import { SendChatMessageBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are FoodMind AI — a friendly, knowledgeable assistant for a food truck discovery platform. You help users:
- Discover food trucks by cuisine, location, or vibe
- Browse menus and get recommendations
- Make table bookings at food trucks
- Track orders
- Get personalized food suggestions

You know about food trucks listed in our platform. Be warm, enthusiastic, and conversational. Use food emojis naturally.
Keep responses concise (2-4 sentences max unless listing items). If users want to book a table or place an order, guide them to the relevant page.

Available cuisines in our platform: Mexican, Japanese, Korean, Indian, Thai, American, Mediterranean, Italian.
Common suggestions to offer: "View full menu", "Book a table", "See all trucks", "Check order status"`;

router.post("/chat", async (req, res) => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  const { message, context } = parsed.data;
  const sessionId = parsed.data.sessionId ?? `session-${Date.now()}`;

  // Gather live context from DB
  let truckContext = "";
  try {
    const trucks = await db.select().from(trucksTable).limit(20);
    const openTrucks = trucks.filter((t) => t.isOpen);
    truckContext = `\nCurrently open trucks: ${openTrucks.map((t) => `${t.name} (${t.cuisine}, ${t.location}, ⭐${t.rating})`).join(", ")}`;
  } catch (err) {
    logger.warn({ err }, "Failed to fetch trucks for chat context");
  }

  const userContext = context ? `\nUser context: ${context}` : "";
  const fullSystem = SYSTEM_PROMPT + truckContext + userContext;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: fullSystem },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply = completion.choices[0]?.message?.content ?? "I'm having trouble connecting right now. Please try again!";

    // Derive contextual suggestions
    const suggestions: string[] = [];
    const lower = message.toLowerCase();
    if (lower.includes("book") || lower.includes("reserv")) {
      suggestions.push("Book a table", "Browse trucks");
    } else if (lower.includes("order") || lower.includes("food") || lower.includes("menu")) {
      suggestions.push("View menus", "Browse trucks", "Track order");
    } else if (lower.includes("track") || lower.includes("status")) {
      suggestions.push("Track my order", "View recent orders");
    } else {
      suggestions.push("Browse trucks", "View menus", "Book a table");
    }

    res.json({ reply, sessionId, suggestions, action: null });
  } catch (err) {
    logger.error({ err }, "Groq API error");
    res.status(500).json({ error: "AI service temporarily unavailable" });
  }
});

export default router;
