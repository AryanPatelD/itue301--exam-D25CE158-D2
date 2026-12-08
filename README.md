# SwiftParcel Courier Booking & Tracking System

## Project Overview

Build a full-stack courier booking and parcel tracking platform named **SwiftParcel** as specified in the ITUE301 Advanced Web Development Frameworks practical examination, Set A.

The application allows customers to register, log in, book parcels, calculate courier charges, and track their parcels. Delivery agents can update parcel statuses and manage hub operations. The system must also demonstrate caching, lazy loading, JWT authentication, middleware, and asynchronous event-driven processing.

## 1. Mandatory Technology Stack

### Frontend
- React.js
- Vite
- JavaScript (JSX)
- React Router DOM
- Context API
- React Hooks: useState, useEffect, useContext
- React.lazy and Suspense
- Fetch API or Axios
- CSS3

### Backend
- Node.js
- Express.js
- REST API architecture
- Mongoose
- jsonwebtoken
- bcrypt
- dotenv
- node-cache
- Node.js EventEmitter

### Database
- MongoDB
- MongoDB with Mongoose ODM

### Testing
- Postman or Thunder Client
- MongoDB Compass

## 2. Project Structure

Create the following structure:

```text
SwiftParcel/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── utils/
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── screenshots/
├── README.md
└── .gitignore
```

## 3. Database Entities

Use exactly these collection names:

### Customer
- name
- email
- password (hashed)
- phone
- role: customer | agent | admin

### Hub
- name
- city
- pincode
- isOperational (Boolean)

### Parcel
- trackingId
- customerId (reference to Customer)
- originHubId (reference to Hub)
- destinationCity
- weightKg
- serviceType: standard | express
- charge
- status: booked | in-transit | out-for-delivery | delivered | cancelled

## 4. Business Rules

Courier charge calculation:

Standard:
charge = 50 + (20 × weightKg)

Express:
charge = (50 + 20 × weightKg) × 1.5

Round the final amount to the nearest rupee.

Example: 2 kg express = ₹135.

Other rules:
- Only operational hubs can be selected.
- Parcel weight must be between 0.1 and 30 kg.
- Only booked parcels can be cancelled.
- Parcel status must move forward in this order:
  booked → in-transit → out-for-delivery → delivered.
- Customers can only view and cancel their own parcels.
- Server must calculate the final charge.
- Generate a unique tracking ID.

## 5. Task 1: React Component Architecture, Routing and State

Create:
- LoginPage
- BookParcelPage
- MyParcelsPage
- AgentPanel
- ParcelCard
- NavBar
- ProtectedRoute

Requirements:
- Configure React Router.
- `/` → LoginPage
- `/book` → protected BookParcelPage
- `/my-parcels` → protected MyParcelsPage
- `/agent` → lazy-loaded AgentPanel, agent role only.
- Use Link for navigation.
- Implement AuthContext with customer, token and role.
- Implement login() and logout().
- Use controlled inputs in BookParcelPage.
- Calculate estimated charges during render.
- ParcelCard must receive trackingId, destinationCity, weightKg, serviceType, status, charge and onCancel props.
- Display coloured status badges.
- Show EXPRESS tag for express parcels.
- Show Cancel button only for booked parcels.

## 6. Task 2: API Consumption, Lazy Loading and Performance

- Connect React to Express through VITE_API_URL.
- Fetch customer parcels from GET /api/v1/parcels/my.
- Use useEffect().
- Maintain parcels, loading and error states.
- Send JWT using Authorization: Bearer token.
- Display loading indicator and error messages.
- Handle 401 by logging out.
- Implement client-side status filtering.
- Cancel parcels using PATCH /api/v1/parcels/:id/cancel.
- Update state without fetching all parcels again.
- Book parcels using POST /api/v1/parcels.
- Display the server-generated trackingId.
- Lazy-load AgentPanel using React.lazy and Suspense.
- Redirect non-agents to /my-parcels.

Performance evidence:
- Compare npm run build output before and after lazy loading.
- Record main JavaScript bundle sizes.
- Show a separate AgentPanel chunk.
- Capture browser Network tab under Slow 3G.

### Bundle comparison

Measured with the same Task 2 frontend code and Vite build settings. The
baseline uses a static AgentPanel import; the lazy build uses `React.lazy()`.

