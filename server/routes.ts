import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertRecordSchema,
  clientRecordSchema,
  insertCommentSchema,
  insertNotificationSchema,
  insertUserRelationshipSchema,
  type User,
} from "@shared/schema";
import bcrypt from "bcryptjs";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

declare module "express-session" {
  interface SessionData {
    user?: User;
  }
}

async function neutralizeEmotion(content: string): Promise<string> {
  // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `당신은 발달장애인의 성장 기록을 중립적이고 객관적인 톤으로 변환하는 전문가입니다.

다음 규칙을 따라주세요:
1. 감정적 표현을 사실적이고 중립적인 표현으로 변환
2. 부정적 표현을 객관적이고 건설적인 표현으로 전환
3. 원래 내용의 핵심 사실과 맥락은 반드시 보존
4. 존중하고 긍정적인 톤 유지
5. 한국어로 자연스럽게 작성

예시:
- "아이가 오늘 정말 짜증났어요" → "오늘 다소 불편함을 표현했습니다"
- "계속 떼를 써서 힘들었어요" → "자신의 의사를 강하게 표현했습니다"
- "전혀 집중하지 못했어요" → "집중하는 데 어려움이 있었습니다"`,
      },
      {
        role: "user",
        content: `다음 성장 기록을 중립적이고 객관적인 톤으로 변환해주세요:\n\n${content}`,
      },
    ],
    max_completion_tokens: 1000,
  });

  return response.choices[0]?.message?.content || content;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: "이미 등록된 이메일입니다" });
      }

      const user = await storage.createUser(data);
      req.session.user = user;
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다" });
      }

      req.session.user = user;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "로그아웃 중 오류가 발생했습니다" });
      }
      res.json({ message: "로그아웃되었습니다" });
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "인증되지 않았습니다" });
    }
    
    const { password, ...userWithoutPassword } = req.session.user;
    res.json(userWithoutPassword);
  });

  app.get("/api/records", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const { authorId, personId, limit } = req.query;
      const records = await storage.getRecords(
        authorId as string | undefined,
        personId as string | undefined,
        limit ? parseInt(limit as string) : undefined
      );
      
      res.json(records);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/records/:id", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const record = await storage.getRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ message: "기록을 찾을 수 없습니다" });
      }
      
      res.json(record);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/records", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const data = clientRecordSchema.parse(req.body);
      const record = await storage.createRecord({
        ...data,
        authorId: req.session.user.id,
      });
      
      res.status(201).json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/records/:id", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const existingRecord = await storage.getRecord(req.params.id);
      if (!existingRecord) {
        return res.status(404).json({ message: "기록을 찾을 수 없습니다" });
      }

      if (existingRecord.authorId !== req.session.user.id) {
        return res.status(403).json({ message: "권한이 없습니다" });
      }

      const record = await storage.updateRecord(req.params.id, req.body);
      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/records/:id", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const existingRecord = await storage.getRecord(req.params.id);
      if (!existingRecord) {
        return res.status(404).json({ message: "기록을 찾을 수 없습니다" });
      }

      if (existingRecord.authorId !== req.session.user.id) {
        return res.status(403).json({ message: "권한이 없습니다" });
      }

      await storage.deleteRecord(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/ai/neutralize", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const { content } = req.body;
      if (!content || typeof content !== "string") {
        return res.status(400).json({ message: "내용이 필요합니다" });
      }

      const neutralized = await neutralizeEmotion(content);
      res.json({ original: content, neutralized });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/comments/:recordId", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const comments = await storage.getComments(req.params.recordId);
      res.json(comments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/comments", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const data = insertCommentSchema.parse({
        ...req.body,
        authorId: req.session.user.id,
      });
      
      const comment = await storage.createComment(data);
      res.status(201).json(comment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/notifications", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const unreadOnly = req.query.unreadOnly === "true";
      const notifications = await storage.getNotifications(req.session.user.id, unreadOnly);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/notifications/:id/read", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      await storage.markNotificationAsRead(req.params.id);
      res.json({ message: "알림이 읽음 처리되었습니다" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/notifications/read-all", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      await storage.markAllNotificationsAsRead(req.session.user.id);
      res.json({ message: "모든 알림이 읽음 처리되었습니다" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/relationships", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const relationships = await storage.getRelationships(req.session.user.id);
      res.json(relationships);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/relationships", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      const data = insertUserRelationshipSchema.parse({
        ...req.body,
        guardianId: req.session.user.id,
      });
      
      const relationship = await storage.createRelationship(data);
      res.status(201).json(relationship);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/relationships/:id", async (req: Request, res: Response) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "인증되지 않았습니다" });
      }

      await storage.deleteRelationship(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
