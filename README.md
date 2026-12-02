# VisualIQ AI

**AI-Powered Business Intelligence & Data Visualization Platform**

VisualIQ AI is a full-stack business intelligence platform that provides the major capabilities of Microsoft Power BI, combined with AI-powered data analysis, interactive dashboards, automated insights, and a premium user interface.

## Features

- 📊 **Data Import** — Upload CSV, Excel, JSON, Parquet, TSV files
- 🔄 **Data Preparation** — Power Query-style visual transformations
- 🔗 **Data Modeling** — Visual relationship editor with star/snowflake schema support
- 📐 **DAX-Style Formulas** — Analytical expression language with 40+ functions
- 📈 **Visualization Engine** — 30+ chart types powered by Apache ECharts
- 🎨 **Report Builder** — Drag-and-drop report authoring with multi-page support
- 📋 **Dashboard Studio** — Interactive dashboards with cross-filtering
- 🤖 **AI Analyst** — Natural language data analysis and chart generation
- 🔍 **Automated Insights** — Trend detection, anomaly detection, and forecasting
- 📤 **Export** — PDF, CSV, XLSX, PNG, SVG exports
- 👥 **Collaboration** — Workspaces, roles, and sharing
- 🔒 **Security** — Role-based access control, audit logging

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Apache ECharts |
| Backend | Python, FastAPI, SQLAlchemy, Pandas, Polars, DuckDB |
| Database | PostgreSQL, DuckDB, Redis |
| AI | OpenAI-compatible API, optional Ollama for local models |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend development)
- Python 3.12+ (for local backend development)

### Using Docker (Recommended)

```bash
# Clone the repository
git clone <repo-url> visualiq-ai
cd visualiq-ai

# Copy environment config
cp .env.example .env

# Start all services
docker compose up -d

# The application will be available at:
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Local Development

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Start PostgreSQL and Redis (via Docker)
docker compose up postgres redis -d

# Run database migrations
alembic upgrade head

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Demo Credentials

The application automatically seeds demo data on first startup:

- **Email:** demo@visualiq.ai
- **Password:** demo1234

## Project Structure

```
visualiq-ai/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API route handlers
│   │   ├── core/           # Config, security, database
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   └── main.py         # Application entry point
│   ├── alembic/            # Database migrations
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # Pages and layouts
│   │   ├── components/    # Reusable components
│   │   ├── lib/           # Utilities and API client
│   │   ├── stores/        # Zustand state stores
│   │   └── types/         # TypeScript types
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## API Documentation

Once the backend is running, visit:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

## License

Proprietary — All rights reserved.
