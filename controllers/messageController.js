const pool = require("../db/pool");

async function messageGet(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM messages ORDER BY timestamp DESC"
    );

    res.render("new-message");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

async function messagePost(req, res) {
  const { title, text } = req.body;

  if (!title.trim() || !text.trim()) {
    return res.status(400).send("Title and message are required.");
  }

  try {
    await pool.query(
      `INSERT INTO messages (title, text, user_id)
       VALUES ($1, $2, $3)`,
      [title.trim(), text.trim(), req.user.id]
    );

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

async function deleteMessage(req, res) {
  try {
    await pool.query(
      "DELETE FROM messages WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

module.exports = {
  messageGet,
  messagePost,
  deleteMessage,
};


