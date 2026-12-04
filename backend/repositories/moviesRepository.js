import pool from "../../db.js";

export const getAll = async (query) => {
  const result = await pool.query(
    `SELECT 
      movie_name as "Movie", publisher_name as "Publisher", duration as "Duration", release_year as "Release" 
      FROM movies
      left join publishers on publishers.publisher_id = movies.publisher_id
      ORDER BY movie_id ASC`,
  );

  return result.rows;
};

export const ByID = async (id) => {
  const result = await pool.query(
    `SELECT 
      movie_name as "Movie", publisher_name as "Publisher", duration as "Duration", release_year as "Release" 
      FROM movies
      left join publishers on publishers.publisher_id = movies.publisher_id
      WHERE movie_id = $1
      ORDER BY movie_id ASC`,
    [id],
  );

  return result.rows[0] ?? null;
};

export const create = async (body) => {
  const result = await pool.query(
    `
      INSERT INTO movies
        (movie_name, release_year, duration, publisher_id)
      VALUES ($1, $2, $3, $4)
      RETURNING movie_name, release_year, duration, publisher_id
    `,
    [body.movie_name, body.release_year, body.duration, body.publisher_id],
  );

  return result.rows[0];
};

export const update = async (body, id) => {
  const result = await pool.query(
    `
      UPDATE movies
      SET movie_name = $1, release_year = $2, duration = $3, publisher_id = $4
      WHERE movie_id = $5
      RETURNING movie_name, release_year, duration, publisher_id
    `,
    [body.movie_name, body.release_year, body.duration, body.publisher_id, id],
  );

  return result.rows[0];
};
