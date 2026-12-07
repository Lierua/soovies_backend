import express from "express";
import pool from "./db.js";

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
import moviesRouter from "./backend/routers/movies.router.js";

app.use("/movies", moviesRouter);

///////// PUBLISCHER BACKEND ////////////
import publishersRouter from "./backend/routers/publishers.router.js";

app.use("/publisher", publishersRouter);

///////// USER BACKEND ////////////
/* import userRouter from "./backend/routers/user.router.js";

app.use("/user", userRouter); */

///////// GENRE BACKEND ////////////
/* import genreRouter from "./backend/routers/genre.router.js";

app.use("/genre", genreRouter); */
