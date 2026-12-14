import movieDto from "../../dtos/movies.dto.js";
import HTTPError from "../../errorhandling/HTTPError.js";
import asyncHandler from "../../utilityFunctions/asyncHandler.js";
import {
  getAll,
  ByID,
  create,
  update,
  deleteMovie,
} from "../repositories/movies.repository.js";

export const getAllMovies = asyncHandler(async (req, res) => {
  const query = req.query;

  const movies = await getAll(query);

  if (!movies) {
    throw new HTTPError(404, "Not found");
  }

  res.status(200).json(movies);
});

export const MoviesByID = asyncHandler(async (req, res) => {
  const movies = await ByID(req.params.id);

  if (!movies) {
    throw new HTTPError(404, "Movie not found");
  }

  res.status(200).json(movies);
});

export const postMovies = asyncHandler(async (req, res) => {
  const body = req.body;

  const validatedBody = movieDto.parse(body);

  const movies = await create(validatedBody);

  res.status(200).json(movies);
});

export const putMovies = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const body = req.body;

  const validatedBody = movieDto.parse(body);

  const movies = await update(validatedBody, id);

  if (!movies) {
    throw new HTTPError(404, "Movie not found");
  }

  res.status(200).json(movies);
});

export const deleteMovies = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await deleteMovie(id);

  if (result === 0) {
    throw new HTTPError(404, "Movie not found");
  }

  res.status(200).json({
    message: "Movie successfully deleted",
  });
});
