# VizBoard

## 📋 Introduction

**VizBoard** is a data visualization platform that allows users to connect to multiple databases PostgreSQL, create interactive dashboards, and visualize information through dynamic tables and customizable charts. The application facilitates project management with external database connections, offering an intuitive interface to explore and analyze data in real-time.

---

## 🛠️ Main Technologies

| Technology         | Version       | Description                                           |
| ------------------ | ------------- | ----------------------------------------------------- |
| **Next.js**        | 15.3.2        | React framework with App Router and Server Components |
| **React**          | 19.0.0        | Library for building user interfaces                  |
| **TypeScript**     | 5.8.3         | JavaScript superset with static typing                |
| **Prisma**         | 6.8.2         | ORM for PostgreSQL database management                |
| **NextAuth.js**    | 5.0.0-beta.28 | Authentication and session management                 |
| **Tailwind CSS**   | 4.x           | Utility-first CSS framework                           |
| **SWR**            | 2.3.3         | Data fetching and caching library                     |
| **Zustand**        | 5.0.5         | Global state management                               |
| **Recharts**       | 2.15.3        | React charting library                                |
| **TanStack Table** | 8.21.3        | Interactive tables with sorting and filtering         |
| **Knex.js**        | 3.1.0         | Query builder for external databases                  |
| **Radix UI**       | -             | Accessible and unstyled UI components                 |
| **Lucide React**   | 0.511.0       | Optimized SVG icons                                   |
| **Zod**            | 3.25.42       | TypeScript schema validation                          |

---

## ✨ Key Features

### 👤 User Management

- **Registration and authentication** with NextAuth.js
- **Persistent sessions** with JWT tokens
- **Customizable user profiles**

### 📊 Project Management

- **Create projects** with title, description, and configuration
- **Public/private projects** with shareable URLs
- **Delete projects** with security confirmation

### 🔌 Database Connections

- **Database support**: PostgreSQL
- **Secure connections** with AES-256-GCM credential encryption
- **Automatic schema introspection** (tables, columns, types)
- **Connection validation** before saving

### 📈 Visualization Widgets

- **Simple DataTables**: Display one or multiple tables from the same connection
- **Integrated DataTables**: Compare data from multiple connections
- **Bar, Line & Area Charts**: Visualization with grouping and aggregation (sum/average)
- **Dynamic configuration**: Table, column, and X/Y axis selection
- **Drag & Drop**: Widget reorganization in the dashboard

### 🎨 User Interface

- **Light/dark theme** with persistence
- **Responsive interface** adaptable to mobile and tablets
- **Modal dialogs** for widget configuration
- **Toast notifications** for action feedback

---

## ⚙️ Environment Setup

### 1. Environment Variables

Create a `.env` file in the project root with the following content:

```env
# Main database (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/vizboard_db?schema=public"

# NextAuth configuration
AUTH_SECRET="your-random-very-long-and-secure-secret-minimum-32-characters"
# Generate one with: openssl rand -base64 32

# Application URL
NEXTAUTH_URL="http://localhost:3000"

# Encryption key for external connection credentials (32 bytes in base64)
ENCRYPTION_KEY="your-32-byte-encryption-key-in-base64"
# Generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Optional: Development variables
NODE_ENV="development"
```

### 2. Generate Security Keys

```bash
# Generate AUTH_SECRET
openssl rand -base64 32

# Generate ENCRYPTION_KEY (from Node.js)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 🐳 Docker and Database Setup

### 1. Start All Databases with Docker Compose

The project includes a `docker-compose.yml` file that sets up **4 PostgreSQL databases** - one main database for the application and three test databases for creating widget connections:

```bash
# Start all database containers
docker-compose up -d

# Verify containers are running
docker ps
```

This creates the following databases:

| Database         | Port | User     | Password       | Purpose                                                                |
| ---------------- | ---- | -------- | -------------- | ---------------------------------------------------------------------- |
| `vizboard_main`  | 5432 | postgres | postgres       | **Main application database** (users, projects, widgets, connections)  |
| `vizboard_test1` | 5433 | postgres | testdbpass1234 | **Test database** for widget connections (store sample data)           |
| `vizboard_test2` | 5434 | postgres | testdbpass1234 | **Test database** for widget connections (store sample data)           |
| `vizboard_test3` | 5435 | postgres | testdbpass1234 | **Test database** for widget connections (clients, orders, API events) |

**Important**:

- `vizboard_main` is used by VizBoard internally (configured in `.env` as `DATABASE_URL`)
- `vizboard_test1/2/3` are external databases you can connect to from VizBoard to test widgets with realistic data

### 2. Run Prisma Migrations

```bash
# Apply migrations to the main database
npm run db:migrate

