import { updateUsersDto } from "../../dtos/updateUsers.dto.js";
import { createUsersDto } from "../../dtos/createUsers.dto.js";
import HTTPError from "../../errorhandling/HTTPError.js";
import asyncHandler from "../../utilityFunctions/asyncHandler.js";
import * as usersRepository from "../repositories/users.repository.js";

// Henter alle brugere
export const getAllUsers = asyncHandler(async (req, res) => {
  const query = req.query;

  const users = await usersRepository.getAll(query);

  return res.status(200).json(users);
});

// Henter en bestemt bruger
export const getSingleUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await usersRepository.getById(id);

  if (!user) {
    throw new HTTPError(404, "User not found");
  }

  return res.status(200).json(user);
});

// Opretter en ny bruger
export const createUser = asyncHandler(async (req, res) => {
  const body = req.body;

  const validatedBody = createUsersDto.parse(body);

  const user = await usersRepository.create(validatedBody);

  return res.status(201).json(user);
});

// Opdaterer en eksisterende bruger
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const body = req.body;

  const validatedBody = updateUsersDto.parse(body);

  const user = await usersRepository.update(id, validatedBody);

  if (!user) {
    throw new HTTPError(404, "User not found");
  }

  return res.status(200).json(user);
});

// Henter alle filmratings fra en bestemt bruger
export const getUserRatings = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await usersRepository.getById(id);

  if (!user) {
    throw new HTTPError(404, "User not found");
  }

  const ratings = await usersRepository.getRatings(id);

  return res.status(200).json(ratings);
});

export const deleteUsers = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await usersRepository.deleteUser(id);

  if (result === 0) {
    throw new HTTPError(404, "User not found");
  }

  res.status(200).json({
    message: "User successfully deleted",
  });
});
