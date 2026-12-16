import express from "express";
import * as genresController from "../controllers/genres.controller.js";

const genresRouter = express();

genresRouter.get("/", genresController.getAllGenres);

genresRouter.get("/:id", genresController.getSingleGenre);

genresRouter.post("/", genresController.createGenre);

export default genresRouter;
