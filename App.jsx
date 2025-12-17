import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:5000";

/* ============================
   MAIN APP
============================ */
function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [page, setPage] = useState("dashboard");

  useEffect(() => {
    axios.defaults.baseURL = API_BASE;
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setPage("dashboard");
  };

  if (!token) return <Login setToken={setToken} />;

  return (
    <div className="min-h-screen bg-sky-50 flex">
      <aside className="w-72 bg-sky-900 text-sky-50 flex flex-col shadow-xl">
        <div className="p-5 border-b border-sky-700 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-2xl">
            🏥
          </div>
          <div>
            <h1 className="text-lg font-semibold">VIT Care</h1>
            <p className="text-xs text-sky-200">
              Smart Hospital & Predictive System
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-2">
          {["dashboard", "patients", "doctors", "appointments", "predict"].map(
            (pg) => (
              <NavButton
                key={pg}
                current={page}
                page={pg}
                setPage={setPage}
              >
                {pg.charAt(0).toUpperCase() + pg.slice(1)}
              </NavButton>
            )
          )}
        </nav>

        <div className="p-4 border-t border-sky-700">
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium"
          >
            Logout
          </button>
          <p className="mt-2 text-[11px] text-sky-200 text-center">
            Logged in as <span className="font-semibold">Admin</span>
          </p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="h-16 bg-white shadow flex items-center justify-between px-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 capitalize">
              {page === "dashboard"
                ? "Hospital Overview"
                : page === "patients"
                ? "Patient Management"
                : page === "doctors"
                ? "Doctor Management"
                : page === "appointments"
                ? "Appointment Scheduling"
                : "Predictive Healthcare"}
            </h2>
          </div>
        </header>

        <section className="p-6 flex-1 overflow-auto">
          {page === "dashboard" && <DashboardHome />}
          {page === "patients" && <PatientsPage />}
          {page === "doctors" && <DoctorsPage />}
          {page === "appointments" && <AppointmentsPage />}
          {page === "predict" && <PredictionPage />}
        </section>
      </main>
    </div>
  );
}

