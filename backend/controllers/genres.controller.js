import * as genresRepository from "../repositories/genres.repository.js";

export const getAllGenres = async (req, res) => {
  const genres = await genresRepository.getAll();

  if (genres) {
    res.status(200).json(genres);
  } else {
    res.sendStatus(404);
  }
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