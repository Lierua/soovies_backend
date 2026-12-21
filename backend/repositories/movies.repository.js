import pool from "../../db.js";

export const getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.amount) || null;
  const offset = (page - 1) * limit;
  const search = query.search || "";
  const genre = query.genre ? Number(query.genre) : null;

  const sortColumns = {
    movie_name: "movies.movie_name",
    publisher_name: "publishers.publisher_name",
    release_year: "movies.release_year",
    duration: "movies.duration",
    avg_rating: "rating_data.avg_rating",
  };

  const sort = sortColumns[query.sort] || "movies.movie_name";

  const order = query.order === "ASC" ? "ASC" : "DESC";

  const result = await pool.query(
    `
    SELECT
      movies.movie_id AS id,
      movies.movie_name AS "Movie",
      publishers.publisher_name AS "Publisher",
      movies.duration AS "Duration",
      movies.release_year AS "Release",
      COALESCE(genre_data.genres, '[]'::json) AS "Genres",
      COALESCE(rating_data.user_ratings, '[]'::json) AS "User_Ratings",
      rating_data.avg_rating AS "Rating"
    FROM movies
    LEFT JOIN publishers
      ON publishers.publisher_id = movies.publisher_id
    LEFT JOIN LATERAL (
      SELECT json_agg(genres.genre_name) AS genres
      FROM movie_genres
      JOIN genres ON genres.genre_id = movie_genres.genre_id
      WHERE movie_genres.movie_id = movies.movie_id
    ) AS genre_data ON true
    LEFT JOIN LATERAL (
      SELECT
        json_agg(
          json_build_object('user_name', users.user_name, 'rating', ratings.rating)
        ) AS user_ratings,
        ROUND(AVG(ratings.rating), 2) AS avg_rating
      FROM ratings
      LEFT JOIN users ON users.user_id = ratings.user_id
      WHERE ratings.movie_id = movies.movie_id
    ) AS rating_data ON true
    WHERE movies.movie_name ILIKE $1
      AND (
        $2::INTEGER IS NULL
        OR EXISTS (
          SELECT 1
          FROM movie_genres
          WHERE movie_genres.movie_id = movies.movie_id
            AND movie_genres.genre_id = $2
        )
      )
    ORDER BY ${sort} ${order}
    LIMIT $3
    OFFSET $4
    `,
    [`%${search}%`, genre, limit, offset],
  );

  return result.rows;
};

export const ByID = async (id) => {
  const result = await pool.query(
    `
    SELECT
      movies.movie_id AS id,
      movies.movie_name AS "Movie",
      publishers.publisher_name AS "Publisher",
      movies.duration AS "Duration",
      movies.release_year AS "Release",
      COALESCE(genre_data.genres, '[]'::json) AS "Genres",
      COALESCE(rating_data.user_ratings, '[]'::json) AS "User_Ratings",
      rating_data.avg_rating AS "Rating"
    FROM movies
    LEFT JOIN publishers
      ON publishers.publisher_id = movies.publisher_id
    LEFT JOIN LATERAL (
      SELECT json_agg(genres.genre_name) AS genres
      FROM movie_genres
      JOIN genres ON genres.genre_id = movie_genres.genre_id
      WHERE movie_genres.movie_id = movies.movie_id
    ) AS genre_data ON true
    LEFT JOIN LATERAL (
      SELECT
        json_agg(
          json_build_object('user_name', users.user_name, 'rating', ratings.rating)
        ) AS user_ratings,
        ROUND(AVG(ratings.rating), 2) AS avg_rating
      FROM ratings
      LEFT JOIN users ON users.user_id = ratings.user_id
      WHERE ratings.movie_id = movies.movie_id
    ) AS rating_data ON true
    WHERE movies.movie_id = $1
    `,
    [id],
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
      [body.movie_name, body.release_year, body.duration, body.publisher_id],
    );

    const movie = movieResult.rows[0];

    for (const genreId of body.genre_ids) {
      await client.query(
        `
          INSERT INTO movie_genres
            (movie_id, genre_id)
          VALUES ($1, $2)
        `,
        [movie.movie_id, genreId],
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
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
        UPDATE movies
        SET movie_name = $1, release_year = $2, duration = $3, publisher_id = $4
        WHERE movie_id = $5
        RETURNING movie_name, release_year, duration, publisher_id
      `,
      [body.movie_name, body.release_year, body.duration, body.publisher_id, id],
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query("DELETE FROM movie_genres WHERE movie_id = $1", [id]);

    for (const genreId of body.genre_ids) {
      await client.query(
        `
          INSERT INTO movie_genres
            (movie_id, genre_id)
          VALUES ($1, $2)
        `,
        [id, genreId],
      );
    }

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
