const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(express.json());

const PORT = 3000;

const db = new sqlite3.Database("./database/university.db");


app.get("/api/courses", (req, res) => {
  db.all("SELECT * FROM courses", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Error fetching courses" });
    }
    res.json(rows);
  });
});

app.get("/api/courses/:id", (req, res) => {
  db.get(
    "SELECT * FROM courses WHERE id = ?",
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: "Error fetching course" });
      }
      if (!row) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(row);
    }
  );
});


app.post("/api/courses", (req, res) => {
  const { courseCode, title, credits, description, semester } = req.body;

  const sql = `
    INSERT INTO courses (courseCode, title, credits, description, semester)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(
    sql,
    [courseCode, title, credits, description, semester],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Error creating course" });
      }

      res.status(201).json({
        id: this.lastID,
        courseCode,
        title,
        credits,
        description,
        semester
      });
    }
  );
});

app.put("/api/courses/:id", (req, res) => {
  const { courseCode, title, credits, description, semester } = req.body;

  const sql = `
    UPDATE courses
    SET courseCode = ?, title = ?, credits = ?, description = ?, semester = ?
    WHERE id = ?
  `;

  db.run(
    sql,
    [courseCode, title, credits, description, semester, req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Error updating course" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Course not found" });
      }

      res.json({ message: "Course updated successfully" });
    }
  );
});


app.delete("/api/courses/:id", (req, res) => {
  db.run(
    "DELETE FROM courses WHERE id = ?",
    [req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Error deleting course" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Course not found" });
      }

      res.json({ message: "Course deleted successfully" });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});