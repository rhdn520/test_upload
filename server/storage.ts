import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  records,
  userRelationships,
  comments,
  notifications,
  type User,
  type InsertUser,
  type Record,
  type InsertRecord,
  type UserRelationship,
  type InsertUserRelationship,
  type Comment,
  type InsertComment,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getRecord(id: string): Promise<Record | undefined>;
  getRecords(authorId?: string, personId?: string, limit?: number): Promise<Record[]>;
  createRecord(record: InsertRecord): Promise<Record>;
  updateRecord(id: string, record: Partial<InsertRecord>): Promise<Record>;
  deleteRecord(id: string): Promise<void>;
  
  getRelationships(userId: string): Promise<UserRelationship[]>;
  createRelationship(relationship: InsertUserRelationship): Promise<UserRelationship>;
  deleteRelationship(id: string): Promise<void>;
  
  getComments(recordId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const result = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
      })
      .returning();
    return result[0];
  }

  async getRecord(id: string): Promise<any | undefined> {
    const result = await db
      .select({
        id: records.id,
        authorId: records.authorId,
        personId: records.personId,
        content: records.content,
        contentOriginal: records.contentOriginal,
        aiSuggestionApplied: records.aiSuggestionApplied,
        timeFlag: records.timeFlag,
        emotionCards: records.emotionCards,
        mediaUrls: records.mediaUrls,
        fileUrls: records.fileUrls,
        visibility: records.visibility,
        linkedRecordId: records.linkedRecordId,
        createdAt: records.createdAt,
        updatedAt: records.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          name: users.name,
          role: users.role,
          createdAt: users.createdAt,
        },
      })
      .from(records)
      .leftJoin(users, eq(records.authorId, users.id))
      .where(eq(records.id, id))
      .limit(1);
    
    return result[0];
  }

  async getRecords(authorId?: string, personId?: string, limit: number = 50): Promise<any[]> {
    let query = db
      .select({
        id: records.id,
        authorId: records.authorId,
        personId: records.personId,
        content: records.content,
        contentOriginal: records.contentOriginal,
        aiSuggestionApplied: records.aiSuggestionApplied,
        timeFlag: records.timeFlag,
        emotionCards: records.emotionCards,
        mediaUrls: records.mediaUrls,
        fileUrls: records.fileUrls,
        visibility: records.visibility,
        linkedRecordId: records.linkedRecordId,
        createdAt: records.createdAt,
        updatedAt: records.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          name: users.name,
          role: users.role,
          createdAt: users.createdAt,
        },
      })
      .from(records)
      .leftJoin(users, eq(records.authorId, users.id));
    
    if (authorId && personId) {
      query = query.where(and(eq(records.authorId, authorId), eq(records.personId, personId))) as any;
    } else if (authorId) {
      query = query.where(eq(records.authorId, authorId)) as any;
    } else if (personId) {
      query = query.where(eq(records.personId, personId)) as any;
    }
    
    return await query.orderBy(desc(records.createdAt)).limit(limit);
  }

  async createRecord(insertRecord: InsertRecord): Promise<Record> {
    const result = await db.insert(records).values(insertRecord).returning();
    return result[0];
  }

  async updateRecord(id: string, updateData: Partial<InsertRecord>): Promise<Record> {
    const result = await db
      .update(records)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(records.id, id))
      .returning();
    return result[0];
  }

  async deleteRecord(id: string): Promise<void> {
    await db.delete(records).where(eq(records.id, id));
  }

  async getRelationships(userId: string): Promise<UserRelationship[]> {
    return await db
      .select()
      .from(userRelationships)
      .where(eq(userRelationships.guardianId, userId))
      .orderBy(desc(userRelationships.createdAt));
  }

  async createRelationship(insertRelationship: InsertUserRelationship): Promise<UserRelationship> {
    const result = await db.insert(userRelationships).values(insertRelationship).returning();
    return result[0];
  }

  async deleteRelationship(id: string): Promise<void> {
    await db.delete(userRelationships).where(eq(userRelationships.id, id));
  }

  async getComments(recordId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.recordId, recordId))
      .orderBy(desc(comments.createdAt));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const result = await db.insert(comments).values(insertComment).returning();
    return result[0];
  }

  async getNotifications(userId: string, unreadOnly: boolean = false): Promise<Notification[]> {
    let query = db.select().from(notifications).where(eq(notifications.userId, userId));
    
    if (unreadOnly) {
      query = query.where(and(eq(notifications.userId, userId), eq(notifications.isRead, false))) as any;
    }
    
    return await query.orderBy(desc(notifications.createdAt)).limit(50);
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(insertNotification).returning();
    return result[0];
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  }
}

export const storage = new DbStorage();
