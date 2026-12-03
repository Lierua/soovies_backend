import { getAll, ByID } from "../repositories/moviesRepository.js";

export const getAllMovies = async (req, res) => {
  const query = req.query;

  try {
    const movies = await getAll(query);

    res.status(200).json(movies);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Database error",
      code: err.code,
    });
  }
};

export const MoviesByID = async (req, res) => {
  try {
    const movies = await ByID(req.params.id);

    if (!movies) {
      return res.status(404).json({
        error: "Item not found",
      });
    }

    res.status(200).json(movies);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Database error",
      code: err.code,
    });
  }
};