# Or if you need to reset the database
npm run db:reset
```

### 3. Seed Test Data

Seeds external PostgreSQL test databases (`vizboard_test1`, `vizboard_test2`, `vizboard_test3`) with sample data for testing widgets:

**Prerequisites**: Make sure you have test databases running (via Docker or locally) on ports:

- `vizboard_test1` on port `5433`
- `vizboard_test2` on port `5434`
- `vizboard_test3` on port `5435`

```bash
# Seed all test databases at once
npm run seed:test-dbs

# Or seed individual databases:
npm run seed:store          # Seeds store data (users, products, sales, reviews)
npm run seed:clients        # Seeds clients table from JSON
npm run seed:commandes      # Seeds orders table from JSON
npm run seed:apirequestevent # Seeds API request events from JSON
```

These scripts populate the test databases with realistic data using Faker.js and JSON fixtures, perfect for testing data visualization widgets.

### 4. Visualize the Database

To explore data with Prisma Studio:

```bash
npm run db:studio
```

This will open a web interface at `http://localhost:5555`

---

## 🚀 Launch Development Server

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Server

```bash
npm run dev
```

This will start the server at **http://localhost:3000** with Turbopack for fast hot-reloading.

### 3. Access the Application

1. Open your browser at [http://localhost:3000](http://localhost:3000)
2. Register with a new user or use seed credentials
3. Create a project and add database connections
4. Start creating widgets and dashboards

---

## 📦 Available Scripts

```bash
# Development
npm run dev              # Development server with Turbopack
npm run build            # Production build
npm run start            # Production server
npm run lint             # ESLint linter

# Database
npm run db:migrate       # Run Prisma migrations
npm run db:reset         # Reset database and migrations
npm run db:studio        # Open Prisma Studio

# Seeding (Test Databases)
npm run seed:store       # Seed store data to vizboard_test1/test2
npm run seed:clients     # Seed clients to vizboard_test3
npm run seed:commandes   # Seed orders to vizboard_test3
npm run seed:apirequestevent # Seed API events to vizboard_test3
npm run seed:test-dbs    # Run all test database seeds

# Utilities
npm run find-deadcode    # Find unused code
```

---

## 📁 Project Structure

```
vizboard/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── (auth)/      # Authentication routes
│   │   ├── (homepage)/  # Main page
│   │   ├── projects/    # Project management
│   │   ├── actions/     # Server Actions
│   │   └── api/         # API Routes
│   ├── components/      # React components
│   │   ├── ui/         # Base UI components (shadcn)
│   │   ├── dashboard/  # Widgets and dashboard
│   │   └── projects/   # Project components
│   ├── hooks/          # Custom React Hooks
│   ├── store/          # Zustand stores
│   ├── lib/            # Utilities and helpers
│   └── types/          # TypeScript definitions
├── prisma/
│   ├── schema.prisma   # Database schema
│   ├── migrations/     # SQL migrations
│   └── seed.ts         # Test data
├── public/             # Static files
└── docker-compose.yml  # Docker configuration
```

---

## 🔒 Security

- **Encrypted credentials**: External database connections are stored with AES-256-GCM encryption
- **JWT authentication**: Secure tokens with NextAuth.js
- **Input validation**: Zod for validating all input data
- **Environment variables**: Sensitive configuration separated from code

---

## 👥 Authors

This project is part of the Holberton School portfolio, developed by:

- **Hamza Karkouch** - [https://github.com/soliraz](https://github.com/soliraz)
- **Killian Kerleau** - [https://github.com/Kraoshin](https://github.com/Kraoshin)
- **Pablo Nudel** - [https://github.com/pablonudel](https://github.com/pablonudel)

---

## 📄 License

This project is private and developed as a Holberton School final project.
