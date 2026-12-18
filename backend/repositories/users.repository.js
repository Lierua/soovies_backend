import pool from "../../db.js";

export const getAll = async (query) => {
  const page = query.page || 1;
  const limit = query.amount || 10;
  const offset = (page - 1) * limit;
  const search = query.search || "";

  // Count users matching the search
  const count = await pool.query(
    /*sql*/ `
      SELECT COUNT(*)
      FROM public.users u
      WHERE u.user_name ILIKE $1
    `,
    [`%${search}%`],
  );

  const totalUsers = Number(count.rows[0].count);

  const result = await pool.query(
    /*sql*/ `
      SELECT
        u.user_id AS id,
        u.user_name,
        u.email,
        COALESCE(
          json_agg(
            json_build_object(
              'rating_id', r.rating_id,
              'rating', r.rating,
              'movie', json_build_object(
                'movie_id', m.movie_id,
                'movie_name', m.movie_name
              )
            ) ORDER BY r.rating_id
          ) FILTER (WHERE r.rating_id IS NOT NULL),
          '[]'
        ) AS ratings

      FROM public.users u
      LEFT JOIN public.ratings r ON r.user_id = u.user_id
      LEFT JOIN public.movies m ON m.movie_id = r.movie_id

      WHERE u.user_name ILIKE $1

      GROUP BY u.user_id
      ORDER BY u.user_id ASC
      LIMIT $2
      OFFSET $3
    `,
    [`%${search}%`, limit, offset],
  );

  return { totalUsers, users: result.rows };
};

// Henter en bestemt bruger
export async function getById(id) {
  const one = await pool.query(
    /*sql*/ `
   SELECT
    u.user_id AS id,
    u.user_name,
    u.email,
    COALESCE(
        json_agg(
            json_build_object(
                'rating_id', r.rating_id,
                'rating', r.rating,
                'movie', json_build_object(
                    'movie_id', m.movie_id,
                    'movie_name', m.movie_name
                )
            ) ORDER BY r.rating_id
        ) FILTER (WHERE r.rating_id IS NOT NULL),
        '[]'
    ) AS ratings
FROM public.users u
LEFT JOIN public.ratings r ON r.user_id = u.user_id
LEFT JOIN public.movies m ON m.movie_id = r.movie_id
WHERE u.user_id = $1
GROUP BY u.user_id;`,
    [id],
  );

  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows[0];
  }
}

// Opretter en ny bruger
export async function create(user) {
  const one = await pool.query(
    /*sql*/ `
    INSERT INTO public.users (user_name, email)
    VALUES ($1, $2)
    RETURNING user_id AS "id", user_name, email
    `,
    [user.user_name, user.email],
  );

  return one.rows[0];
}

// Opdaterer en eksisterende bruger
export async function update(id, user) {
  const one = await pool.query(
    /*sql*/ `
    UPDATE public.users
    SET user_name = $1, email = $2
    WHERE user_id = $3
    RETURNING user_id AS "id", user_name, email
    `,
    [user.user_name, user.email, id],
  );

  if (one.rowCount === 0) {
    return null;
  } else {
    return one.rows[0];
  }
}

// Henter alle filmratings fra en bestemt bruger
export async function getRatings(id) {
  const result = await pool.query(
    /*sql*/ `
    SELECT m.movie_id, m.movie_name, r.rating
    FROM public.ratings r
    JOIN public.movies m ON r.movie_id = m.movie_id
    WHERE r.user_id = $1
    ORDER BY m.movie_id ASC
    `,
    [id],
  );

  return result.rows;
}

export const deleteUser = async (id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(`DELETE FROM ratings WHERE user_id = $1`, [id]);

    const result = await client.query(`DELETE FROM users WHERE user_id = $1`, [
      id,
    ]);

    await client.query("COMMIT");

    return result.rowCount;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
