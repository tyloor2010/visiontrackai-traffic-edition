import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(1).max(2000),
  // Hidden field a person leaves empty; a filled value marks a bot.
  trap: z.string().max(200),
});

export type ContactInput = z.infer<typeof contactSchema>;
