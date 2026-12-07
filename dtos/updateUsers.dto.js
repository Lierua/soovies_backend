import { z } from "zod";

// Validerer brugerens oplysninger ved opdatering
export const updateUsersDto = z.object({
  user_name: z.string().trim().min(1),
  email: z.string().email(),
});
