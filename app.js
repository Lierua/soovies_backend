import express from "express";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

///////// MOVIES BACKEND ////////////
import moviesRouter from "./backend/routers/moviesRouter.js";

app.use("/movies", moviesRouter);
