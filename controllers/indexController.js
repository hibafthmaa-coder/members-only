const pool = require("../db/pool");

async function homeGet(req, res) {
  try {
    const result = await pool.query(`
      SELECT messages.*, users.first_name, users.last_name
      FROM messages
      JOIN users ON messages.user_id = users.id
      ORDER BY messages.timestamp DESC
    `);

    res.render("index", {
      messages: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

module.exports = { homeGet };

