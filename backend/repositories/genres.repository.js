import pool from "../../db.js";

export const getAll = async (amount = 10, page = 1) => {
  const offset = (page - 1) * amount;

  // Count all genres
  const count = await pool.query(/*sql*/ `
      SELECT COUNT(*)
      FROM public.genres
    `);

  const totalGenres = Number(count.rows[0].count);

  const result = await pool.query(
    /*sql*/ `
      SELECT
        genre_id AS "id",
        genre_name AS "genre"
      FROM public.genres
      ORDER BY genre_id ASC
      LIMIT $1 OFFSET $2
    `,
    [amount, offset],
  );

  return { totalGenres, genres: result.rows };
};

export async function getById(id) {
  const one = await pool.query(
    /*sql*/ `
    SELECT genre_id AS "id", genre_name as "genre"
    FROM public.genres 
    WHERE genre_id = $1
    `,
    [id],
  );

  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows;
  }
}

export const create = async (genre) => {
  const result = await pool.query(
    /*sql*/ `
      INSERT INTO public.genres (genre_name)
      VALUES ($1)
      RETURNING genre_id AS "id", genre_name AS "genre"
    `,
    [genre],
  );

  return result.rows[0];
};
