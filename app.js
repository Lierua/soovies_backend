import express from "express";
import pool from "./db.js";
import publishersRouter from "./backend/routers/publishers.router.js";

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

// app.get("/publishers", async (req, res) => {
//   //send an http request to the server
//   //the server recieves this request url
//   //the server then interprets the request and asks the database for data that matches the endpoint, using sql
//   //the database sends back the data asked, organised as objects. And then the server, takes those objects and returns them as json

//   try {
//     const all = await pool.query(/*sql*/ `
//       SELECT publisher_id as "id", publisher_name as "Publisher", country
//       FROM public.publishers
//       ORDER BY publisher_id ASC
//     `);

//     res.json(all.rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// });

app.use(publishersRouter);
