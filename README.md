# EL Project

CampusConnect is the entry point for student matchmaking, project discovery, campus opportunities, and administration. The landing page also links to the study companion, classroom tools, and quiz proctoring.

| Application | Frontend | API | Source |
| --- | --- | --- | --- |
| CampusConnect | http://localhost:3000 | http://localhost:5000 | `frontend/`, `backend/` |
| StudyGenius | http://localhost:3001 | http://localhost:8000 | `modules/study/` |
| Classroom | http://localhost:3002 | http://localhost:8001 | `modules/classroom/` |
| Quiz proctoring | http://localhost:3003 | http://localhost:8002 | `modules/proctoring/backend/quiz_proctoring/` |

The modules run as separate services, with their existing authentication and data stores. Set the module URLs in [the CampusConnect frontend environment example](frontend/.env.example) when deploying them to different hosts.

## Start the services

Use Node.js 22 for the frontends and Express API. Set up a separate Python 3.11 virtual environment for each Python service. Run each server in its own terminal. Copy the appropriate `.env.example` files to `.env` for APIs and `.env.local` for Next.js frontends.

### CampusConnect

Set your PostgreSQL credentials in `backend/.env`. Configure `GEMINI_API_KEY` to enable semantic teammate scoring.

```sh
cd backend
npm ci
node scripts/setup_database.js
node scripts/seed_campusconnect_data.js
npm start
```

The seed command loads demo accounts and data into the local development database. To start the frontend:

```sh
cd frontend
npm ci
npm run dev
```

See the [CampusConnect documentation](docs/campusconnect.md) for its features and architecture.

### StudyGenius

In `modules/study/backend`, configure `OPENROUTER_API_KEY` and run:

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

In `modules/study/frontend`, run:

```sh
npm ci
npm run dev -- --port 3001
```

### Classroom

In `modules/classroom/backend`, configure `JWT_SECRET`. Set `JUDGE0_HOST` and `JUDGE0_API_KEY` to enable contest code execution.

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8001
```

In `modules/classroom/frontend`, run:

```sh
npm ci
npm run dev -- --port 3002
```

### Quiz proctoring

In `modules/proctoring/backend/quiz_proctoring`, install dependencies and start the API from its backend directory so it can find the included models and question banks.

```sh
python -m pip install -r requirements_phase5.txt
cd backend
python -m uvicorn main:app --port 8002
```

In `modules/proctoring/backend/quiz_proctoring/frontend`, run:

```sh
npm ci
npm run dev -- --port 3003
```

The quiz interface needs webcam access. The API also serves the original HTML interface on port 8002. The proctoring branch includes a separate StudyGenius variant under `modules/proctoring/frontend` and `modules/proctoring/backend/app`.