/* ============================
   NAV BUTTON
============================ */
function NavButton({ current, page, setPage, children }) {
  const active = current === page;
  return (
    <button
      onClick={() => setPage(page)}
      className={`w-full text-left px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition
        ${active ? "bg-sky-500 text-white shadow-inner" : "text-sky-100 hover:bg-sky-800 hover:text-white"}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-sky-200" />
      {children}
    </button>
  );
}

/* ============================
   LOGIN PAGE
============================ */
function Login({ setToken }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (form.email === "admin@example.com" && form.password === "admin123") {
      const fakeToken = "dummy-jwt-token-123";
      localStorage.setItem("token", fakeToken);
      setToken(fakeToken);
    } else setError("Invalid credentials. Use admin@example.com / admin123");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-900 via-sky-800 to-sky-600 flex items-center justify-center">
      <div className="bg-white/95 rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-xl font-bold text-slate-900 mb-4">VIT Care Admin Login</h1>
        {error && <p className="text-red-700 mb-2">{error}</p>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="admin@example.com"
            className="w-full border rounded-lg px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="admin123"
            className="w-full border rounded-lg px-3 py-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="w-full bg-sky-700 hover:bg-sky-800 text-white rounded-lg py-2">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================
   DASHBOARD HOME
============================ */
function DashboardHome() {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0 });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [pRes, dRes, aRes] = await Promise.all([
          axios.get("/api/patients"),
          axios.get("/api/doctors"),
          axios.get("/api/appointments")
        ]);
        setStats({ patients: pRes.data.length, doctors: dRes.data.length, appointments: aRes.data.length });
      } catch (e) {
        console.log("Error loading stats", e);
      }
    };
    loadStats();
  }, []);

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <StatCard label="Total Patients" value={stats.patients} />
      <StatCard label="Total Doctors" value={stats.doctors} />
      <StatCard label="Appointments" value={stats.appointments} />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 flex items-center justify-between">
      <p>{label}: {value}</p>
    </div>
  );
}

/* ============================
   PATIENTS PAGE
============================ */
function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    contact: "",
  });

  const loadPatients = async () => {
    try {
      const res = await axios.get("/api/patients");
      setPatients(res.data);
    } catch (e) {
      alert("Error fetching patients");
    }
  };

  const addPatient = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/patients", form);
      setForm({ name: "", age: "", gender: "", contact: "" });
      loadPatients();
    } catch (e) {
      alert("Error adding patient");
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Add Patient Form */}
      <div className="bg-white rounded-2xl shadow p-5">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Register New Patient
        </h3>

        <form
          onSubmit={addPatient}
          className="grid gap-3 md:grid-cols-4 text-sm"
        >
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Age"
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            required
          />
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Gender"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            required
          />
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Contact No."
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            required
          />
          <button className="md:col-span-4 bg-sky-700 hover:bg-sky-800 text-white rounded-lg py-2">
            Add Patient
          </button>
        </form>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-2xl shadow p-5 text-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Registered Patients
        </h3>

        <input
          className="border rounded-lg px-3 py-2 mb-3 w-full md:w-1/3"
          placeholder="Search patient by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table className="w-full border-collapse">
          <thead className="bg-sky-50">
            <tr>
              <th className="text-left p-2 border-b">Name</th>
              <th className="text-left p-2 border-b">Age</th>
              <th className="text-left p-2 border-b">Gender</th>
              <th className="text-left p-2 border-b">Contact</th>
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map((p) => (
              <tr key={p._id} className="border-b hover:bg-slate-50">
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.age}</td>
                <td className="p-2">{p.gender}</td>
                <td className="p-2">{p.contact}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredPatients.length === 0 && (
          <p className="text-xs text-slate-500 mt-2">
            No patients found.
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================
   DOCTORS PAGE
============================ */
function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    specialization: "",
    contact: "",
    available_slots: "",
  });

  const loadDoctors = async () => {
    try {
      const res = await axios.get("/api/doctors");
      setDoctors(res.data);
    } catch (e) {
      alert("Error fetching doctors");
    }
  };

  const addDoctor = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        available_slots: form.available_slots
          ? form.available_slots.split(",").map((s) => s.trim())
          : [],
      };

      await axios.post("/api/doctors", payload);
      setForm({
        name: "",
        specialization: "",
        contact: "",
        available_slots: "",
      });
      loadDoctors();
    } catch (e) {
      alert("Error adding doctor");
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const filteredDoctors = doctors.filter((d) =>
    d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Add Doctor Form */}
      <div className="bg-white rounded-2xl shadow p-5">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Register New Doctor
        </h3>

        <form
          onSubmit={addDoctor}
          className="grid gap-3 md:grid-cols-4 text-sm"
        >
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Doctor Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Specialization"
            value={form.specialization}
            onChange={(e) =>
              setForm({ ...form, specialization: e.target.value })
            }
            required
          />
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Contact No."
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            required
          />
          <input
            className="border rounded-lg px-3 py-2 md:col-span-2"
            placeholder="Available Slots (comma separated)"
            value={form.available_slots}
            onChange={(e) =>
              setForm({ ...form, available_slots: e.target.value })
            }
          />
          <button className="md:col-span-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-2">
            Add Doctor
          </button>
        </form>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-2xl shadow p-5 text-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Registered Doctors
        </h3>

        <input
          className="border rounded-lg px-3 py-2 mb-3 w-full md:w-1/3"
          placeholder="Search by specialization"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table className="w-full border-collapse">
          <thead className="bg-emerald-50">
            <tr>
              <th className="text-left p-2 border-b">Name</th>
              <th className="text-left p-2 border-b">Specialization</th>
              <th className="text-left p-2 border-b">Contact</th>
              <th className="text-left p-2 border-b">Slots</th>
            </tr>
          </thead>
          <tbody>
            {filteredDoctors.map((d) => (
              <tr key={d._id} className="border-b hover:bg-slate-50">
                <td className="p-2">{d.name}</td>
                <td className="p-2">{d.specialization}</td>
                <td className="p-2">{d.contact}</td>
                <td className="p-2 text-xs">
                  {(d.available_slots || []).join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredDoctors.length === 0 && (
          <p className="text-xs text-slate-500 mt-2">
            No doctors found.
          </p>
        )}
      </div>
    </div>
  );
}


/* ============================
   APPOINTMENTS PAGE
============================ */
function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ patient_id: "", doctor_id: "", date: "", time: "" });
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const loadData = async () => {
    const [pRes, dRes, aRes] = await Promise.all([axios.get("/api/patients"), axios.get("/api/doctors"), axios.get("/api/appointments")]);
    setPatients(pRes.data);
    setDoctors(dRes.data);
    setAppointments(aRes.data);
  };

 const addAppointment = async (e) => {
  e.preventDefault();

  try {
    await axios.post("/api/appointments", form);
    alert("Appointment booked successfully");

    setForm({ patient_id: "", doctor_id: "", date: "", time: "" });
    loadData();
  } catch (e) {
    alert(e.response?.data?.error || "Error adding appointment");
  }
};


  const deleteAppointment = async (id) => {
    if (window.confirm("Delete this appointment?")) {
      await axios.delete(`/api/appointments/${id}`);
      loadData();
    }
  };

  const editAppointment = async (a) => {
    const patient = prompt("Patient ID:", a.patient_id);
    const doctor = prompt("Doctor ID:", a.doctor_id);
    const date = prompt("Date:", a.date);
    const time = prompt("Time:", a.time);
    const status = prompt("Status:", a.status);
    if (patient && doctor && date && time && status) {
      await axios.put(`/api/appointments/${a._id}`, { patient_id: patient, doctor_id: doctor, date, time, status });
      loadData();
    }
  };

  useEffect(() => { loadData(); }, []);

  return (
    <div className="space-y-6">
      <form onSubmit={addAppointment} className="grid gap-3 md:grid-cols-4">
        <select value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })}>
          <option value="">Select Patient</option>
          {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value })}>
          <option value="">Select Doctor</option>
          {doctors.map(d => <option key={d._id} value={d._id}>{d.name} ({d.specialization})</option>)}
        </select>
        <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/>
        <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}/>
        <button className="md:col-span-4 bg-indigo-600 text-white py-2 rounded">Add Appointment</button>
      </form>

      <table className="w-full border-collapse">
        <thead>
          <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {appointments.map(a => (
            <tr key={a._id}>
              <td>{patients.find(p => p._id === a.patient_id)?.name || a.patient_id}</td>
              <td>{doctors.find(d => d._id === a.doctor_id)?.name || a.doctor_id}</td>
              <td>{a.date}</td>
              <td>{a.time}</td>
              <td>{a.status}</td>
              <td>
                <button className="bg-green-500 text-white px-2 rounded mr-2" onClick={() => editAppointment(a)}>Edit</button>
                <button className="bg-red-500 text-white px-2 rounded" onClick={() => deleteAppointment(a._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================
   PREDICTION PAGE
============================ */
function PredictionPage() {
  const [form, setForm] = useState({ age: "", bp: "", chol: "", diabetic: "0" });
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await axios.post("/api/predict", form);
    setResult(res.data);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-4">
        <input placeholder="Age" type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })}/>
        <input placeholder="Blood Pressure" type="number" value={form.bp} onChange={e => setForm({ ...form, bp: e.target.value })}/>
        <input placeholder="Cholesterol" type="number" value={form.chol} onChange={e => setForm({ ...form, chol: e.target.value })}/>
        <select value={form.diabetic} onChange={e => setForm({ ...form, diabetic: e.target.value })}>
          <option value="0">Non-Diabetic</option>
          <option value="1">Diabetic</option>
        </select>
        <button className="md:col-span-4 bg-yellow-600 text-white py-2 rounded">Predict Risk</button>
      </form>
      {result && (
        <div className="bg-white p-4 rounded shadow">
          <p>Risk Level: <strong>{result.risk_level}</strong></p>
          <p>Probability: {(result.probability * 100).toFixed(2)}%</p>
        </div>
      )}
    </div>
  );
}

export default App;
