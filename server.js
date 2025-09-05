const express = require("express");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
const PORT = 5000;

app.use(bodyParser.json());

// Import routes
const profileRoutes = require("./routes/profile");
const projectsRoutes = require("./routes/projects");
const skillsRoutes = require("./routes/skills");

app.use("/api/profile", profileRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/skills", skillsRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