| Build | Main JavaScript bundle | Separate AgentPanel chunk |
|---|---:|---:|
| Before lazy loading (eager import) | 253.13 kB (84.84 kB gzip) | Included in main bundle |
| After lazy loading | 253.91 kB (85.24 kB gzip) | 1.25 kB (0.50 kB gzip) |

This measurement creates a separate AgentPanel chunk, but the main bundle is
slightly larger in this small example because the split component is small and
lazy-loading adds runtime code. Bundle results should be compared from actual
build output rather than assuming lazy loading always reduces the main bundle.

### Capturing lazy-loading evidence

1. From `SwiftParcel/frontend`, run `npm run build` and capture the terminal
   output showing the separate `AgentPanel-*.js` file and its size.
2. Run `npm run dev`, open the app in a browser, and open DevTools **Network**.
   Enable **Preserve log**, **Disable cache**, and select **Slow 3G** throttling.
3. Clear the Network log, load the customer-facing page, and confirm there is
   no `AgentPanel-*.js` request. Sign in with the demo agent role and open
   `/agent`; the AgentPanel chunk should then appear in the Network requests.
   Capture the Network panel with the route and chunk request visible.

## 7. Task 3: Express REST API and Authentication

Implement these endpoints:

| Method | Endpoint |
|---|---|
| POST | /api/v1/auth/register |
| POST | /api/v1/auth/login |
| GET | /api/v1/hubs |
| PATCH | /api/v1/hubs/:id |
| POST | /api/v1/parcels |
| GET | /api/v1/parcels/my |
| PATCH | /api/v1/parcels/:id/cancel |
| PATCH | /api/v1/parcels/:id/status |

Implement middleware in separate files:
- requestLogger
- authGuard
- authorize(...roles)
- validateParcel

Also implement:
- JWT authentication with one-hour expiry.
- bcrypt password hashing.
- Structured 404 handler.
- Global error handler.
- Correct HTTP status codes.
- Never expose password hashes.
- Test APIs using Postman.

Document the Richardson Maturity Model level achieved and justify it in two lines.

### Task 3 setup and Postman tests

The API uses MongoDB at `mongodb://127.0.0.1:27017/swiftparcel` by default.
From `SwiftParcel/backend`, copy `.env.example` to `.env`, set a private
`JWT_SECRET`, and optionally set `SEED_AGENT_EMAIL` and
`SEED_AGENT_PASSWORD` for agent-only requests. Then run:

```powershell
npm run seed
npm start
```

`npm run seed` creates three sample hubs (including a non-operational hub).
When both agent seed variables are set, it also creates or refreshes that
agent account. Import
[the Task 3 Postman collection](./SwiftParcel/backend/postman/SwiftParcel-Task3.postman_collection.json)
and set its `agentEmail` and `agentPassword` variables to match the seed values.
Run its requests in order so IDs and tokens are saved automatically.

Base URL: `http://localhost:5000/api/v1`

#### Sample requests and expected responses

Register a customer (a supplied `role` is ignored):

```http
POST /auth/register
Content-Type: application/json

{
  "name": "Asha Patel",
  "email": "asha@example.com",
  "password": "ExamplePass123",
  "phone": "9876543210",
  "role": "agent"
}
```

Expected: `201 Created`, `data.customer.role` is `customer`, and no password
or password hash is returned.

Login and invalid login:

```http
POST /auth/login
Content-Type: application/json

{ "email": "asha@example.com", "password": "ExamplePass123" }
```

Expected: `200 OK` with `data.token` and public customer details. An incorrect
password returns `401 Unauthorized` with `{ "success": false, "message": "Invalid email or password." }`.

Public hubs:

```http
GET /hubs
```

Expected: `200 OK` with `data.hubs`; each hub includes its MongoDB `_id` and
`isOperational` flag.

Authentication and authorization checks:

```http
GET /parcels/my
```

Without a bearer token, expected: `401 Unauthorized`.
Using a customer token on `PATCH /hubs/:id` returns `403 Forbidden`; using an
agent token permits the update.

Book a parcel as a customer:

```http
POST /parcels
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "originHubId": "<operational-hub-id>",
  "destinationCity": "Pune",
  "weightKg": 2,
  "serviceType": "express"
}
```

Expected: `201 Created` with a server-generated `trackingId`, status `booked`,
and charge `135`.

List a customer's parcels:

```http
GET /parcels/my
Authorization: Bearer <customer-token>
```

Expected: `200 OK` with the authenticated customer's parcels, newest first.

Cancel a booked parcel as its owner:

```http
PATCH /parcels/<parcel-id>/cancel
Authorization: Bearer <owner-token>
```

