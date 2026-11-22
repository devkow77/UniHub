import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().min(2, "Imię musi mieć minimum 2 znaki").max(50),
    lastName: z.string().min(2, "Nazwisko musi mieć minimum 2 znaki").max(50),
    username: z
      .string()
      .min(3, "Nazwa użytkownika musi mieć minimum 3 znaki")
      .max(30, "Nazwa użytkownika może mieć maksymalnie 30 znaków"),
    email: z.string().email("Podaj prawidłowy adres e-mail"),
    password: z
      .string()
      .min(8, "Hasło musi mieć minimum 8 znaków")
      .max(128, "Hasło może mieć maksymalnie 128 znaków"),
    confirmPassword: z.string(),
    university: z.string().max(100).optional(),
    fieldOfStudy: z.string().max(100).optional(),
    studyYear: z.number().int().min(1).max(10).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Hasła muszą być identyczne",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
