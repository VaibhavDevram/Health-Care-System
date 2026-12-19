const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root", // change if needed
  database: "hospital_db"
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("✅ Database Connected");
});

// ------------------ ROUTES ------------------

// Test route
app.get("/", (req, res) => {
  res.send("Backend working");
});

// ------------------ GET DOCTORS ------------------

app.get("/doctors", (req, res) => {
  db.query("SELECT * FROM doctors", (err, result) => {
    if (err) {
      console.log("❌ Doctor Fetch Error:", err);
      return res.status(500).json({ message: "Error fetching doctors" });
    }
    res.json(result);
  });
});

// ------------------ BOOK APPOINTMENT ------------------

app.post("/book", (req, res) => {
  const {
    specialty,
    clinic,
    date,
    time,
    name,
    phone,
    email,
    reason
  } = req.body;

  // Basic validation
  if (!specialty || !clinic || !date || !time || !name || !phone || !email || !reason) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.query(
    "INSERT INTO appointments (specialty, clinic, date, time, name, phone, email, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [specialty, clinic, date, time, name, phone, email, reason],
    (err, result) => {
      if (err) {
        console.log("❌ Booking Error:", err);
        return res.status(500).json({ message: "Error booking appointment" });
      }

      res.json({
        message: "✅ Appointment Booked Successfully",
        appointment_id: result.insertId
      });
    }
  );
});

// ------------------ ADD REMINDER ------------------

app.post("/reminder", (req, res) => {
  const { user_id, medicine_name, date, time } = req.body;

  if (!medicine_name || !date || !time) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.query(
    "INSERT INTO reminders (user_id, medicine_name, date, time) VALUES (?, ?, ?, ?)",
    [user_id || 1, medicine_name, date, time],
    (err, result) => {
      if (err) {
        console.log("❌ Reminder Error:", err);
        return res.status(500).json({ message: "Error adding reminder" });
      }

      res.json({
        message: "✅ Reminder Added",
        reminder_id: result.insertId
      });
    }
  );
});

// ------------------ GET REMINDERS ------------------

app.get("/reminders", (req, res) => {
  db.query("SELECT * FROM reminders ORDER BY date, time", (err, result) => {
    if (err) {
      console.log("❌ Reminder Fetch Error:", err);
      return res.status(500).json({ message: "Error fetching reminders" });
    }

    // 🔥 Format time from HH:MM:SS → HH:MM
    const formatted = result.map(r => ({
      ...r,
      time: r.time ? r.time.slice(0, 5) : r.time
    }));

    res.json(formatted);
  });
});

// ------------------ GET APPOINTMENTS (BONUS 🔥) ------------------

app.get("/appointments", (req, res) => {
  db.query("SELECT * FROM appointments ORDER BY date, time", (err, result) => {
    if (err) {
      console.log("❌ Appointment Fetch Error:", err);
      return res.status(500).json({ message: "Error fetching appointments" });
    }

    const formatted = result.map(a => ({
      ...a,
      time: a.time ? a.time.slice(0, 5) : a.time
    }));

    res.json(formatted);
  });
});

// ------------------ START SERVER ------------------

app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});