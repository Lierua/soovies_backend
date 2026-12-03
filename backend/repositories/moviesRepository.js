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
