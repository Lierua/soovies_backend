import express from "express";
import pool from "./db.js";
import cors from "cors";

const app = express();
const port = 3000;

app.use(express.json());

app.use(cors({ origin: "http://localhost:5173" }));
app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

///////// MOVIES BACKEND ////////////
import moviesRouter from "./backend/routers/movies.router.js";

app.use("/movies", moviesRouter);

///////// PUBLISCHER BACKEND ////////////
import publishersRouter from "./backend/routers/publishers.router.js";

app.use("/publishers", publishersRouter);

///////// USER BACKEND ////////////
import userRouter from "./backend/routers/users.router.js";

app.use("/users", userRouter);

///////// GENRE BACKEND ////////////
import genresRouter from "./backend/routers/genres.routers.js";

app.use("/genres", genresRouter);
