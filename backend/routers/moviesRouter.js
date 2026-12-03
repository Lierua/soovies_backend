import express from "express";
import { getAllMovies, MoviesByID } from "../controllers/moviesController.js";

const moviesRouter = express.Router();

moviesRouter.get("/", getAllMovies);
moviesRouter.get("/:id", MoviesByID);

export default moviesRouter;
