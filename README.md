<div align="center">
  <h1>🏥 Hospital Management System</h1>
  <p>A modern, full-stack application for managing hospital operations, staff, and patient records with a premium user interface and real-time capabilities.</p>
</div>

---

## 🌟 Features

* **Premium UI/UX:** A stunning, modern, and highly responsive interface designed with premium aesthetics. Features smooth animations, glassmorphism elements, and gorgeous layout structures.
* **🌓 Seamless Dark/Light Mode:** First-class support for dynamically toggling between a crisp light theme and a sleek dark theme, utilizing CSS variables.
* **🔐 Role-Based Access Control (RBAC):** Secure JWT authentication with distinct roles for **Admins**, **Doctors**, **Employees**, and **Patients**.
* **⚡ Real-time Updates:** Powered by WebSockets (`Socket.io`) to push live updates across connected clients (e.g., real-time bed availability).
* **🗄️ Zero-Config Database:** The backend features a self-managed, persistent local MongoDB Replica Set. **No MongoDB installation required!** The database spins up automatically and gracefully persists data locally.
* **👨‍⚕️ Intelligent Seeding:** Automatically provisions default Administrator and Doctor accounts so you can log in immediately upon the first boot.
* **🗺️ Interactive Maps & Analytics:** Integration with `Leaflet` for interactive maps and responsive grid-based analytics dashboards.

## 💻 Tech Stack

### Frontend
* **React.js (Vite)** - Fast, modern UI library
* **React Router** - Client-side routing
* **Lucide React** - Beautiful, consistent iconography
* **Raw CSS3** - Custom, lightweight, highly optimized styling with dynamic variables
* **Leaflet** - Interactive mapping

### Backend
* **Node.js & Express** - Scalable backend framework
* **MongoDB (mongodb-memory-server)** - Persistent local WiredTiger database (No external DB required!)
* **Mongoose** - Object Data Modeling (ODM)
* **Socket.io** - Real-time bidirectional event-based communication
* **Bcrypt & JWT** - Secure password hashing and token-based authentication

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone & Install

Navigate to the project root and install the dependencies for both the frontend and backend.

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Run the Application

The project uses `nodemon` and `vite` for hot-reloading development servers.

**Start the Backend:**
```bash
cd backend
npm run dev
# Server will start on http://localhost:5000
```

**Start the Frontend:**
```bash
cd frontend
npm run dev
# App will launch on http://localhost:5173
```

## 🔑 Default Accounts

The backend includes an intelligent auto-seeder. Upon starting the backend for the very first time, it will automatically generate the following accounts for immediate testing:

**System Administrator:**
* **Email:** `admin@hospital.com`
* **Password:** `admin123`

**Doctor:**
* **Email:** `doctor@hospital.com`
* **Password:** `doctor123`

*(Note: Additional accounts can be created directly from the Register page).*

## 📁 Project Structure

```text
Hospital-Management-Project/
├── backend/
│   ├── local-database/      # Auto-generated persistent MongoDB data
│   ├── models/              # Mongoose database schemas
│   ├── routes/              # Express API endpoints (auth, users, beds, etc.)
│   └── server.js            # Entry point & WebSocket configuration
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable UI components (Sidebar, Topbar, Layout)
    │   ├── pages/           # Main views (Dashboard, Login, Register)
    │   ├── index.css        # Premium theme engine (Light/Dark mode variables)
    │   └── App.jsx          # React Router configuration
    └── package.json         # Frontend dependencies
```

## 🛠️ Architecture Notes

* **CSS Architecture:** The project intentionally avoids utility-first frameworks (like Tailwind) in favor of a centralized, highly-curated CSS variable system (`index.css`). This allows for instantaneous, robust Light/Dark mode switching without bloating the JSX payload.
* **Database Persistence:** The `server.js` file implements a custom lock-file clearing algorithm to ensure the in-memory MongoDB replica set survives process crashes, giving you the convenience of a local DB without the setup overhead of installing MongoDB natively on Windows/Mac.

---
<div align="center">
  <p>Built with ❤️ for modern healthcare management.</p>
</div>
