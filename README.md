# Node.js Production Backend Project

## 📖 Overview

A scalable, production-ready backend built with Node.js, Express, and PostgreSQL (raw SQL queries without ORM). The project follows strict clean architecture principles, utilizing modular folder structures for better separation of concerns, Zod for schema validation, standardized error handling, and robust authentication flow.

## ✨ Features

- **User Authentication**: Secure JWT-based login, registration, and profile management.
- **Organization Management**: Create organizations, manage memberships, and assign roles.
- **Project Tracking**: Manage multiple projects within an organization.
- **Task Management**: Create tasks, assign priorities (`LOW`, `MEDIUM`, `HIGH`), and track statuses (`TODO`, `IN_PROGRESS`, `DONE`).
- **Data Validation**: Comprehensive request payload validation using `Zod`.
- **Clean Architecture**: Decoupled modules scaling gracefully with growing complexity.
- **Security & Logging**: Utilizing `cors`, `morgan`, and winston/custom logger for detailed activity tracking.

## 🏗️ Architecture

The application adopts a feature-based Module Architecture. Inside `src/modules`, every feature is decoupled housing its own:
- `*.routes.js` (Endpoint definitions)
- `*.schema.js` (Zod validation schemas)
- `*.controller.js` (Handling HTTP req/res)
- `*.queries.js` or `*.service.js` (Business logic and raw SQL DB operations)

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (Raw Queries)
- **Validation**: Zod
- **Security/Auth**: jsonwebtoken (JWT), bcryptjs
- **Utilities**: cors, morgan, dotenv

## 📁 Project Structure

```
├── package.json
├── .env                  # Environment Variables
├── src/
│   ├── config/           # App and external service configurations
│   ├── db/               # Database connection and init scripts
│   ├── lib/              # Custom utilities, logger
│   ├── middlewares/      # Auth, Error handling, Request validation
│   ├── modules/          # Feature domains
│   │   ├── organizations/
│   │   ├── projects/
│   │   ├── tasks/
│   │   └── users/
│   └── server.js         # Express App Entry Point
```

---

## 🚀 Installation & Setup

### Backend Setup

1. Clone the repository and navigate to the backend folder.
2. Install the necessary dependencies:
```bash
npm install
```
3. Initialize the database schema (ensure your PostgreSQL service is running).
```bash
node src/db/init.js
```

## 🔐 Environment Variables

Create a `.env` file at the root of the project with the following keys:

```env
PORT=3000
DATABASE_URL=postgres://<username>:<password>@localhost:5432/<dbname>
JWT_SECRET=your_super_secret_jwt_key
```

## ▶️ Running the Project

Start the development server:
```bash
npm run dev
```
Or run the production server:
```bash
npm start
```

---

## 📡 API Endpoints (Testing Guide & Dummy Data)

Follow this step-by-step sequential guide to test the APIs. We assume the server is running on `http://localhost:3000`. Keep track of the `id` fields in responses to use them in subsequent requests.

### 1. User Registration 
Create a new user.
- **Endpoint**: `POST /api/users/register`
- **Body**:
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "password123"
}
```

### 2. User Login
Authenticate to receive your JWT token. You will need to attach this token to all protected routes in the `Authorization` header as `Bearer <token>`.
- **Endpoint**: `POST /api/users/login`
- **Body**:
```json
{
  "email": "jane.doe@example.com",
  "password": "password123"
}
```

### 3. Get / Update Profile (Protected)
Fetch your user profile details.
- **Endpoint**: `GET /api/users/profile`
- **Headers**: `Authorization: Bearer <token>`

To update the profile:
- **Endpoint**: `PATCH /api/users/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "name": "Jane Smith",
  "bio": "Full Stack Developer"
}
```

### 4. Create an Organization (Protected)
- **Endpoint**: `POST /api/organizations`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "name": "Acme Innovations"
}
```
*(Save the returned Organization `id` from the response)*

### 5. Add a Member to Organization (Protected)
Assuming you have a second user registered, you can add them to your organization.
- **Endpoint**: `POST /api/organizations/:organization_id/members`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "email": "john.doe@example.com",
  "role": "member"
}
```

### 6. Create a Project (Protected)
Use the Organization ID obtained in Step 4.
- **Endpoint**: `POST /api/projects`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "organization_id": "<organization_id_here>",
  "name": "Frontend Dashboard Refactor"
}
```
*(Save the returned Project `id` from the response)*

### 7. Get Projects Configuration (Protected)
Retrieve projects with pagination capabilities.
- **Endpoint**: `GET /api/projects?page=1&limit=10`
- **Headers**: `Authorization: Bearer <token>`

### 8. Create a Task (Protected)
Use the Project ID obtained in Step 6.
- **Endpoint**: `POST /api/tasks`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "project_id": "<project_id_here>",
  "title": "Set up React Router",
  "status": "TODO",
  "priority": "HIGH"
}
```

### 9. Get Tasks & Filter (Protected)
You can filter tasks by status, priority, or search strings.
- **Endpoint**: `GET /api/tasks?status=TODO&priority=HIGH&page=1&limit=10`
- **Headers**: `Authorization: Bearer <token>`

### 10. Update a Task Status (Protected)
- **Endpoint**: `PATCH /api/tasks/:task_id`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "status": "IN_PROGRESS"
}
```

### 11. View Task Stats (Protected)
Retrieve aggregation statistics for tasks (optionally by project if supported).
- **Endpoint**: `GET /api/tasks/stats`
- **Headers**: `Authorization: Bearer <token>`
