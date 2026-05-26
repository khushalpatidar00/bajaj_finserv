# DeskFlow — Support Ticket Triage Board

DeskFlow is a real-time, interactive MERN stack Kanban application built to manage customer support tickets, track SLA (Service Level Agreement) compliance dynamically, and enforce strict status transition guidelines.

---

## 🚀 Live Links

- **Deployed Frontend URL:** `https://deskflow-frontend.vercel.app` (Substitute with actual)
- **Deployed Backend URL:** `https://deskflow-backend-56be.onrender.com`
- **GitHub Repository:** `https://github.com/khushalpatidar00/bajaj_finserv`

---

## 🛠️ Technology Stack
- **Database:** MongoDB Atlas (Free Tier)
- **Backend:** Node.js, Express, Mongoose
- **Frontend:** React, Vite, Tailwind CSS
- **Interactions:** `@hello-pangea/dnd` (Kanban drag and drop context), `lucide-react` (icons)

---

## 📋 PDF Requirement Verification Checklist

- [x] **Database Schema Validation:** Ensures all required fields (`subject`, `description`, `customerEmail`, `priority`, `status`, `createdAt`, `resolvedAt`) are validated and stored correctly.
- [x] **Rigid Transition Rules:** Allowed path `open` ➔ `in_progress` ➔ `resolved` ➔ `closed`. Skipping forward is blocked; moving backward is allowed by only one step.
- [x] **Automatic resolvedAt Management:** Setting to `resolved` injects current timestamp; regression from `resolved` wipes the value.
- [x] **Dynamic SLA Logic:** Calculations based on Priority Level:
  - **Urgent:** 1 Hour (60 minutes)
  - **High:** 4 Hours (240 minutes)
  - **Medium:** 24 Hours (1440 minutes)
  - **Low:** 72 Hours (4320 minutes)
- [x] **Server-side Derived Fields:** Dynamic computations of `ageMinutes` and `slaBreached` performed at read-time.
- [x] **Status & SLA Stats Strip:** Renders active counters, total ticket distribution, and breached active ticket counts.
- [x] **Combinable Filters:** Implements simultaneous dropdown selectors for Priorities and SLA status.
- [x] **Action Control Restrictions:** Only allowed transitions are displayed or clickable in the UI.
- [x] **Interactive Drag & Drop:** Integrates robust drag and drop. Invalid drops trigger visual feedback and revert.

---

## 💻 Local Setup & Installation

### 1. Prerequisite
Ensure you have **Node.js** and **MongoDB** installed on your system.

### 2. Configure Environment variables

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/deskflow?retryWrites=true&w=majority
NODE_ENV=development
```

### 3. Run Backend Server
```bash
cd backend
npm install
npm run dev
```
*Backend executes locally on `http://localhost:5000`*

### 4. Run Frontend App
```bash
cd frontend
npm install
npm run dev
```
*Frontend executes locally on `http://localhost:5173`*

---

## 📦 Deployment Instructions

### Backend (Render / Railway)
1. Set up a Web Service on Render / Railway pointing to the `backend/` subdirectory.
2. Configure Environment Variables: `MONGO_URI` and `PORT`.
3. Set Start Command: `npm start`.

### Frontend (Vercel)
1. Link your GitHub repository to Vercel.
2. Select the `frontend/` directory as root directory.
3. Configure Framework Preset to **Vite**.
4. Set Build Command: `npm run build` and Output Directory: `dist`.
5. Set `VITE_API_URL` environment variable to your deployed Backend URL.
