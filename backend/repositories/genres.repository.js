import pool from "../../db.js";

export const getAll = async (amount = 10, page = 1) => {
  const offset = (page - 1) * amount;

  const result = await pool.query(
    /*sql*/ `
      SELECT genre_id AS "id", genre_name AS "genre"
      FROM public.genres
      ORDER BY genre_id ASC
      LIMIT $1 OFFSET $2
    `,
    [amount, offset]
  );

  return result.rows;
};

export async function getById(id) {
  const one = await pool.query(
    /*sql*/ `
    SELECT genre_id AS "id", genre_name as "genre"
    FROM public.genres 
    WHERE genre_id = $1
    `,
    [id]
  );

  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows;
  }
}
