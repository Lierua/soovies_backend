import pool from "../../db.js";

export const getAll = async (query) => {
  const page = query.page || 1;
  const limit = query.amount || 10;
  const offset = (page - 1) * limit;
  const sort = "movies.movie_name";
  const order = query.order ? "ASC" : "DESC";
  const search = query.search || "";
  const genre = query.genre ? Number(query.genre) : null;

  const result = await pool.query(
    `
    SELECT 
      movies.movie_id AS id,
      movies.movie_name AS "Movie",
      publishers.publisher_name AS "Publisher",
      movies.duration AS "Duration",
      movies.release_year AS "Release",

      COALESCE(
        json_agg(DISTINCT genres.genre_name)
          FILTER (WHERE genres.genre_id IS NOT NULL),
        '[]'::json
      ) AS "Genres",

      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'user_id', ratings.user_id,
            'rating', ratings.rating
          )
        ) FILTER (WHERE ratings.rating_id IS NOT NULL),
        '[]'::jsonb
      ) AS "User_Ratings",

      ROUND(AVG(ratings.rating), 2) AS "Rating"

    FROM movies

    LEFT JOIN publishers
      ON publishers.publisher_id = movies.publisher_id

    LEFT JOIN movie_genres
      ON movie_genres.movie_id = movies.movie_id

    LEFT JOIN genres
      ON genres.genre_id = movie_genres.genre_id

    LEFT JOIN ratings
      ON ratings.movie_id = movies.movie_id

    WHERE movies.movie_name ILIKE $1

    AND (
      $2::INTEGER IS NULL
      OR EXISTS (
        SELECT 1
        FROM movie_genres AS mg
        WHERE mg.movie_id = movies.movie_id
        AND mg.genre_id = $2
      )
    )

    GROUP BY
      movies.movie_id,
      movies.movie_name,
      publishers.publisher_name,
      movies.duration,
      movies.release_year

    ORDER BY ${sort} ${order}

    LIMIT ${limit}
    OFFSET ${offset}
    `,
    [`%${search}%`, genre]
  );

  return result.rows;
};

export const ByID = async (id) => {
  const result = await pool.query(
    // `    SELECT
    //   movies.movie_id AS id,
    //   movies.movie_name AS "Movie",
    //   publishers.publisher_name AS "Publisher",
    //   movies.duration AS "Duration",
    //   movies.release_year AS "Release",

    //   COALESCE(
    //     json_agg(genres.genre_name)
    //     FILTER (WHERE genres.genre_id IS NOT NULL),
    //     '[]'::json
    //   ) AS "Genres",

    //    COALESCE(
    //     json_agg(
    //         DISTINCT jsonb_build_object(
    //             'user_id', ratings.user_id,
    //             'rating', ratings.rating
    //         )
    //     ) FILTER (WHERE ratings.rating_id IS NOT NULL),
    //     '[]'::json
    // ) AS "User_Ratings",

    // Round(AVG(ratings.rating), 2) AS "Rating"

    // FROM movies
    //       LEFT JOIN publishers
    //   ON publishers.publisher_id = movies.publisher_id

    // LEFT JOIN movie_genres
    //   ON movie_genres.movie_id = movies.movie_id

    // LEFT JOIN genres
    //   ON genres.genre_id = movie_genres.genre_id

    // WHERE movies.movie_id = $1

    // GROUP BY
    //   movies.movie_id,
    //   movies.movie_name,
    //   publishers.publisher_name,
    //   movies.duration,
    //   movies.release_year

    `   SELECT
      m.movie_id AS id,
      m.movie_name AS "Movie",
      p.publisher_name AS "Publisher",
      m.duration AS "Duration",
      m.release_year AS "Release",
      COALESCE(g.genres, '[]'::json) AS "Genres",
      COALESCE(r.user_ratings, '[]'::json) AS "User_Ratings",
      r.avg_rating AS "Rating"
    FROM movies m
    LEFT JOIN publishers p
      ON p.publisher_id = m.publisher_id
    LEFT JOIN LATERAL (
      SELECT json_agg(ge.genre_name) AS genres
      FROM movie_genres mg
      JOIN genres ge ON ge.genre_id = mg.genre_id
      WHERE mg.movie_id = m.movie_id
    ) g ON true
    LEFT JOIN LATERAL (
      SELECT
        json_agg(json_build_object('user_id', ra.user_id, 'rating', ra.rating)) AS user_ratings,
        ROUND(AVG(ra.rating), 2) AS avg_rating
      FROM ratings ra
      WHERE ra.movie_id = m.movie_id
    ) r ON true
    WHERE m.movie_id = $1
    `,
    [id]
  );

  return result.rows[0] ?? null;
};

export const create = async (body) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const movieResult = await client.query(
      `
        INSERT INTO movies
          (movie_name, release_year, duration, publisher_id)
        VALUES ($1, $2, $3, $4)
        RETURNING movie_id, movie_name, release_year, duration, publisher_id
      `,
      [body.movie_name, body.release_year, body.duration, body.publisher_id]
    );

    const movie = movieResult.rows[0];

    for (const genreId of body.genre_ids) {
      await client.query(
        `
          INSERT INTO movie_genres
            (movie_id, genre_id)
          VALUES ($1, $2)
        `,
        [movie.movie_id, genreId]
      );
    }

    await client.query("COMMIT");

    return movie;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const update = async (body, id) => {
  const result = await pool.query(
    `
      UPDATE movies
      SET movie_name = $1, release_year = $2, duration = $3, publisher_id = $4
      WHERE movie_id = $5
      RETURNING movie_name, release_year, duration, publisher_id
    `,
    [body.movie_name, body.release_year, body.duration, body.publisher_id, id]
  );

  return result.rows[0];
};

export const deleteMovie = async (id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(`DELETE FROM movie_genres WHERE movie_id = $1`, [id]);

    await client.query(`DELETE FROM ratings WHERE movie_id = $1`, [id]);

    const result = await client.query(`DELETE FROM movies WHERE movie_id = $1`, [id]);

    await client.query("COMMIT");

    return result.rowCount;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
