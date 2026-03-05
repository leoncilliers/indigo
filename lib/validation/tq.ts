import { z } from "zod";

export const createTqSchema = z.object({
  projectId: z.string().min(1),
  contractId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(10),
  discipline: z.string().min(2),
  location: z.string().min(2),
  dueDate: z.string().optional(),
});

export const transitionTqSchema = z.object({
  tqId: z.string().min(1),
  toStatus: z.enum(["draft", "submitted", "under_review", "answered", "closed"]),
});
