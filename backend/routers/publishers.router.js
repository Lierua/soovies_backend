import express from "express";
import * as publishersController from "../controllers/publishers.controller.js";

const publishersRouter = express();

publishersRouter.get("/", publishersController.getAllPublishers);

publishersRouter.get("/:id", publishersController.getSinglePublisher);

publishersRouter.post("/", publishersController.createPublisher);

publishersRouter.put("/:id", publishersController.updatePublisher);

publishersRouter.delete("/:id", publishersController.deletePublishers);

export default publishersRouter;
