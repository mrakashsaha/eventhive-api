#  EventHive – Event & Ticket Booking API

## 📖 Project Overview

EventHive is a backend platform where **organizers** create events and **attendees** book tickets. It tracks seat inventory (booking reduces `available_seats`, cancelling restores them), calculates prices on the server, and uses JWT authentication with role-based access (`attendee`, `organizer`).

**Tech stack:** Node.js, TypeScript, Express, PostgreSQL (NeonDB, `pg` Pool, raw SQL), bcrypt, jsonwebtoken. Deployed on Vercel.

## 🔗 Links

- **Live Deployment:** https://eventhive-api.vercel.app
- **GitHub Repo:** https://github.com/mrakashsaha/eventhive-api
- **Interview Video:** https://drive.google.com/file/d/14PrL9a26ghvuXqtUBxTqOoOnFT2Hjx9Q/view

## 📂 Folder Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── .env
└── src/
    ├── config/
    ├── db/            # dbConfig.ts, initDB.ts
    ├── middlewire/    # auth, error handling
    ├── modules/
    │   ├── auth/      # controller, route, service
    │   ├── booking/
    │   └── event/
    ├── type/
    ├── utils/         # appError, passwordHelper, ...
    ├── app.ts
    └── server.ts
```

## ⚙️ Setup Instructions

```bash
git clone https://github.com/mrakashsaha/eventhive-api.git
cd eventhive-api
npm install
touch .env      # then fill in your values
npm run dev               # development
npm run build && npm start   # production
```

## 🔑 Environment Variables (`.env.example`)

```env
NODE_ENV=development
PORT=5000
DB_URL=postgresql://user:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

## 🌐 API Documentation

Base URL: `https://eventhive-api.vercel.app/api/v1`
Protected endpoints need the header `Authorization: <JWT_TOKEN>`.

**Success format:** `{ "success": true, "message": "...", "data": {...} }`
**Error format:** `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

| # | Method | Endpoint | Access |
| :-: | :--- | :--- | :--- |
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Authenticated |
| 9 | GET | `/bookings` | Authenticated |
| 10 | PATCH | `/bookings/:id/cancel` | Authenticated (owner) |

### 1. Signup — `POST /auth/signup`
```json
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }
```
`role` is optional (default `attendee`). **201** → `{ id, name, email, role, created_at, updated_at }`
Errors: `400` validation · `409` email exists

### 2. Login — `POST /auth/login`
```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```
**200** → `{ "token": "...", "user": { id, name, email, role } }`
Errors: `400` validation · `401` invalid email or password

### 3. Create Event — `POST /events`
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```
**201** → `{ id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at }`
`organizer_id` comes from the token; `available_seats = total_seats`.
Errors: `400` · `401` · `403` not an organizer

### 4. Get All Events — `GET /events`
Returns all events, newest first. **200** → array of event objects (`[]` if none).

### 5. Get Event — `GET /events/:id`
**200** → event object plus `"organizer": { id, name, email }`
Errors: `400` invalid id · `404`

### 6. Update Event — `PATCH /events/:id`
Send at least one of `title, description, category, date, location, total_seats, price`.
```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```
If `total_seats` changes: `available_seats = new_total_seats - confirmed tickets sold` (negative → `400`).
**200** → updated event object.
Errors: `400` validation / empty body / seats below sold · `401` · `403` not owner · `404`

### 7. Delete Event — `DELETE /events/:id`
**200** → `"data": null`
Errors: `400` event has confirmed bookings · `401` · `403` not owner · `404`

### 8. Book Tickets — `POST /bookings`
```json
{ "event_id": 1, "tickets_booked": 2 }
```
Rules: event must exist, organizer can't book own event, event date not passed, enough seats. `total_price = price × tickets_booked`.
**201** → `{ id, event_id, attendee_id, tickets_booked, total_price, status: "confirmed", created_at, updated_at }`
Errors: `400` validation / insufficient seats / event passed · `401` · `403` own event · `404` event not found

### 9. Get My Bookings — `GET /bookings`
Returns only the logged-in user's bookings, newest first.
**200** → `[{ id, event: { id, title, date, location }, tickets_booked, total_price, status, created_at }]` (`[]` if none)
Errors: `401`

### 10. Cancel Booking — `PATCH /bookings/:id/cancel`
Rules: booking must exist and belong to you; not already cancelled; event date not passed. Seats are returned to the event.
**200** → `{ id, event_id, attendee_id, tickets_booked, total_price, status: "cancelled", created_at, updated_at }`
Errors: `400` invalid id / event passed · `401` · `403` not owner · `404` · `409` already cancelled