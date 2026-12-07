import { z } from "zod";

const UpdatePublisherDto = z.object({
  publisher_name: z.string({ message: "A Publisher title must be included" }).trim().min(1, { message: "Publisher title cannot be empty" }),

  country: z.string({ message: "A valid Country must be chosen" }).trim().min(1, { message: "Country cannot be empty" }),
});

export default UpdatePublisherDto;
