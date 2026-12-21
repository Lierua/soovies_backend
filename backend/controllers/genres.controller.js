import * as genresRepository from "../repositories/genres.repository.js";
import GenreDto from "../../dtos/genres.dto.js";
import asyncHandler from "../../utilityFunctions/asyncHandler.js";

export const getAllGenres = async (req, res) => {
  const amount = Number(req.query.amount ?? 10);
  const page = Number(req.query.page ?? 1);

  if (!Number.isInteger(amount) || !Number.isInteger(page) || amount < 1 || page < 1) {
    return res.status(400).json({
      message: "Invalid pagination parameters",
    });
  }

  const genres = await genresRepository.getAll(amount, page);

  return res.status(200).json(genres);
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
