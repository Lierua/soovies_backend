import express from "express";
import {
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

export default moviesRouter;
