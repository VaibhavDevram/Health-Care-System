import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [page, setPage] = useState("home");
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [medicine, setMedicine] = useState("");
  const [reminders, setReminders] = useState([]);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");

  // Fetch doctors
  useEffect(() => {
    fetch("http://localhost:5000/doctors")
      .then(res => res.json())
      .then(data => setDoctors(data));
  }, []);

  // Fetch reminders
  useEffect(() => {
    fetch("http://localhost:5000/reminders")
      .then(res => res.json())
      .then(data => setReminders(data));
  }, []);

  // 🔥 FIXED REMINDER ALERT SYSTEM (REAL-TIME + SOUND)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      const currentHours = now.getHours().toString().padStart(2, "0");
      const currentMinutes = now.getMinutes().toString().padStart(2, "0");

      const currentTime = `${currentHours}:${currentMinutes}`;

      reminders.forEach(r => {
        const reminderTime = r.time.slice(0, 5);

        if (reminderTime === currentTime) {
          setMessage(`💊 Time to take ${r.medicine_name}`);

          // 🔔 SOUND ALERT
          const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
          audio.play().catch(() => {});
        }
      });
    }, 1000); // check every second

    return () => clearInterval(interval);
  }, [reminders]);

  // Book appointment
  const book = async () => {
    if (!selectedDoctor || !time) {
      alert("Select doctor and slot!");
      return;
    }

    if (!name || !phone || !email || !reason) {
      alert("Fill all details!");
      return;
    }

    const selectedDoc = doctors.find(d => d.doctor_id === selectedDoctor);
    const startTime = time.split("-")[0];

    await fetch("http://localhost:5000/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        specialty: selectedDoc.specialization,
        clinic: "pune_medical",
        date,
        time: startTime,
        name,
        phone,
        email,
        reason
      })
    });

    setMessage("✅ Appointment booked successfully!");

    // Clear form
    setName("");
    setPhone("");
    setEmail("");
    setReason("");
    setDate("");
    setTime("");
    setSelectedDoctor("");
  };

  // Add reminder
  const reminder = async () => {
    await fetch("http://localhost:5000/reminder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: 1,
        medicine_name: medicine,
        date,
        time
      })
    });

    setMessage("💊 Reminder Set!");

    // 🔥 AUTO REFRESH REMINDERS
    fetch("http://localhost:5000/reminders")
      .then(res => res.json())
      .then(data => setReminders(data));
  };

  return (
    <div className="app">

      {/* ALERT MESSAGE */}
      {message && <div className="alert">{message}</div>}

      <h1>🏥 Healthcare System</h1>

      {/* HOME */}
      {page === "home" && (
        <div className="home">
          <button onClick={() => setPage("appointment")}>
            📅 Book Appointment
          </button>

          <button onClick={() => setPage("reminder")}>
            💊 Medicine Reminder
          </button>
        </div>
      )}

      {/* APPOINTMENT PAGE */}
      {page === "appointment" && (
        <div className="card">
          <h2>Book Appointment</h2>

          <h3>Available Doctors</h3>
          {doctors.map(doc => (
            <div
              key={doc.doctor_id}
              className="doctor"
              style={{
                border: selectedDoctor === doc.doctor_id
                  ? "2px solid lime"
                  : "none"
              }}
            >
              <p><b>{doc.name}</b> ({doc.specialization})</p>

              {/* SLOT BUTTONS */}
              {doc.available_slots &&
                doc.available_slots.split(",").map((slot, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedDoctor(doc.doctor_id);
                      setTime(slot);
                    }}
                    style={{
                      margin: "5px",
                      background:
                        time === slot && selectedDoctor === doc.doctor_id
                          ? "#22c55e"
                          : ""
                    }}
                  >
                    {slot}
                  </button>
                ))}

              <button onClick={() => setSelectedDoctor(doc.doctor_id)}>
                {selectedDoctor === doc.doctor_id ? "Selected ✅" : "Select"}
              </button>
            </div>
          ))}

          {selectedDoctor && (
            <p style={{ color: "lightgreen" }}>
              ✅ Selected Doctor: {
                doctors.find(d => d.doctor_id === selectedDoctor)?.name
              }
            </p>
          )}

          {time && (
            <p style={{ color: "lightblue" }}>
              ⏰ Selected Slot: {time}
            </p>
          )}

          <h3>Patient Details</h3>

          <input placeholder="Your Name" onChange={e => setName(e.target.value)} />
          <input placeholder="Phone Number" onChange={e => setPhone(e.target.value)} />
          <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
          <input placeholder="Reason for Visit" onChange={e => setReason(e.target.value)} />

          <input type="date" onChange={e => setDate(e.target.value)} />

          <button
            className="main-btn"
            onClick={book}
            disabled={!selectedDoctor || !time || !date}
          >
            Confirm Booking
          </button>

          <button onClick={() => setPage("home")}>⬅ Back</button>
        </div>
      )}

      {/* REMINDER PAGE */}
      {page === "reminder" && (
        <div className="card">
          <h2>Medicine Reminder</h2>

          <input
            placeholder="Medicine Name"
            onChange={e => setMedicine(e.target.value)}
          />

          <input type="date" onChange={e => setDate(e.target.value)} />
          <input type="time" onChange={e => setTime(e.target.value)} />

          <button className="main-btn" onClick={reminder}>
            Set Reminder
          </button>

          <h3>📋 Your Reminders</h3>

          {reminders.length === 0 && <p>No reminders yet</p>}

          {reminders.map(r => (
            <div className="reminder-card" key={r.reminder_id}>
              💊 {r.medicine_name} <br />
              📅 {new Date(r.date).toLocaleDateString("en-GB", {
               day: "2-digit",
               month: "short",
               year: "numeric"
})} ⏰ {r.time}
            </div>
          ))}

          <button onClick={() => setPage("home")}>⬅ Back</button>
        </div>
      )}

    </div>
  );
}

export default App;