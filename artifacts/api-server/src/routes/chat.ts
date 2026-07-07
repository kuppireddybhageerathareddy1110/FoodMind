import { Router, type IRouter } from "express";
import { db, hasDatabaseUrl, trucksTable, menuItemsTable } from "@workspace/db";
import { SendChatMessageBody } from "@workspace/api-zod";
import { ilike, or } from "drizzle-orm";
import crypto from "crypto";
import { localMenuItems, localTrucks } from "../lib/local-data";

const router: IRouter = Router();

const sessions: Record<string, { history: Array<{ role: string; content: string }> }> = {};

function extractIntent(message: string) {
  const lower = message.toLowerCase();
  if (lower.match(/book|reservation|reserve|table/)) return "booking";
  if (lower.match(/order|buy|get me|want|add to cart/)) return "order";
  if (lower.match(/find|search|looking for|recommend|suggest|what.*good|best/)) return "search";
  if (lower.match(/vegan|vegetarian|gluten|dairy|allerg/)) return "dietary";
  if (lower.match(/open|hours|available/)) return "hours";
  if (lower.match(/spicy|hot|mild/)) return "flavor";
  return "general";
}

async function generateAIResponse(
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<{ reply: string; suggestions: string[]; action: string | null }> {
  const intent = extractIntent(message);
  const trucks = hasDatabaseUrl
    ? await db.select().from(trucksTable).limit(10)
    : localTrucks.slice(0, 10);
  const openTrucks = trucks.filter((t) => t.isOpen);

  const truckList = openTrucks.map((t) => `${t.name} (${t.cuisine}, ${t.location})`).join(", ");

  if (intent === "booking") {
    const truckMentioned = trucks.find((t) =>
      message.toLowerCase().includes(t.name.toLowerCase())
    );
    if (truckMentioned) {
      return {
        reply: `I can help you book a spot at ${truckMentioned.name}! They serve amazing ${truckMentioned.cuisine} cuisine at ${truckMentioned.location}. To complete your reservation, I'll need: your name, party size, preferred date and time, and any dietary requirements. What works for you?`,
        suggestions: ["Party of 2 tonight", "This weekend for 4", "I have dietary needs"],
        action: `navigate:/book?truckId=${truckMentioned.id}`,
      };
    }
    return {
      reply: `I'd love to help you make a reservation! We have ${openTrucks.length} trucks available right now: ${truckList}. Which one catches your eye? Or tell me what cuisine you're in the mood for and I'll find the perfect match.`,
      suggestions: openTrucks.slice(0, 3).map((t) => `Book at ${t.name}`),
      action: null,
    };
  }

  if (intent === "dietary") {
    const lower = message.toLowerCase();
    const dietKeywords = lower.match(/vegan|vegetarian|gluten.free|dairy.free|nut.free/g) ?? [];
    const items = hasDatabaseUrl
      ? await db
          .select()
          .from(menuItemsTable)
          .where(
            or(
              ...dietKeywords.map((kw) =>
                ilike(menuItemsTable.description, `%${kw.replace("-", " ")}%`)
              )
            )
          )
          .limit(5)
      : localMenuItems
          .filter((item) =>
            dietKeywords.some((keyword) =>
              [item.name, item.description, item.category, ...item.dietary]
                .some((value) =>
                  value.toLowerCase().includes(keyword.replace("-", " ")),
                ),
            ),
          )
          .slice(0, 5);

    if (items.length > 0) {
      const names = items.map((i) => i.name).join(", ");
      return {
        reply: `Great news — I found some options for you! Items that match your needs: ${names}. Want me to show you more, or shall I help you order?`,
        suggestions: ["Show me more options", "Help me order", "Find a truck"],
        action: `navigate:/search?q=${dietKeywords[0] ?? "vegan"}`,
      };
    }
    return {
      reply: `I'm checking our menus for ${dietKeywords.join(", ")} options. Our trucks are pretty accommodating — I'd recommend checking ${openTrucks[0]?.name ?? "our featured trucks"} which tend to have great dietary alternatives. Want to browse their menu?`,
      suggestions: ["Browse menus", "Search for vegan options", "See all trucks"],
      action: "navigate:/discover",
    };
  }

  if (intent === "search" || intent === "flavor") {
    const keywords = message.toLowerCase().split(" ").filter((w) => w.length > 3).join(" ");
    return {
      reply: `Let me find the best matches for "${message}"! We've got ${trucks.length} incredible trucks on the platform. I can do a smart search across all menus — just head to our Discover page or the Search feature to explore. Here are some trucks that might fit: ${truckList.split(", ").slice(0, 3).join(", ")}.`,
      suggestions: ["Search menus now", "Show featured trucks", "I know what I want"],
      action: `navigate:/search?q=${encodeURIComponent(keywords)}`,
    };
  }

  if (intent === "hours") {
    const openCount = openTrucks.length;
    const closedCount = trucks.length - openCount;
    return {
      reply: `Right now, ${openCount} of our ${trucks.length} trucks are open! ${closedCount > 0 ? `${closedCount} ${closedCount === 1 ? "is" : "are"} currently closed.` : ""} Open trucks: ${openTrucks.map((t) => t.name).join(", ")}. Want me to help you find one nearby?`,
      suggestions: openTrucks.slice(0, 3).map((t) => `Visit ${t.name}`),
      action: "navigate:/discover?isOpen=true",
    };
  }

  // General / fallback
  const prevContext = history.length > 0 ? " Based on our conversation, " : "";
  return {
    reply: `${prevContext}Welcome to FoodMind! I'm your AI food concierge — I can help you discover trucks, find menu items that match your cravings, make reservations, and track your orders. We currently have ${openTrucks.length} trucks open: ${truckList.split(", ").slice(0, 3).join(", ")}, and more! What are you in the mood for?`,
    suggestions: ["Find something vegan", "Make a booking", "Show open trucks", "Surprise me"],
    action: null,
  };
}

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message, sessionId: existingSessionId } = parsed.data;
  const sessionId = existingSessionId ?? crypto.randomUUID();

  if (!sessions[sessionId]) {
    sessions[sessionId] = { history: [] };
  }

  const session = sessions[sessionId];
  session.history.push({ role: "user", content: message });

  const { reply, suggestions, action } = await generateAIResponse(message, session.history);
  session.history.push({ role: "assistant", content: reply });

  // Keep session history bounded
  if (session.history.length > 20) {
    session.history = session.history.slice(-20);
  }

  res.json({ reply, sessionId, suggestions, action });
});

export default router;
