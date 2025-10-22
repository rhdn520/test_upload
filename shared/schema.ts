import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles: teacher (교사), guardian (보호자), person (발달장애인 본인)
export type UserRole = "teacher" | "guardian" | "person";

// Time flags for records: before_school (등교 전), at_school (등교 중), after_school (하교 후)
export type TimeFlag = "before_school" | "at_school" | "after_school";

// Emotion cards for structured emotional input
export type EmotionType = "happy" | "confused" | "sad" | "angry" | "excited" | "tired" | "anxious" | "calm";

// Record visibility levels for access control
export type RecordVisibility = "public" | "shared" | "private";

// === USERS TABLE ===
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().$type<UserRole>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  recordsAuthored: many(records, { relationName: "author" }),
  comments: many(comments),
  notifications: many(notifications),
  teacherRelationships: many(userRelationships, { relationName: "teacher" }),
  guardianRelationships: many(userRelationships, { relationName: "guardian" }),
  personRelationships: many(userRelationships, { relationName: "person" }),
}));

// === USER RELATIONSHIPS TABLE ===
// Links teachers, guardians, and persons with disabilities together
export const userRelationships = pgTable("user_relationships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").references(() => users.id).notNull(),
  guardianId: varchar("guardian_id").references(() => users.id).notNull(),
  personId: varchar("person_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userRelationshipsRelations = relations(userRelationships, ({ one }) => ({
  teacher: one(users, {
    fields: [userRelationships.teacherId],
    references: [users.id],
    relationName: "teacher",
  }),
  guardian: one(users, {
    fields: [userRelationships.guardianId],
    references: [users.id],
    relationName: "guardian",
  }),
  person: one(users, {
    fields: [userRelationships.personId],
    references: [users.id],
    relationName: "person",
  }),
}));

// === RECORDS TABLE ===
export const records = pgTable("records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  personId: varchar("person_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  contentOriginal: text("content_original"), // Original text before AI neutralization
  aiSuggestionApplied: boolean("ai_suggestion_applied").default(false),
  timeFlag: text("time_flag").notNull().$type<TimeFlag>(),
  emotionCards: jsonb("emotion_cards").$type<EmotionType[]>().default(sql`'[]'::jsonb`),
  mediaUrls: jsonb("media_urls").$type<string[]>().default(sql`'[]'::jsonb`),
  fileUrls: jsonb("file_urls").$type<string[]>().default(sql`'[]'::jsonb`),
  visibility: text("visibility").notNull().$type<RecordVisibility>().default('shared'),
  linkedRecordId: varchar("linked_record_id").references(() => records.id), // For causal visualization
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const recordsRelations = relations(records, ({ one, many }) => ({
  author: one(users, {
    fields: [records.authorId],
    references: [users.id],
    relationName: "author",
  }),
  person: one(users, {
    fields: [records.personId],
    references: [users.id],
  }),
  linkedRecord: one(records, {
    fields: [records.linkedRecordId],
    references: [records.id],
  }),
  comments: many(comments),
}));

// === COMMENTS TABLE ===
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recordId: varchar("record_id").references(() => records.id).notNull(),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const commentsRelations = relations(comments, ({ one }) => ({
  record: one(records, {
    fields: [comments.recordId],
    references: [records.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
}));

// === NOTIFICATIONS TABLE ===
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: text("type").notNull(), // "new_record", "new_comment", "ai_suggestion", etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  recordId: varchar("record_id").references(() => records.id),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  record: one(records, {
    fields: [notifications.recordId],
    references: [records.id],
  }),
}));

// === INSERT SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  email: z.string().email("유효한 이메일을 입력하세요"),
  password: z.string().min(6, "비밀번호는 최소 6자 이상이어야 합니다"),
  name: z.string().min(1, "이름을 입력하세요"),
  role: z.enum(["teacher", "guardian", "person"], {
    errorMap: () => ({ message: "올바른 역할을 선택하세요" }),
  }),
});

export const insertRecordSchema = createInsertSchema(records).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  content: z.string().min(1, "내용을 입력하세요"),
  timeFlag: z.enum(["before_school", "at_school", "after_school"]),
  emotionCards: z.array(z.enum(["happy", "confused", "sad", "angry", "excited", "tired", "anxious", "calm"])).optional(),
  mediaUrls: z.array(z.string()).max(20, "이미지/동영상은 최대 20개까지 업로드 가능합니다").optional(),
  fileUrls: z.array(z.string()).max(5, "파일은 최대 5개까지 업로드 가능합니다").optional(),
  visibility: z.enum(["public", "shared", "private"]).optional(),
});

export const clientRecordSchema = insertRecordSchema.omit({
  authorId: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
}).extend({
  content: z.string().min(1, "댓글 내용을 입력하세요"),
});

export const insertUserRelationshipSchema = createInsertSchema(userRelationships).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// === TYPE EXPORTS ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Record = typeof records.$inferSelect;
export type InsertRecord = z.infer<typeof insertRecordSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type UserRelationship = typeof userRelationships.$inferSelect;
export type InsertUserRelationship = z.infer<typeof insertUserRelationshipSchema>;
export type Notification = typeof notifications.$inferSelect;
