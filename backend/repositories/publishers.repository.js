import pool from "../../db.js";

export const getAll = async (query) => {
  const page = query.page || 1;
  const limit = query.amount || 10;
  const offset = (page - 1) * limit;
  const search = query.search || "";

  // Count publishers matching the search
  const count = await pool.query(
    /*sql*/ `
      SELECT COUNT(*)
      FROM public.publishers
      WHERE publisher_name ILIKE $1
    `,
    [`%${search}%`],
  );

  const totalPublishers = Number(count.rows[0].count);

  const result = await pool.query(
    /*sql*/ `
      SELECT
        publisher_id AS id,
        publisher_name AS "Publisher",
        country
      FROM public.publishers

      WHERE publisher_name ILIKE $1

      ORDER BY publisher_id ASC
      LIMIT $2
      OFFSET $3
    `,
    [`%${search}%`, limit, offset],
  );

  return { totalPublishers, publishers: result.rows };
};

export async function getById(id) {
  const one = await pool.query(
    /*sql*/ `
    SELECT p.publisher_id AS "id",p.publisher_name AS "publisher", p.country, 
    COALESCE(
      json_agg(DISTINCT  jsonb_build_object('id',m.movie_id,'movie',m.movie_name,
        'release_year',m.release_year
      ))
      FILTER (WHERE m.movie_id IS NOT NULL),
      '[]'::json
    ) AS "movies"
    FROM public.publishers p
    LEFT JOIN public.movies m ON p.publisher_id = m.publisher_id
    WHERE p.publisher_id = $1
    GROUP BY p.publisher_id, p.country`,
    [id],
  );

  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows;
  }
}

export async function create(data) {
  const one = await pool.query(
    /*sql*/
    `INSERT INTO public.publishers
        (publisher_name,country)
       VALUES ($1, $2)
       RETURNING *;`,
    [data.publisher_name, data.country],
  );
  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows[0];
  }
}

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