Expected: `200 OK` and status `cancelled`. Another customer's token receives
`403 Forbidden`; a parcel that is no longer `booked` returns `400 Bad Request`.

Advance parcel status as an agent:

```http
PATCH /parcels/<parcel-id>/status
Authorization: Bearer <agent-token>
Content-Type: application/json

{ "status": "in-transit" }
```

Expected: `200 OK` with the updated parcel. Status updates must advance one
step at a time: `booked` → `in-transit` → `out-for-delivery` → `delivered`.
Invalid transitions return `400 Bad Request`.

#### Authentication and middleware viva notes

- **JWT:** Login signs the user ID and role into a token that expires after one
  hour. Protected clients send it as `Authorization: Bearer <token>`.
- **bcrypt:** Registration stores a salted password hash; login verifies the
  submitted password with `bcrypt.compare()`. The hash is excluded from API
  responses and normal model queries.
- **Middleware order:** The request logger is registered first, followed by
  JSON parsing, CORS, API routers, the structured 404 handler, and finally the
  global error handler.
- **requestLogger:** Registers `res.on('finish')`, so it records the final
  status and elapsed time after the response completes.
- **authGuard:** Verifies the bearer JWT and attaches only `{ id, role }` to
  `req.user`; missing, invalid, or expired tokens receive 401.
- **authorize:** Checks `req.user.role` against the route's allowed roles and
  returns 403 when a valid user lacks permission.

Richardson Maturity Model: Level 2 — the API uses resource URLs, HTTP methods,
and meaningful status codes. It does not include hypermedia controls, so it
does not claim Level 3.

## 8. Task 4: MongoDB and Mongoose

### MongoDB setup and seeding

Install/start MongoDB locally or provide a MongoDB connection string in
`SwiftParcel/backend/.env`. The example configuration is
[.env.example](./SwiftParcel/backend/.env.example). If `.env` does not exist,
copy the example once, then set a private `JWT_SECRET` and the desired
`MONGO_URI`:

```powershell
cd SwiftParcel\backend
Copy-Item .env.example .env
# Edit .env; do not overwrite an existing .env.
npm run seed
npm start
```

The seed command upserts three hubs by pincode, including Jaipur with
`isOperational: false`; it can also create an agent if both
`SEED_AGENT_EMAIL` and `SEED_AGENT_PASSWORD` are set. It is safe to rerun.
The API connects to the configured `MONGO_URI` and creates the declared
indexes before accepting requests. Startup fails with a clear error if MongoDB
cannot be reached or the URI/secret is missing.

In MongoDB Compass, connect to the same URI from `.env` (for the local example,
`mongodb://127.0.0.1:27017`), open the `swiftparcel` database, and inspect
`hubs`, `customers`, and `parcels`. After seeding, `hubs` contains three
documents and at least one has `isOperational: false`. After booking a parcel,
inspect its tracking ID, calculated charge, references, status, and timestamps
in `parcels`. The `parcels` Indexes tab shows
`customerId_1_createdAt_-1`.

### Mongoose schemas and validation

All three schemas use `{ timestamps: true }`, which adds `createdAt` and
`updatedAt`.

| Model | Important fields and rules |
| --- | --- |
| `Customer` | `name`, `email`, and `password` are required; email is trimmed, lowercased, and unique; password is hidden from normal queries with `select: false` and stored as a bcrypt hash; phone is a string; role is `customer`, `agent`, or `admin`, defaulting to `customer`. |
| `Hub` | Required name, city, and six-digit string pincode; pincode is unique; `isOperational` is Boolean and defaults to `true`. |
| `Parcel` | Unique required tracking ID; required Customer and Hub ObjectId references; required destination; weight from `0.1` to `30` kg; service type is `standard` or `express` (default `standard`); charge is at least zero; status is one of `booked`, `in-transit`, `out-for-delivery`, `delivered`, or `cancelled` (default `booked`). |

`Parcel` has the compound index `{ customerId: 1, createdAt: -1 }`. The
customer ID equality filter selects only that customer's records, while the
descending `createdAt` key returns those records newest first without a
separate in-memory sort.

### Parcel database rules

- Booking validates the parcel fields, confirms that `originHubId` is a valid
  existing operational hub, and returns `400` if the hub is missing or
  non-operational.
- The API ignores a client-supplied `charge`. Standard charge is
  `round(50 + 20 × weightKg)`; express charge is
  `round((50 + 20 × weightKg) × 1.5)`. The server saves the calculated value
  and returns `201 Created`.
