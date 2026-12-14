import pool from "../../db.js";

export const getAll = async (query) => {
  const page = query.page || 1;
  const limit = query.amount || 10;
  const offset = (page - 1) * limit;
  const search = query.search || "";

  const result = await pool.query(
    /*sql*/ `
    SELECT user_id AS "id", user_name, email
    FROM public.users
    WHERE user_name ILIKE $1
    ORDER BY user_id ASC
    Limit ${limit}
    OFFSET ${offset}
  `,
    [`%${search}%`],
  );

  return result.rows;
};

// Henter en bestemt bruger
export async function getById(id) {
  const one = await pool.query(
    /*sql*/ `
    SELECT user_id AS "id", user_name, email
    FROM public.users
    WHERE user_id = $1
    `,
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
