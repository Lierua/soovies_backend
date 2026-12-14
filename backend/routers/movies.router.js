import express from "express";
import {
  deleteMovies,
  getAllMovies,
  MoviesByID,
  postMovies,
  putMovies,
} from "../controllers/movies.controller.js";

const moviesRouter = express.Router();

moviesRouter.get("/", getAllMovies);
moviesRouter.get("/:id", MoviesByID);
moviesRouter.post("/", postMovies);
moviesRouter.put("/:id", putMovies);
moviesRouter.delete("/:id", deleteMovies);

export default moviesRouter;
