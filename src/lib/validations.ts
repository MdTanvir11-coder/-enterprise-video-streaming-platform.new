import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  handle: z
    .string()
    .min(3, "Handle must be at least 3 characters")
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers and underscore allowed"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6),
});

export const videoUploadSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().default(""),
  tags: z.string().optional().default(""),
  categoryId: z.string().optional(),
  visibility: z.enum(["public", "private", "unlisted", "draft"]).default("public"),
  isShort: z.coerce.boolean().optional().default(false),
  scheduledAt: z.string().optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1).max(2000),
  parentId: z.string().uuid().optional(),
});

export const playlistSchema = z.object({
  title: z.string().min(1).max(150),
  description: z.string().max(1000).optional().default(""),
  visibility: z.enum(["public", "private", "unlisted"]).default("public"),
  isCollaborative: z.coerce.boolean().optional().default(false),
});
