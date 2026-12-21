import pool from "../../db.js";

export const getAll = async (query) => {
  const search = query.search || "";

  // Allowed sorting columns
  const sortColumns = {
    publisher_id: "publisher_id",
    publisher_name: "publisher_name",
    country: "country",
  };

  const sort = sortColumns[query.sort] || "publisher_id";
  const order = query.order === "ASC" ? "ASC" : "DESC";

  const result = await pool.query(
    /*sql*/ `
      SELECT
        publisher_id AS id,
        publisher_name AS "Publisher",
        country
      FROM public.publishers

      WHERE publisher_name ILIKE $1

      ORDER BY ${sort} ${order}
    `,
    [`%${search}%`],
  );

  return result.rows;
};

export async function update(id, publisher) {
  const one = await pool.query(
    /*sql*/
    `UPDATE public.publishers
        SET publisher_name=$1 ,country=$2
        WHERE publisher_id = $3
       RETURNING *`,
    [publisher.publisher_name, publisher.country, id],
  );
  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows[0];
  }
}

export async function deleteById(id) {
  const result = await pool.query(
    /*sql*/ `
      DELETE FROM public.publishers
      WHERE publisher_id = $1
      RETURNING publisher_id
    `,
    [id],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
}
