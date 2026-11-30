import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().pipe(z.email()).transform((email) => email.toLowerCase()),
  password: z.string().min(12).max(128),
});

export const credentialsSchema = z.object({
  email: z.string().trim().pipe(z.email()).transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(128),
});

export function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
