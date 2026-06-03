# College Event Registration Portal

A full-stack web application for managing college events and student registrations.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (no frameworks)
- **Backend:** Node.js with Express.js
- **Database:** MongoDB with Mongoose ODM
- **Auth:** JWT (JSON Web Tokens)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher) with npm
- [MongoDB](https://www.mongodb.com/try/download/community) (v6 or higher) with compass
- [Git](https://git-scm.com/)

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Satwik-22/inspirante-satwik.git
cd inspirante-satwik
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and update if needed (defaults work for local MongoDB):
```
MONGO_URI=mongodb://localhost:27017/college_events
JWT_SECRET=mysecretkey123
PORT=3000
```

### 4. Ensure MongoDB is running

**On macOS/Linux:**
```bash
mongod
```

**On Windows:** MongoDB runs as a service automatically after installation.
Check it at: `Services → MongoDB Server`

### 5. Seed the database

```bash
npm run seed
```

This creates all users (1 admin + 11 students) and 5 sample events.

### 6. Start the backend server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

### 7. Open the frontend

Open `frontend/index.html` in your browser, or use VS Code's Live Server extension.

---

## Default Credentials

| Role    | Username       | Password         |
|---------|----------------|------------------|
| Admin   | `admin`        | `inspirante2026` |
| Student | `asha.rao`     | `student123`     |
| Student | `ravi.shetty`  | `student123`     |
| *(9 more students — see seed.js)*           |

---

## API Endpoints

All routes prefixed with `/api/`

| Method | Endpoint                        | Auth     | Description                        |
|--------|---------------------------------|----------|------------------------------------|
| POST   | `/api/auth/login`               | None     | Login and receive JWT token        |
| GET    | `/api/events`                   | Required | Get all events (sorted by date)    |
| POST   | `/api/events`                   | Admin    | Create new event                   |
| GET    | `/api/events/:id/registrations` | Admin    | Get registrations for an event     |
| POST   | `/api/register`                 | Student  | Register for an event              |
| GET    | `/api/register/my`              | Student  | Get my registrations               |
| GET    | `/api/health`                   | None     | Health check                       |

---

## Project Structure
```
inspirante-satwik/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT auth middleware
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Event.js            # Event schema
│   │   └── Registration.js     # Registration schema
│   ├── routes/
│   │   ├── auth.js             # Login route
│   │   ├── events.js           # Event CRUD routes
│   │   └── registrations.js    # Registration routes
│   ├── seed.js                 # Database seeder
│   └── server.js               # Express app entry point
├── frontend/
│   ├── index.html              # Single-page HTML structure
│   ├── style.css               # All styles (no framework)
│   └── app.js                  # All JavaScript logic
├── .env                        # Environment variables (not committed)
├── .env.example                # Environment variable template
├── .gitignore                  # Files or folders not tracked by git
├── package.json
├── README.md
└── DECISIONS.md
```
---

## Known Issues / Incomplete Parts

- No pagination on event lists (not required by spec)
- No ability to delete events (not required by spec)
- Frontend served as a static file