- Tracking IDs use `SP` followed by the millisecond timestamp and six random
  digits. A unique MongoDB index prevents duplicate IDs.
- `PATCH /api/v1/parcels/:id/cancel` permits only the owner to cancel a
  `booked` parcel. A non-owner receives `403`; a parcel that is not booked
  receives `400`.
- `PATCH /api/v1/parcels/:id/status` uses the progression
  `booked` → `in-transit` → `out-for-delivery` → `delivered`. The requested
  status is accepted only when its index is exactly one greater than the
  current status index; skipped, backward, and arbitrary transitions receive
  `400`.
- `GET /api/v1/parcels/my` filters on the authenticated user's ID, sorts by
  `createdAt` descending, and populates `originHubId` with only the hub name
  and city.

Database errors return structured JSON without raw MongoDB details. A
Mongoose `ValidationError` returns `400` and an `errors` array; a duplicate
key error (`11000`) returns `409`; and an invalid ObjectId `CastError` returns
`400`. For example:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": ["Path `weightKg` (0.05) is less than minimum allowed value (0.1)."]
}
```

Import
[the Postman collection](./SwiftParcel/backend/postman/SwiftParcel-Task3.postman_collection.json),
set its agent variables to match the optional seed-agent credentials, and run
the requests in order. It covers the operational and non-operational hubs,
standard and express charges, generated tracking IDs, parcel listing,
authorization, owner cancellation, invalid transitions, and error responses.

### Mongoose viva notes

- A **schema** defines a document's fields, types, defaults, validation rules,
  and indexes; a **model** uses that schema to read and write a MongoDB
  collection.
- `customerId` and `originHubId` are ObjectId **references** to the Customer
  and Hub collections. MongoDB stores the IDs rather than embedding duplicate
  customer/hub documents in every parcel.
- `.populate('originHubId', 'name city')` resolves the hub reference for the
  API response and projects only its name and city.
- The **compound index** speeds up the common customer-specific query and
  newest-first ordering. `createdAt` is the second key because the query first
  matches `customerId`.
- Mongoose runs schema validators before saving. Validation failures expose a
  list of safe validation messages; duplicate-key and invalid-ID errors are
  mapped separately to `409` and `400`.

## 9. Task 5: Caching and Event-Driven Processing

### Caching
- Use node-cache.
- Cache GET /api/v1/hubs for 60 seconds.
- Cache key: hubs:all.
- Add X-Cache header with HIT or MISS.
- Invalidate cache after PATCH /api/v1/hubs/:id.

### Performance measurement
Record three MISS and three HIT response times.
Calculate averages and document the results.

### Event-driven processing
Create:
- events/parcelEvents.js
- listeners/notificationListener.js

Requirements:
- Create a custom class extending EventEmitter.
- Export one shared instance.
- Emit parcel-booked after successful parcel creation.
- Include trackingId, destinationCity and customer email.
- Simulate SMS notification with a two-second delay.
- Log [NOTIFY] start and [NOTIFY] done with timestamps.
- Catch listener errors.
- Do not delay the API's 201 response until notification completion.

### Scaling analysis
Explain what happens when three backend instances run behind a load balancer.
Discuss why node-cache and in-process EventEmitter are not shared.
Suggest Redis for distributed caching and a message broker/queue such as RabbitMQ for distributed background processing.
Relate this to stateless service design.

## 10. Environment Variables

Backend:
MONGO_URI=
JWT_SECRET=
PORT=5000

Frontend:
VITE_API_URL=http://localhost:5000

Never commit actual .env files.

## 11. README Documentation Requirements

Include:
- Project overview.
- Technology stack.
- Folder structure.
- Installation steps.
- MongoDB setup.
- Frontend and backend run commands.
- API endpoint table.
- Authentication explanation.
- Richardson Maturity Model justification.
- Bundle-size comparison table.
- Cache response-time measurement table.
- Scaling analysis.

## 12. Development Instructions

- Implement tasks independently in order.
- Follow the exact requirements of the question paper.
- Use clean, modular, beginner-friendly code.
- Keep frontend and backend separate.
- Do not hardcode parcel data.
- Do not use another database.
- Do not invent performance measurements.
- Ensure all code can be explained during viva.
- Add comments for important logic.
- Test every API and frontend integration.
- Update README.md as implementation progresses.
- Do not overwrite working functionality when implementing the next task.