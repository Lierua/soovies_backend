import { z } from "zod";

const UpdateMovieDto = z.object({
  movie_name: z.string({ message: "A movie title must be included" }).trim().min(1, { message: "Movie title cannot be empty" }),

  duration: z
    .number({
      message: "Must include a duration for the movie in total minutes",
    })
    .int()
    .positive(),

  release_year: z.number({ message: "Please include the year the movie got released" }).int().min(1000, { message: "Year must be 4 digits" }).max(9999, { message: "Year must be 4 digits" }),

  publisher_id: z.number({ message: "Please select a publisher" }).int({ message: "Invalid publisher" }).positive({ message: "Please select a publisher" }),

  genre_ids: z.array(z.number().int().positive()).default([]),
});

export default UpdateMovieDto;
