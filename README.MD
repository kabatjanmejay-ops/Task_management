# Task Management System API

A production-ready RESTful backend for task management built with Node.js, Express, and MongoDB. It implements JWT authentication with refresh tokens, role-based access control, strict data ownership, and PM2 cluster deployment.\
## Features
- **Authentication:** User registration, login, logout, and JWT access/refresh token flow using HTTP-only cookies.
- **Task Management:** Full CRUD operations with task status tracking (`pending` / `completed`).
- **Authorization & Ownership:** Standard users can only view, update, and delete their own tasks; admins can view all tasks.
- **Security:** Password hashing with bcrypt, request payload validation with Joi, login rate limiting, and JSON body size limits.
- **Production Ready:** Centralized error handling and PM2 cluster configuration.
## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `express-rate-limit`, `joi`
- **Process Manager:** PM2
## Project Structure
├── controller/
│   ├── auth.js           # Auth middleware, signup, login, logout, refresh
│   └── taskcrud.js       # Task CRUD handlers
├── model/
│   ├── user.js           # User Mongoose schema
│   └── task.js           # Task Mongoose schema
├── router/
│   └── router.js         # API route definitions
├── validation/
│   └── valid.js          # Joi validation schemas
├── ecosystem.config.js   # PM2 deployment configuration
├── app.js             # Application entry point
├── .env.example          # Environment variable template
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas)
- PM2 (optional, for production deployment): `npm install -g pm2`

### Installation

1. Clone the repository:
   git clone [https://github.com/your-username/task-management-api.git](https://github.com/your-username/task-management-api.git)
   cd task-management-api

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory based on `.env.example`:
   ```env
   PORT=3005
   DB_URL=mongodb://localhost:27017/task_manager
   JWT_ACCESS_SECRET=your_strong_access_secret
   JWT_REFRESH_SECRET=your_strong_refresh_secret
   NODE_ENV=development
   ```

4. Start the server:
   ```bash
   # Development
   npm run dev

   # Standard Node start
   node server.js
   ```

## Production Deployment (PM2)

Start the application in cluster mode using `ecosystem.config.js`:

```bash
pm2 start ecosystem.config.js --env production
```

Useful PM2 commands:

```bash
pm2 status                         # Check running processes
pm2 logs task-management-api       # Stream application logs
pm2 reload task-management-api     # Zero-downtime reload
pm2 stop task-management-api       # Stop the application
```

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user, return access token & set refresh cookie |
| `POST` | `/api/auth/refresh` | Cookie | Issue a new access token using the HTTP-only refresh cookie |
| `POST` | `/api/auth/logout` | Private | Clear refresh token in DB and remove cookie |

### Tasks

All task routes require the header: `Authorization: Bearer <access_token>`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | User / Admin | Users fetch their own tasks; Admins fetch all tasks |
| `POST` | `/api/tasks` | User | Create a new task |
| `PUT` | `/api/tasks/:id` | Owner | Update a task's title, description, or status |
| `DELETE` | `/api/tasks/:id` | Owner | Delete a task |

### Example Request (`POST /api/tasks`)
{
  "title": "Configure PM2 deployment",
  "description": "Add ecosystem.config.js and verify cluster mode",
  "status": "pending"
}