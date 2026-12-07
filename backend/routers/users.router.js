import express from "express";
import { getAllUsers, getSingleUser, createUser, updateUser, getUserRatings } from "../controllers/users.controller.js";

const usersRouter = express.Router();

// Henter alle brugere
usersRouter.get("/", getAllUsers);

// Henter en bestemt bruger
usersRouter.get("/:id", getSingleUser);

// Opretter en ny bruger
usersRouter.post("/", createUser);

// Opdaterer en bestemt bruger
usersRouter.put("/:id", updateUser);

// Henter en brugers filmratings
usersRouter.get("/:id/ratings", getUserRatings);

export default usersRouter;
