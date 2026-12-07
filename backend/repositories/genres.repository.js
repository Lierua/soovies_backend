import pool from "../../db.js";

export const getAll = async () => {
  const result = await pool.query(/*sql*/ `
      SELECT genre_id as "id", genre_name as "genre"
      FROM public.genres
      ORDER BY genre_id ASC
    `);

  if (!result) {
    return null;
  }

  return result.rows;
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
