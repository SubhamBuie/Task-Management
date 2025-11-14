# Task Management API

A RESTful API for managing tasks and teams built with NestJS, TypeORM, and MongoDB.

## Features

- Task management with assignee tracking
- Team creation with multiple members
- JWT-based authentication
- Task assignment to team members
- View tasks grouped by assignee

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or remote)
- npm or yarn

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/task-management
JWT_SECRET=your-secret-key
JWT_EXPIRATION=1h
AUTH_USERNAME=admin
AUTH_PASSWORD=password123
PORT=3000
CORS_ORIGIN=*
NODE_ENV=development
```

## Running the Application

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/api/v1`

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login and get JWT token

### Tasks
- `POST /api/v1/tasks` - Create a new task
- `GET /api/v1/tasks/with-assignee` - Get all tasks grouped by assignee
- `PATCH /api/v1/tasks/:id` - Update task properties
- `PATCH /api/v1/tasks/:id/assign` - Assign task to team member
- `PATCH /api/v1/tasks/:id/status` - Update task status

### Teams
- `POST /api/v1/teams` - Create a team with members

## Usage Example

1. Login to get JWT token
2. Create a team with members
3. Create tasks and assign them to team members
4. View tasks grouped by assignee

## Technologies

- NestJS
- TypeORM
- MongoDB
- JWT Authentication
- TypeScript

