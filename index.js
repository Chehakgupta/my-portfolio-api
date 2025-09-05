import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// PostgreSQL connection
const pool = new Pool({
  user: process.env.DB_USER || "chehakgupta",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "portfolio",
  password: process.env.DB_PASSWORD || "",
  port: process.env.DB_PORT || 5432,
});

// Root route
app.get("/", (req, res) => {
  res.send("Hello, your API works ✅");
});

//
// -------- HEALTH CHECK --------
//
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

//
// -------- USER ROUTES --------
//
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users LIMIT 1");
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

app.post("/users", async (req, res) => {
  const { name, email, github, linkedin, portfolio } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, github, linkedin, portfolio) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [name, email, github, linkedin, portfolio]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add user" });
  }
});

//
// -------- EDUCATION ROUTES --------
//
app.get("/education", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM education ORDER BY year DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch education" });
  }
});

app.post("/education", async (req, res) => {
  const { user_id, degree, institution, year } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO education (user_id, degree, institution, year) VALUES ($1, $2, $3, $4) RETURNING *",
      [user_id, degree, institution, year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add education" });
  }
});

//
// -------- EXPERIENCES ROUTES --------
//
app.get("/experiences", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM experiences ORDER BY start_year DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch experiences" });
  }
});

app.post("/experiences", async (req, res) => {
  const { user_id, company, role, start_year, end_year } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO experiences (user_id, company, role, start_year, end_year) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [user_id, company, role, start_year, end_year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add experience" });
  }
});

//
// -------- PROJECTS ROUTES --------
//
app.get("/projects", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM projects ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

app.post("/projects", async (req, res) => {
  const { title, description, tech_stack, link } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO projects (title, description, tech_stack, link) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, description, tech_stack, link]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add project" });
  }
});

// Search projects by skill
app.get("/projects/search", async (req, res) => {
  const { skill } = req.query;
  try {
    if (!skill) return res.status(400).json({ error: "Skill query is required" });

    const result = await pool.query(
      "SELECT * FROM projects WHERE $1 = ANY(tech_stack)",
      [skill]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to search projects" });
  }
});

//
// -------- SKILLS ROUTES --------
//
app.get("/skills", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM skills ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
});

app.post("/skills", async (req, res) => {
  const { name, level } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO skills (name, level) VALUES ($1, $2) RETURNING *",
      [name, level]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add skill" });
  }
});

// Top skills
app.get("/skills/top", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM skills ORDER BY id ASC LIMIT 5");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch top skills" });
  }
});

//
// -------- CONTACT ROUTES --------
//
app.post("/contact", async (req, res) => {
  const { name, email, message } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3) RETURNING *",
      [name, email, message]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save contact message" });
  }
});

//
// -------- SEARCH ROUTE --------
//
app.get("/search", async (req, res) => {
  const { q } = req.query;
  try {
    if (!q) return res.status(400).json({ error: "Query is required" });

    const projects = await pool.query(
      "SELECT * FROM projects WHERE title ILIKE $1 OR description ILIKE $1",
      [`%${q}%`]
    );
    const skills = await pool.query(
      "SELECT * FROM skills WHERE name ILIKE $1",
      [`%${q}%`]
    );

    res.json({ projects: projects.rows, skills: skills.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to search" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
