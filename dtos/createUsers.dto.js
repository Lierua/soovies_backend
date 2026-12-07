import { z } from "zod";

// Validerer oplysninger ved oprettelse af en bruger
export const createUsersDto = z.object({
  user_name: z.string().trim().min(1),
  email: z.string().email(),
});
