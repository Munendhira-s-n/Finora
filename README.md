# Finora — Personal Finance Management System

Finora is a full-stack personal finance management application designed to help users track income, manage expenses, monitor budgets, and understand their financial habits through interactive analytics.

It features two visual experiences: a clean **Professional Mode** and a playful Tamil-inspired **Dei Kanakku! Mode**.

## Features

- **Dashboard:** View total balance, income, expenses, and savings rate.
- **Transaction Management:** Create, view, edit, delete, search, and filter transactions.
- **Budget Management:** Set category-wise budgets and monitor spending progress.
- **Financial Analytics:** Visualize income, expenses, savings performance, and spending categories.
- **Financial Insights:** Identify spending patterns and average monthly expenses.
- **Dual Themes:** Switch between Professional Mode and Dei Kanakku! Mode.
- **Persistent Storage:** Store transactions and budgets in PostgreSQL through a backend API.
- **Responsive Interface:** Designed for desktop, tablet, and mobile screens.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL 19 |
| ORM | Prisma 7 |
| Validation | Zod |
| Database Driver | node-postgres (`pg`) |

## Project Structure

```text
Finora/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── generated/
│   │   ├── lib/
│   │   ├── modules/
│   │   └── server.ts
│   ├── prisma7.config.ts
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Finora
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/finora"
PORT=5000
```

Replace the database username and password with your local PostgreSQL credentials.

Create the `finora` database in PostgreSQL if it does not already exist.

Generate the Prisma Client and apply database migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Available Backend Commands

Run these commands from the `backend` directory:

```bash
npm run dev
npm run typecheck
npm run build
npm start
```

## Available Frontend Commands

Run these commands from the `frontend` directory:

```bash
npm run dev
npm run build
npm run preview
```

## Screenshots

Add screenshots of the application here, including:

- Professional Mode Dashboard
- Dei Kanakku! Mode Dashboard
- Transaction Management
- Budget Management
- Financial Analytics

## Project Status

The core MVP includes dashboard functionality, transaction management, budget management, financial analytics, PostgreSQL persistence, and dual themes.

## Author

Developed as a full-stack personal finance management project.
