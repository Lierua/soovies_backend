import { z } from "zod";

// Validerer oplysninger ved oprettelse af en bruger
export const createUsersDto = z.object({
  user_name: z.string({ message: "A username must be included" }).trim().min(1, { message: "Username cannot be empty" }),

  email: z
    .string({ message: "An email must be included" })
    .trim()
    .pipe(z.email({ message: "Please enter a valid email address" })),
});
