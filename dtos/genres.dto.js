import { z } from "zod";

const GenreDto = z.object({
  genre: z.string({ message: "A genre name must be included" }).trim().min(1, { message: "Genre name cannot be empty" }),
});

export default GenreDto;
