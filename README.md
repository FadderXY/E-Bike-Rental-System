# Smart Bike Rental App

**Software Engineering – GIU Cairo**
**Milestones 2, 3 and 4**

## Team

| Name | ID | Role |
|---|---:|---|
| Youssef Guirguis Shenouda | 19011526 | Team leader (solo project) |

---

# Milestone 2 – Database Design

## ERD

Editable diagram: [erd.drawio](docs/erd.drawio)

![ERD](docs/erd.png)

## Traceability: Entities to User Stories

| Entity | Justified by user stories |
|---|---|
| users | US-001, US-002, US-003, US-004, US-014 |
| pricing_plans | US-008, US-010, US-012, US-013, US-014, US-019 |
| zones | US-007, US-008 |
| stations | US-006, US-007, US-016, US-023 |
| bikes | US-011, US-016, US-017, US-018, US-022, US-025 |
| cards | US-009, US-010 |
| rentals | US-011, US-012, US-013, US-019, US-023 |
| payments | US-009, US-010, US-012, US-015 |
| zone_violations | US-008 |
| reports | US-020, US-021 |

Stories with no table of their own:

- US-005 (live location) and US-024 (camera access) are device permissions.
- US-015 (outstanding payment) is derived by comparing `rentals.total_cost` with successful `payments`.
- US-014 (wallet minutes) is calculated from `users.wallet_balance` and `pricing_plans`.

The backlog has no Admin-only stories, so the Admin role is the `admin` value of `users.role`, and admins handle problem reports through `reports.handled_by`.

## Database

- DBMS: PostgreSQL 18
- Database name: `smart_bike_rental`
- SQL scripts are located in the `schema/` folder.

Run the scripts in numeric order:

1. `01_create_tables.sql` – creates the 10 tables.
2. `02_constraints_indexes.sql` – minimum-age trigger, one-active-rental rules, and indexes.
3. `03_seed_data.sql` – inserts sample data.
4. `04_test_constraints.sql` – optional constraint tests; statements are expected to fail.
5. `05_milestone3_changes.sql` – applies the additional schema changes required by the backend.

---

# Milestone 3 – Backend Implementation

## Backend Overview

The backend is implemented using Node.js, Express.js, and PostgreSQL. It follows a layered architecture separating routes, controllers, services, and middleware.

### Technologies

- Node.js
- Express.js
- PostgreSQL
- JWT authentication
- bcrypt password hashing
- Postman API testing

### Project Structure

```text
src/
├── config/
├── controllers/
├── middleware/
├── routes/
├── services/
├── utils/
├── app.js
└── server.js
```

## Backend Environment Configuration

Create a `.env` file in the project root using `.env.example` as a template.

Configure:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/smart_bike_rental
JWT_SECRET=your_jwt_secret
DEVICE_KEY=your_device_key
```

Replace the example database credentials and secrets with your local configuration. Do not commit `.env` to Git.

## Running the Backend

From the project root, install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

For production:

```bash
npm start
```

The backend runs on port `3000` by default.

## API Endpoint Groups

| Endpoint | Description |
|---|---|
| `/api/auth` | Registration and login |
| `/api/users` | User management |
| `/api/stations` | Station management |
| `/api/bikes` | Bike management, unlocking, and location |
| `/api/rentals` | Rental operations |
| `/api/reports` | Problem reports |
| `/api/admin` | Administrative operations |

## Postman Collection

The Postman collection is located in:

`postman/collections/Smart Bike Rental System - Milestone 3 API/`

It contains requests organized by authentication, users, stations, bikes, smart locks, live location, rentals, reports, and administration.

---

# Milestone 4 – Frontend and Progressive Web App

## Frontend Overview

The frontend is implemented using React and Vite. It communicates with the Express backend through HTTP API requests using Axios.

The application provides separate interfaces for riders and administrators.

### Technologies

- React
- Vite
- React Router
- Axios
- JWT authentication
- HTML5 QR Code scanner
- Leaflet and React Leaflet
- Vite PWA plugin
- Service workers

## Frontend Features

### Authentication

- User registration and login.
- JWT-based authentication.
- Automatic attachment of the JWT token to protected API requests.
- Role-based access to rider and administrator pages.
- Logout functionality.

### Rider Features

- View available bikes and stations.
- View bike and station information.
- Scan a bike QR code to unlock it.
- Enter a QR code manually when needed.
- Start and manage a rental.
- View active ride information and bike location.
- View rental history.
- Manage profile information.
- Submit problem reports.

### Administrator Features

- View administrative statistics.
- Manage bikes.
- Manage stations.
- Review and handle problem reports.

### Progressive Web App

The frontend includes PWA functionality:

- Web app manifest.
- Service worker generated during production builds.
- Install prompt support.
- Network connection status indicator.
- Static application assets included in the service worker precache.

The PWA can be installed through a compatible browser when the application is served under the required secure context.

## Frontend Environment Configuration

The frontend has its own environment configuration file.

Create `frontend/.env` using `frontend/.env.example` as a template:

```env
VITE_API_URL=http://localhost:3000/api
```

This variable specifies the backend API base URL.

Do not commit environment files containing private configuration.

## Running the Frontend

Open a separate terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite normally serves the frontend at:

`http://localhost:5173`

The backend must also be running for API-dependent functionality.

## Frontend Quality Checks

Run ESLint:

```bash
npm run lint
```

Create the production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The production build is generated in the `frontend/dist/` directory.

## Running the Complete Application

The backend and frontend run in separate terminals.

**Terminal 1 – Backend**

From the project root:

```bash
npm run dev
```

**Terminal 2 – Frontend**

From the project root:

```bash
cd frontend
npm run dev
```

Open the frontend in a browser:

`http://localhost:5173`

---

# Repository Structure

The main project folders are organized as follows:

```text
E-Bike-Rental-System/
├── docs/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── postman/
├── schema/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

# Security and Configuration Notes

- Keep `.env` files out of version control.
- Use strong, unique values for `JWT_SECRET` and `DEVICE_KEY`.
- Do not expose database credentials in frontend code.
- Configure the frontend API URL through `VITE_API_URL`.
- Use HTTPS when deploying the application outside a local development environment.
