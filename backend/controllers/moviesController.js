import UpdateMovieDto from "../../dtos/updateMovies.dto.js";
import HTTPError from "../../errorhandling/HTTPError.js";
import asyncHandler from "../../utilityFuntions/asyncHandler.js";
import {
  getAll,
  ByID,
  create,
  update,
} from "../repositories/moviesRepository.js";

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

export const postMovies = async (req, res) => {
  const body = req.body;

  try {
    const movies = await create(body);

    res.status(201).json(movies);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Database error",
      code: err.code,
    });
  }
};

export const putMovies = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const body = req.body;

  const validatedBody = UpdateMovieDto.parse(body);

  const movies = await update(validatedBody, id);

  if (!movies) {
    throw new HTTPError(404, "Movie not found");
  }

  res.status(200).json(movies);
});
