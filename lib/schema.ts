import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { Answers } from "./types";

/** Questionnaire submissions, rendered for reading on /responses. */
export const submissions = pgTable("submissions", {
  id: text("id").primaryKey(),
  part: text("part").notNull(),
  respondentName: text("respondent_name"),
  respondentRole: text("respondent_role"),
  company: text("company"),
  answers: jsonb("answers").$type<Answers>().notNull(),
  brief: text("brief"),
  cursorPrompt: text("cursor_prompt"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SubmissionSelect = typeof submissions.$inferSelect;
export type SubmissionInsert = typeof submissions.$inferInsert;
