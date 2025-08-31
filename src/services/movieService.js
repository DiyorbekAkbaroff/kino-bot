import pool from "../config/db.js";

async function getMovieByCode(code) {
  const query = "SELECT * FROM data WHERE code = $1 LIMIT 1";
  const { rows } = await pool.query(query, [code]);
  return rows[0];
}

async function addMovie({ code, file_id, file_name, genre, year, duration, description, trailer }) {
  const query = `
    INSERT INTO data (code, file_id, file_name, genre, year, duration, description, trailer)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (code) DO UPDATE
      SET file_id = EXCLUDED.file_id,
          file_name = EXCLUDED.file_name,
          genre = EXCLUDED.genre,
          year = EXCLUDED.year,
          duration = EXCLUDED.duration,
          description = EXCLUDED.description,
          trailer = EXCLUDED.trailer,
          updated_at = NOW()
  `;
  await pool.query(query, [code, file_id, file_name, genre, year, duration, description, trailer]);
}

async function getAllMovies() {
  const { rows } = await pool.query("SELECT code, file_name FROM data ORDER BY id DESC");
  return rows;
}

async function deleteMovie(code) {
  const res = await pool.query("DELETE FROM data WHERE code = $1 RETURNING *", [code]);
  return res.rowCount > 0;
}

async function countMovies() {
  const { rows } = await pool.query("SELECT COUNT(*) FROM data");
  return parseInt(rows[0].count, 10);
}

async function searchMovies(name) {
  const query = "SELECT * FROM data WHERE file_name ILIKE $1 LIMIT 10";
  const { rows } = await pool.query(query, [`%${name}%`]);
  return rows;
}

async function getRandomMovie() {
  const { rows } = await pool.query("SELECT * FROM data ORDER BY RANDOM() LIMIT 1");
  return rows[0];
}

async function getLatestMovies(limit = 10) {
  const query = "SELECT * FROM data ORDER BY created_at DESC LIMIT $1";
  const { rows } = await pool.query(query, [limit]);
  return rows;
}

async function getTopRatedMovies(limit = 10) {
  const query = `
    SELECT d.*, AVG(r.rating)::NUMERIC(3,2) as avg_rating, COUNT(r.rating) as rating_count
    FROM data d
    LEFT JOIN ratings r ON d.code = r.movie_code
    GROUP BY d.id, d.code, d.file_id, d.file_name, d.created_at, d.updated_at
    HAVING COUNT(r.rating) >= 2
    ORDER BY avg_rating DESC, rating_count DESC
    LIMIT $1
  `;
  const { rows } = await pool.query(query, [limit]);
  return rows;
}

async function getMostViewedMovies(limit = 10) {
  const query = "SELECT * FROM data ORDER BY views DESC LIMIT $1";
  const { rows } = await pool.query(query, [limit]);
  return rows;
}

async function searchByGenre(genre, limit = 10) {
  const query = "SELECT * FROM data WHERE genre ILIKE $1 ORDER BY created_at DESC LIMIT $2";
  const { rows } = await pool.query(query, [`%${genre}%`, limit]);
  return rows;
}

async function searchByYear(year, limit = 10) {
  const query = "SELECT * FROM data WHERE year = $1 ORDER BY created_at DESC LIMIT $2";
  const { rows } = await pool.query(query, [year, limit]);
  return rows;
}

async function incrementViews(code) {
  const query = "UPDATE data SET views = COALESCE(views, 0) + 1 WHERE code = $1";
  await pool.query(query, [code]);
}

async function getStats() {
  const queries = {
    totalMovies: "SELECT COUNT(*) as count FROM data",
    avgRating: "SELECT AVG(rating)::NUMERIC(3,2) as avg FROM ratings",
    totalViews: "SELECT SUM(COALESCE(views, 0)) as total FROM data",
    mostPopular: "SELECT * FROM data ORDER BY views DESC LIMIT 1"
  };
  
  const results = {};
  
  for (const [key, query] of Object.entries(queries)) {
    const { rows } = await pool.query(query);
    if (key === 'mostPopular') {
      results[key] = rows[0];
    } else {
      results[key] = rows[0][Object.keys(rows[0])[0]];
    }
  }
  
  return results;
}

async function getDetailedStats() {
  const queries = {
    totalMovies: "SELECT COUNT(*) as count FROM data",
    totalRatings: "SELECT COUNT(*) as count FROM ratings",
    totalFavorites: "SELECT COUNT(*) as count FROM favorites",
    todayActivity: "SELECT COUNT(*) as count FROM user_activity WHERE created_at >= CURRENT_DATE",
    avgRating: "SELECT AVG(rating)::NUMERIC(3,2) as avg FROM ratings"
  };
  
  const results = {};
  
  for (const [key, query] of Object.entries(queries)) {
    const { rows } = await pool.query(query);
    results[key] = rows[0][Object.keys(rows[0])[0]] || 0;
  }
  
  return results;
}

async function getMoviesByYear() {
  const query = `
    SELECT year, COUNT(*) as count 
    FROM data 
    WHERE year IS NOT NULL 
    GROUP BY year 
    ORDER BY year DESC
  `;
  const { rows } = await pool.query(query);
  return rows;
}

export default { 
  getMovieByCode, 
  addMovie, 
  getAllMovies, 
  deleteMovie, 
  countMovies, 
  searchMovies, 
  getRandomMovie,
  getLatestMovies,
  getTopRatedMovies,
  getMostViewedMovies,
  searchByGenre,
  searchByYear,
  incrementViews,
  getStats,
  getDetailedStats,
  getMoviesByYear
};
