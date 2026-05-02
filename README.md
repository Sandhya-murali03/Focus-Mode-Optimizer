# 🎯 Smart Focus Mode Optimizer & Academic Productivity Platform

A complete full-stack MERN application helping students maximize focus, prepare for exams and placements.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1️⃣ Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

Backend runs on: `http://localhost:5000`

---

### 2️⃣ Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 🔧 Environment Variables (backend/.env)

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/focus-optimizer
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get profile (auth) |
| POST | /api/focus/start | Start focus session |
| POST | /api/focus/end | End focus session |
| POST | /api/focus/distraction | Log distraction |
| GET | /api/focus/history | Session history |
| GET | /api/focus/active | Active session |
| POST | /api/exam | Add exam |
| GET | /api/exam | Get exams |
| PUT | /api/exam/:id | Update exam |
| DELETE | /api/exam/:id | Delete exam |
| PATCH | /api/exam/:id/plan | Update study plan item |
| POST | /api/placement | Create placement plan |
| GET | /api/placement | Get placement plan |
| POST | /api/scheduler | Create schedule |
| GET | /api/scheduler | Get schedules |
| PUT | /api/scheduler/:id | Update schedule |
| DELETE | /api/scheduler/:id | Delete schedule |
| PATCH | /api/scheduler/:id/toggle | Toggle complete |
| GET | /api/analytics | Get analytics |

---

## 📱 Features

### 🎯 Focus Mode (Core Feature)
- **Tab Switching Detection** using `visibilitychange` + `window.blur`
- **Real-time warning banner** when tab is switched
- **Focus Score calculation**: `100 - (tabSwitches × 5) - (distractions × 3)`
- **Notification blocking** during active sessions
- **Live timer** with circular progress visualization
- Session notes and history

### 📚 Exam Mode
- Add exams with date, time, venue, difficulty
- **Auto-generated smart study plan** based on days remaining
- Countdown timers with color-coded urgency
- Interactive study plan checklist
- Preparation progress tracking

### 💼 Placement Mode
- Skill level sliders (Aptitude, Coding, Interview, GD)
- **12-week AI-generated preparation plan**
- Tailored resources based on skill level
- Placement readiness score
- Target companies & skills tracking

### 📅 Smart Scheduler
- Create/Edit/Delete study schedules
- Priority levels (Urgent/High/Medium/Low)
- Session types (Study/Exam/Placement/Break/Revision)
- Tags and descriptions
- Complete/Incomplete toggle
- Grouped by date view

### 📊 Analytics Dashboard
- Study hours trend chart (7/14/30 day)
- Focus score trend line chart
- Distractions bar chart
- Subject breakdown pie chart
- Recent sessions table
- Study streak tracker

### 🔐 Authentication
- JWT-based authentication
- Secure password hashing (bcrypt)
- Protected routes
- Auto-logout on token expiry

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Tailwind CSS, Framer Motion |
| Charts | Recharts |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Notifications | React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |

---

## 📂 Project Structure

```
focus-optimizer/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── focusController.js
│   │   ├── examController.js
│   │   ├── placementController.js
│   │   ├── schedulerController.js
│   │   └── analyticsController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── FocusSession.js
│   │   ├── Exam.js
│   │   ├── Placement.js
│   │   └── Schedule.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── focus.js
│   │   ├── exam.js
│   │   ├── placement.js
│   │   ├── scheduler.js
│   │   └── analytics.js
│   ├── middleware/
│   │   └── auth.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── FocusContext.js
    │   ├── pages/
    │   │   ├── LandingPage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── Dashboard.js
    │   │   ├── FocusMode.js
    │   │   ├── ExamMode.js
    │   │   ├── PlacementMode.js
    │   │   ├── Scheduler.js
    │   │   └── Analytics.js
    │   ├── components/
    │   │   └── Layout.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    └── package.json
```

---

## 🎨 Color Theme
- Primary: `#6366f1` (Indigo)
- Secondary: `#8b5cf6` (Purple)
- Accent: `#3b82f6` (Blue)
- Success: `#10b981` (Emerald)
- Background: `#0f0f1a` (Dark)

---

## 🔄 User Flow
1. Land on homepage → Register/Login
2. Dashboard shows focus score, streak, upcoming exams & schedules
3. **Focus Mode** → Select subject & duration → Tab switching detection activates
4. **Exam Mode** → Add exams → Get auto-generated study plan with countdown
5. **Placement Mode** → Set skill levels → Get 12-week plan
6. **Scheduler** → Create daily/weekly schedule
7. **Analytics** → View study trends, focus scores, subject breakdown

---

## 📄 License
MIT License — Free to use and modify
