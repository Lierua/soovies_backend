import * as genresRepository from "../repositories/genres.repository.js";
import GenreDto from "../../dtos/genres.dto.js";
import asyncHandler from "../../utilityFunctions/asyncHandler.js";

export const getAllGenres = async (req, res) => {
  const query = req.query;
  const genres = await genresRepository.getAll(query);

  if (!genres) {
    throw new HTTPError(404, "Not found");
  }

  res.status(200).json(genres);
};

export const getSingleGenre = async (req, res) => {
  const { id } = req.params;

  const genre = await genresRepository.getById(id);

  if (genre) {
    return res.status(200).json(genre);
  } else {
    res.sendStatus(404);
  }
};

export const createGenre = asyncHandler(async (req, res) => {
  const validatedBody = GenreDto.parse(req.body);

  const newGenre = await genresRepository.create(validatedBody.genre);

  return res.status(201).json(newGenre);
});
