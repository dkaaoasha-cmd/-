import type { Handler, HandlerEvent, HandlerContext } from "@netlify/functions";
import OpenAI from "openai";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface Document {
  id: number;
  title: string;
  content: string;
  category: string | null;
  source_url: string | null;
  created_at: string;
}

interface Conversation {
  id: number;
  title: string;
  created_at: string;
}

interface Message {
  id: number;
  conversation_id: number;
  role: string;
  content: string;
  created_at: string;
}

async function getDocuments(): Promise<Document[]> {
  const rows = await sql`SELECT * FROM documents ORDER BY created_at DESC`;
  return rows as Document[];
}

async function createDocument(doc: { title: string; content: string; category?: string; sourceUrl?: string }): Promise<Document> {
  const rows = await sql`
    INSERT INTO documents (title, content, category, source_url)
    VALUES (${doc.title}, ${doc.content}, ${doc.category || null}, ${doc.sourceUrl || null})
    RETURNING *
  `;
  return rows[0] as Document;
}

async function deleteDocument(id: number): Promise<void> {
  await sql`DELETE FROM documents WHERE id = ${id}`;
}

async function searchDocuments(query: string): Promise<Document[]> {
  const searchTerm = `%${query}%`;
  const rows = await sql`
    SELECT * FROM documents 
    WHERE title ILIKE ${searchTerm} OR content ILIKE ${searchTerm}
    LIMIT 5
  `;
  return rows as Document[];
}

async function createConversation(title: string = "새 대화"): Promise<Conversation> {
  const rows = await sql`
    INSERT INTO conversations (title)
    VALUES (${title})
    RETURNING *
  `;
  return rows[0] as Conversation;
}

async function getConversations(): Promise<Conversation[]> {
  const rows = await sql`SELECT * FROM conversations ORDER BY created_at DESC`;
  return rows as Conversation[];
}

async function getConversation(id: number): Promise<Conversation | null> {
  const rows = await sql`SELECT * FROM conversations WHERE id = ${id}`;
  return rows[0] as Conversation || null;
}

async function getMessages(conversationId: number): Promise<Message[]> {
  const rows = await sql`
    SELECT * FROM messages 
    WHERE conversation_id = ${conversationId}
    ORDER BY created_at
  `;
  return rows as Message[];
}

async function createMessage(msg: { conversationId: number; role: string; content: string }): Promise<Message> {
  const rows = await sql`
    INSERT INTO messages (conversation_id, role, content)
    VALUES (${msg.conversationId}, ${msg.role}, ${msg.content})
    RETURNING *
  `;
  return rows[0] as Message;
}

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  const path = event.path.replace("/.netlify/functions/api", "").replace("/api", "");
  const method = event.httpMethod;

  try {
    if (path === "/documents" && method === "GET") {
      const docs = await getDocuments();
      return { statusCode: 200, headers, body: JSON.stringify(docs) };
    }

    if (path === "/documents" && method === "POST") {
      const body = JSON.parse(event.body || "{}");
      const doc = await createDocument(body);
      return { statusCode: 201, headers, body: JSON.stringify(doc) };
    }

    if (path.startsWith("/documents/") && method === "DELETE") {
      const id = parseInt(path.split("/")[2]);
      await deleteDocument(id);
      return { statusCode: 204, headers, body: "" };
    }

    if (path === "/documents/search" && method === "GET") {
      const query = event.queryStringParameters?.query || "";
      const docs = await searchDocuments(query);
      return { statusCode: 200, headers, body: JSON.stringify(docs) };
    }

    if (path === "/chat/conversations" && method === "POST") {
      const body = JSON.parse(event.body || "{}");
      const conversation = await createConversation(body.title);
      return { statusCode: 201, headers, body: JSON.stringify(conversation) };
    }

    if (path === "/chat/conversations" && method === "GET") {
      const conversations = await getConversations();
      return { statusCode: 200, headers, body: JSON.stringify(conversations) };
    }

    if (path.match(/^\/chat\/conversations\/\d+$/) && method === "GET") {
      const id = parseInt(path.split("/")[3]);
      const conversation = await getConversation(id);
      if (!conversation) {
        return { statusCode: 404, headers, body: JSON.stringify({ message: "대화를 찾을 수 없습니다" }) };
      }
      const messages = await getMessages(id);
      return { statusCode: 200, headers, body: JSON.stringify({ conversation, messages }) };
    }

    if (path.match(/^\/chat\/conversations\/\d+\/messages$/) && method === "POST") {
      const conversationId = parseInt(path.split("/")[3]);
      const body = JSON.parse(event.body || "{}");
      const { content } = body;

      await createMessage({ conversationId, role: "user", content });

      const relevantDocs = await searchDocuments(content);
      const contextText = relevantDocs.map(d => `[${d.title}]: ${d.content}`).join("\n\n");

      const systemPrompt = `당신은 한양대학교 학사 도우미 AI입니다.
아래 참고 자료를 바탕으로 학생의 질문에 답변해 주세요.
참고 자료에 없는 내용은 일반적인 지식을 사용하되, 한양대학교 규정과 다를 수 있음을 언급해 주세요.

참고 자료:
${contextText}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content }
        ],
      });

      const botResponse = response.choices[0].message.content || "죄송합니다. 답변을 생성하지 못했습니다.";

      const message = await createMessage({
        conversationId,
        role: "assistant",
        content: botResponse
      });

      return { statusCode: 200, headers, body: JSON.stringify(message) };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ message: "Not found" }) };

  } catch (error) {
    console.error("API Error:", error);
    return { 
      statusCode: 500, 
      headers, 
      body: JSON.stringify({ message: "서버 오류가 발생했습니다" }) 
    };
  }
};

export { handler };
