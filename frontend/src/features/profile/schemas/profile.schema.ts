import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Dozwolone są litery, cyfry i _"),
  bio: z.string().max(500),
  university: z.string().max(100),
  fieldOfStudy: z.string().max(100),
  studyYear: z.number().int().min(1).max(6).nullable(),
  avatarUrl: z.union([
    z.string().url(),
    z.string().regex(/^\/uploads\/avatars\/.+$/),
    z.literal(""),
  ]),
  coverUrl: z.union([
    z.string().url(),
    z.string().regex(/^\/uploads\/covers\/.+$/),
    z.literal(""),
  ]),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
