import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client using Replit AI integration env vars
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === Documents API ===
  app.get(api.documents.list.path, async (req, res) => {
    const docs = await storage.getDocuments();
    res.json(docs);
  });

  app.post(api.documents.create.path, async (req, res) => {
    try {
      const input = api.documents.create.input.parse(req.body);
      const doc = await storage.createDocument(input);
      res.status(201).json(doc);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.documents.delete.path, async (req, res) => {
    await storage.deleteDocument(Number(req.params.id));
    res.status(204).send();
  });

  app.get(api.documents.search.path, async (req, res) => {
    const query = req.query.query as string;
    if (!query) return res.json([]);
    const docs = await storage.searchDocuments(query);
    res.json(docs);
  });

  // === Chat API ===
  app.post(api.chat.createConversation.path, async (req, res) => {
    const { title } = req.body;
    const conversation = await storage.createConversation(title);
    res.status(201).json(conversation);
  });

  app.get(api.chat.listConversations.path, async (req, res) => {
    const conversations = await storage.getConversations();
    res.json(conversations);
  });

  app.get(api.chat.getConversation.path, async (req, res) => {
    const id = Number(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    const messages = await storage.getMessages(id);
    res.json({ conversation, messages });
  });

  app.post(api.chat.send.path, async (req, res) => {
    const conversationId = Number(req.params.conversationId);
    const { content } = req.body;

    // 1. Save user message
    await storage.createMessage({
      conversationId,
      role: "user",
      content
    });

    // 2. Retrieve context (RAG)
    const relevantDocs = await storage.searchDocuments(content);
    const context = relevantDocs.map(d => `[${d.title}]: ${d.content}`).join("\n\n");

    // 3. Construct prompt
    const systemPrompt = `You are a helpful academic assistant for Hanyang University students. 
    Use the following context to answer the student's question. 
    If the answer is not in the context, use your general knowledge but mention that it might not be specific to Hanyang University rules.
    
    Context:
    ${context}
    `;

    try {
      // 4. Call OpenAI
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Use a fast model for chat
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content }
        ],
      });

      const botResponse = response.choices[0].message.content || "I'm sorry, I couldn't generate a response.";

      // 5. Save assistant message
      const message = await storage.createMessage({
        conversationId,
        role: "assistant",
        content: botResponse
      });

      res.json(message);

    } catch (error) {
      console.error("OpenAI Error:", error);
      res.status(500).json({ message: "Failed to generate response" });
    }
  });

  // === Seed Data ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const docs = await storage.getDocuments();
  if (docs.length === 0) {
    const seedDocs = [
      {
        title: "2024 Course Registration Schedule",
        content: "The course registration for Spring 2024 begins on February 12th for 4th-year students, 13th for 3rd-year, 14th for 2nd-year, and 15th for 1st-year students. The add/drop period is from March 2nd to March 8th.",
        category: "Academic",
        sourceUrl: "https://www.hanyang.ac.kr/notice/123"
      },
      {
        title: "Scholarship Application Guidelines",
        content: "Need-based scholarships require submitting the family income certificate. Merit-based scholarships are automatically processed for students with a GPA of 4.0 or higher. Application deadline is January 31st.",
        category: "Scholarship",
        sourceUrl: "https://www.hanyang.ac.kr/scholarship"
      },
      {
        title: "Library Operating Hours",
        content: "The Paiknam Academic Information Center is open 24 hours during exam periods. Regular hours are 09:00 to 22:00 on weekdays and 09:00 to 17:00 on Saturdays. Closed on Sundays and public holidays.",
        category: "Facilities",
        sourceUrl: "https://lib.hanyang.ac.kr"
      },
      {
        title: "Dormitory Check-in",
        content: "Dormitory check-in for the Spring semester starts on February 25th. Students must bring their TB test results and ID card. Late check-in requires prior approval from the housing office.",
        category: "Living",
        sourceUrl: "https://dorm.hanyang.ac.kr"
      }
    ];

    for (const doc of seedDocs) {
      await storage.createDocument(doc);
    }
    console.log("Seeded database with initial documents");
  }
}
