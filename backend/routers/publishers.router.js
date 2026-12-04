import express from "express";
import * as publishersController from "../controllers/publishers.controller.js";

const publishersRouter = express();

publishersRouter.get("/publishers", publishersController.getAllPublishers);

publishersRouter.get("/publishers/:id", publishersController.getSinglePublisher);

publishersRouter.post("/publishers", publishersController.createPublisher);

publishersRouter.put("/publishers/:id", publishersController.updatePublisher);

publishersRouter.delete("/publishers/:id", publishersController.deletePublisher);



export default publishersRouter;
