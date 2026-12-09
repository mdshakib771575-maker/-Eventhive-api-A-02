# EventHive API

EventHive is an Event Management and Booking REST API built with Node.js, TypeScript, Express.js, and PostgreSQL.

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- JWT (JSON Web Token)
- bcrypt
- pg (PostgreSQL Connection Pool)

## Features

### Authentication
- User Registration
- User Login
- Password Hashing with bcrypt
- JWT Authentication

### Role-Based Authorization
- Two user roles: Organizer and Attendee
- Only organizers can manage their own events.
- Protected routes based on user roles.

### Event Management
- Create Events
- Get All Events
- Search Events by Title and Description
- Get Single Event Details
- Update Own Events
- Delete Own Events
- Prevent deletion of events with confirmed bookings.

### Booking Management
- Create Bookings
- View Personal Booking History
- Cancel Own Bookings
- Automatic Available Seat Updates
- Prevent Overbooking
- Prevent Organizers from Booking Their Own Events

## API Endpoints

Base URL: `/api/v1`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Login user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create a new event |
| GET | `/events` | Get all events |
| GET | `/events/:id` | Get event details |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Create a booking |
| GET | `/bookings` | Get user bookings |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |

## Installation and Setup

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Navigate to the project directory**

```bash
cd YOUR_PROJECT_FOLDER
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the root directory:

```env
PORT=5000
DATABASE_URL=database_url
JWT_SECRET=jwt_secret
```

**5. Run the development server**

```bash
npm run dev
```

## Authentication

Protected routes require a JWT token in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database

The project uses PostgreSQL with three main tables:

- `users`
- `events`
- `bookings`

Parameterized SQL queries are used for database operations, and transactions help maintain data consistency during booking and cancellation.

## Author

**Monsur Ali Shakib**

GitHub: [mdshakib771575-maker](https://github.com/mdshakib771575-maker)

Portfolio: [My Portfolio](https://shakib-protfolio-ashy.vercel.app)