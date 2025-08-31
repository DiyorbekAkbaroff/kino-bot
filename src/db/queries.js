export const queries = {
    GET_MOVIE_BY_CODE: "SELECT * FROM data WHERE code = $1 LIMIT 1",
    ADD_MOVIE: "INSERT INTO data (code, file_id, file_name, trailer) VALUES ($1,$2,$3,$4) RETURNING *",
    CHECK_USER: "SELECT * FROM users WHERE user_id = $1",
    ADD_USER: "INSERT INTO users (user_id, username) VALUES ($1,$2) ON CONFLICT DO NOTHING",
  };
  