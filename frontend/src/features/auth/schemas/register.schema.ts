import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().min(2, "Imię musi mieć min. 2 znaki").max(50),
    lastName: z.string().min(2, "Nazwisko musi mieć min. 2 znaki").max(50),
    username: z
      .string()
      .min(3, "Nazwa użytkownika musi mieć min. 3 znaki")
      .max(30, "Nazwa użytkownika może mieć max. 30 znaków"),
    email: z.string().email("Podaj prawidłowy adres e-mail"),
    password: z
      .string()
      .min(8, "Hasło musi mieć min. 8 znaków")
      .max(128, "Hasło może mieć max. 128 znaków"),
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
