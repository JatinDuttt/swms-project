const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    }
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "SWMS API running" });
});

app.get("/health", (req, res) => {
  res.json({ message: "SWMS API running" });
});

app.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All registration fields are required." });
  }

  db.query("SELECT id FROM users WHERE email = ?", [email], (checkError, users) => {
    if (checkError) {
      console.log(checkError);
      return res.status(500).json({ message: "Unable to validate the account." });
    }

    if (users.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const sql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, password, role], (insertError) => {
      if (insertError) {
        console.log(insertError);
        return res.status(500).json({ message: "Error registering user." });
      }

      return res.status(201).json({ message: "User registered successfully." });
    });
  });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const sql =
    "SELECT id, name, email, role FROM users WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (error, result) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ message: "Error logging in." });
    }

    if (result.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.json({
      message: "Login successful.",
      user: result[0]
    });
  });
});

app.post("/report", (req, res) => {
  const { title, description, location } = req.body;

  if (!title || !description || !location) {
    return res
      .status(400)
      .json({ message: "Title, description, and location are required." });
  }

  const sql =
    "INSERT INTO reports (title, description, location, status) VALUES (?, ?, ?, ?)";

  db.query(sql, [title, description, location, "Pending"], (error, result) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ message: "Error submitting report." });
    }

    return res.status(201).json({
      message: "Report submitted successfully.",
      reportId: result.insertId
    });
  });
});

app.get("/reports", (req, res) => {
  db.query("SELECT * FROM reports ORDER BY id DESC", (error, result) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ message: "Unable to fetch reports." });
    }

    return res.json(result);
  });
});

app.put("/update-status/:id", (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "A status value is required." });
  }

  db.query(
    "UPDATE reports SET status = ? WHERE id = ?",
    [status, req.params.id],
    (error, result) => {
      if (error) {
        console.log(error);
        return res.status(500).json({ message: "Unable to update the report status." });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Report not found." });
      }

      return res.json({ message: "Status updated successfully." });
    }
  );
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
