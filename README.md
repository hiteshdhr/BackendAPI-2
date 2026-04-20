# Task Management API

A robust backend project built to demonstrate backend API concepts including multi-database integration (PostgreSQL + MongoDB), JWT authentication, simple in-memory task scheduling, and exponential backoff retry logic for webhooks.

## Tech Stack
- **Node.js + Express** (Backend framework)
- **PostgreSQL** (User data & authentication)
- **MongoDB** (Tasks & Categories)

---

## Setup & Running the Project

### 1. Database Setup
1. Setup a local PostgreSQL instance on port `5432`. Create a database named `taskmanagement`.
2. Setup a local MongoDB instance on port `27017` (e.g. via MongoDB Compass).
3. The server will automatically create the `users` table inside PostgreSQL on startup!

### 2. Environment Variables
Rename `.env.example` to `.env` and configure your credentials:
```env
PORT=5000
JWT_SECRET=mysupersecretkey123
POSTGRES_URI=postgresql://postgres:yourpassword@localhost:5432/taskmanagement
MONGO_URI=mongodb://localhost:27017/taskmanagement
WEBHOOK_URL=https://webhook.site/dummy-url-for-testing
```

### 3. Installation & Run
```bash
npm install
npm run dev
```
The server will start on `http://localhost:5000`.

---

## Feature Explanations & Design Choices

### 1. Category Design Choice
I decided to let users create their own dynamic categories rather than hard-coding them (like Work, Personal). I created a `Category` MongoDB collection. Each task's `category` field stores an `ObjectId` reference to a category created by the user. This provides extreme flexibility, just like modern Todo apps.

### 2. Reminder System (In-Memory Scheduler)
When a task is created or updated with a `dueDate`, I calculate the time remaining until **1 hour before** it is due. 
- If valid, I schedule an in-memory `setTimeout` timer. 
- A dictionary (`activeTimers`) maps the `taskId` to its timeout.
- This allows me to easily `clearTimeout` if a task is deleted or updated to "Completed".
- When the timer executes, it sends a payload to the webhook and logs a console reminder.
*Note: I used this approach instead of full message queues (like RabbitMQ) to keep this application simple and understandable.*

### 3. External Webhook with Retry Logic
When a task is marked as `completed`, the system uses `axios` to fire a POST request to your `WEBHOOK_URL`.
- Network requests sometimes fail, so I added **exponential backoff**.
- It retries exactly 3 times, with increasing delays (1s -> 2s -> 4s) before completely giving up.

---

## Important API Endpoints

Make sure to include your JWT Token as `Authorization: Bearer <TOKEN>` in the headers for protected routes!

### Auth
- **POST** `/api/auth/register` (email, password) - Creates user in PostgreSQL.
- **POST** `/api/auth/login` (email, password) - Returns JWT token.

### Categories (Protected)
- **POST** `/api/categories` - Create custom category
  ```json
  { "name": "Urgent" }
  ```
- **GET** `/api/categories` - Fetch all user categories.

### Tasks (Protected)
- **POST** `/api/tasks` - Create a task
  ```json
  {
    "title": "Fix bug in production",
    "description": "API is returning 500 error",
    "dueDate": "2025-10-15T12:00:00Z",
    "category": "651abc...",
    "tags": ["prod", "bug"]
  }
  ```
- **GET** `/api/tasks` - Fetch all tasks. Supports filtering!
  - `GET /api/tasks?category=651abc...`
  - `GET /api/tasks?tags=bug,prod`
- **PUT** `/api/tasks/:id` - Update task status/dueDate/etc.
- **DELETE** `/api/tasks/:id` - Delete task.



https://github.com/user-attachments/assets/451ff03a-f1af-4343-8578-d6c7d987dadb


