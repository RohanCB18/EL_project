# CampusConnect – An Intelligent AI-Powered Academic Collaboration Platform

CampusConnect is a production-grade, AI-driven academic collaboration and intelligence ecosystem developed for RV College of Engineering (RVCE). The platform bridges students with complementary peers, engineering capstones, research initiatives, and national hackathons, while providing campus administrators with **Campus Intelligence**—an unsupervised machine learning dashboard for student skill analytics, clustering, and automated team formation.

---

## 🌟 Key Features

### 1. Student Experience
- **Personalized Collaboration Dashboard**:
  - Live profile completion gauge with actionable completion suggestions.
  - Potential teammate synergy matches with compatibility percentages, shared foundation, and complementary skill badges.
  - Recommended projects and opportunities with deadline counters.
  - Active team collaborations and incoming/outgoing request management.
  - Declared technical competency charts.
- **AI-Powered Teammate Matchmaking**:
  - Hybrid matching combining rule-based heuristics, Gemini profile embeddings, cosine similarity, and complementary skill bonuses.
  - Prioritizes complementary skill synergies (e.g., pairs Computer Vision/PyTorch engineers with Next.js/Tailwind UI architects and Cloud/Docker deployers).
  - Search, multi-branch and academic year filters, minimum compatibility threshold sliders.
  - One-click collaboration requests tied to specific projects.
- **Project Discovery & Capstone Showcase**:
  - Showcase academic and Experiential Learning (EL) projects with problem statements, objectives checklists, tech stacks, and difficulty ratings.
  - Rank projects by topic using TF-IDF and cosine similarity. Charts show search scores, the terms driving the top result, and similarity to related projects.
  - Real-time open position tracking, join requests, and squad member management.
  - Integrated GitHub, live deployment, and documentation links.
- **Opportunities Portal**:
  - Curated opportunities spanning hackathons (SIH, ETHIndia), internships (GSoC), research programs (IISc CDS), coding championships (ICPC), and scholarships (GHCI).
  - Deadline countdowns, eligibility verification, bookmarking, and application tracking.
- **Rich Student Profiles**:
  - USN, name, RVCE email, branch, year, section, CGPA, average EL marks.
  - Verified programming languages, frameworks, domain interests, and past projects.
  - Hackathon achievements, working style, commitment preferences, availability hours, and team size preferences.
  - Profile visibility and teammate-seeking toggles.

---

### 2. Administrator Experience: Campus Intelligence
- **Simulation Lab** demonstrates teammate scoring and the effect of admitting a fictional student. Replay rule scoring, cosine similarity, weighted matching, K-means iterations, and PCA with sample profiles.
- **Institutional Overview & Metrics**:
  - Total registered students, active students, teammate-seeking population, and profile completeness.
  - Interactive distribution charts across engineering branches and academic batches.
  - Popularity rankings for technical domains and programming tools.
- **AI-Powered Student Interest Clustering**:
  - Unsupervised K-Means clustering grouping students by high-dimensional skill vectors.
  - Interactive PCA skill map with K-means cluster colors, explained variance, signed axis weights, and students open to collaboration.
  - Cluster cards displaying dominant domains, common skills, average CGPA, and seeking-collaborator counts.
  - Direct member inspection and capability exploration per cluster.
- **Intelligent Student Group Formation**:
  - Algorithmic squad assembly based on domain, squad size (2–6), required skills, and minimum compatibility.
  - Generates balanced squads with individual member roles (e.g. *AI Core Specialist*, *Interface Architect*, *Systems Lead*) and explicit AI rationales.
  - One-click squad finalization and database persistence.
- **Campus Skill Analytics & Gap Detection**:
  - Prevalence analysis across programming languages and modern frameworks.
  - Rare and underrepresented technical skills detection.
  - Project demand versus student supply gap analytics.
  - Actionable skill-gap alerts with institutional recommendations.
- **Project & Opportunity Ecosystem**:
  - Projects breakdown by domain, completion status, and unfilled positions.
  - Cross-project objective overlap detection for interdisciplinary collaboration.
  - Opportunity distribution and deadline forecasting.
- **AI-Generated Campus Insights**:
  - Campus metrics from PostgreSQL and templated observations.
- **Emerging Communities Discovery**:
  - Skill and domain overlap identifies students who connect multiple clusters. The dashboard also shows curated community examples.

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart TD
    UI["Next.js frontend<br/>Student dashboard, teammate search and admin dashboard"]
    DISCOVERY["Project Discovery in the browser<br/>TF-IDF and cosine similarity for topic search and related projects"]
    DB[("PostgreSQL<br/>Students, projects, opportunities and saved teams")]
    GEMINI["Gemini embedding API<br/>gemini-embedding-001"]

    subgraph API["Express.js REST API"]
        ROUTES["Student and admin routes"]

        subgraph AI["AiIntelligenceService"]
            MATCH["Normalize profiles and filter eligible teammates"]
            RULES["Rule score<br/>Shared interests and languages, complementary skills,<br/>work style, commitment and academic fit"]
            PROFILE["Build profile text<br/>Name, branch, interests, skills and bio"]
            RANK["Rank teammates and return match reasons<br/>65% rule score + 35% semantic score<br/>Use the rule score when the semantic score is zero"]
            PROJECTS["Rank open projects<br/>Required skill and domain overlap"]
            OPPS["Rank current opportunities<br/>Branch, year, skills and domain fit"]
            ROADMAP["Personalized learning roadmap<br/>Rank missing skills by demand and suggest peers"]
            FEATURES["Weighted skill and interest vectors<br/>Skills 1.5, interests 2.0"]
            KMEANS["Unsupervised K-means<br/>Assign by squared Euclidean distance and update centroids"]
            PCA["Principal component analysis<br/>Two coordinates per student and explained variance"]
            CLUSTERS["Cluster summaries and interactive skill map"]
            BRIDGE["Cross-cluster bridge detection<br/>Rank overlap with multiple cluster skill sets and domains"]
            TEAMS["Greedy team formation<br/>Domain and required skills guide seeding<br/>Work style, shared languages and new skills guide member selection"]
            ANALYTICS["Campus skill analytics<br/>Skill frequency, rare skills and project demand vs. student supply"]
            INSIGHTS["Campus insights<br/>Database metrics and templated observations"]
        end

        subgraph SEMANTIC["SemanticSimilarityService"]
            EMBED["Request an embedding for each profile"]
            COSINE["Normalize vectors, compute cosine similarity<br/>and scale to a 0–100 score"]
        end
    end

    UI <-->|REST requests and JSON results| ROUTES
    UI <-->|Project catalog and ranked results| DISCOVERY
    ROUTES <-->|Inputs and results| AI
    DB -->|Profiles, openings and eligibility data| AI
    MATCH --> RULES --> RANK
    MATCH --> PROFILE --> EMBED
    EMBED -->|Profile text| GEMINI
    GEMINI -->|Embedding vectors| COSINE --> RANK
    PROJECTS --> ROADMAP
    OPPS --> ROADMAP
    FEATURES --> KMEANS --> CLUSTERS --> BRIDGE
    FEATURES --> PCA --> CLUSTERS
    CLUSTERS -->|Write cluster assignments and map coordinates| DB
    ANALYTICS --> INSIGHTS
    ROUTES -->|Persist an admin-approved team| DB

    classDef ml fill:#e8def8,stroke:#7042a6,color:#27143d
    class GEMINI,KMEANS,PCA ml
```

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, Radix UI, Lucide Icons, Recharts.
- **Backend**: Node.js, Express.js, PostgreSQL (`pg` pool), bcrypt, dotenv.
- **Database**: PostgreSQL (`campusconnect_db` on port 5432) — completely isolated from legacy databases.
- **AI/ML engine** uses Gemini for text embeddings and K-means for unsupervised clustering. Teammate ranking combines the embedding similarity with rules. Recommendations, team formation and campus analytics use rules or descriptive statistics.
- **Embedding cache** is an optional PostgreSQL capability in `SemanticSimilarityService` when a caller supplies entity keys. The live teammate ranking call requests embeddings without cache keys.
- **Standalone matcher** lives in `backend/student-matching-megha` and runs as a separate FastAPI prototype. The diagram follows the Next.js and Express application.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running locally on port 5432 with user `postgres`)

### 1. Database Setup
The application uses a dedicated database named `campusconnect_db`. Initialize and seed it with one command:
```bash
# From project root
node backend/scripts/setup_database.js
node backend/scripts/seed_campusconnect_data.js
```
*This creates all tables and seeds 16 diverse RVCE students, 6 projects, 8 opportunities, and an admin account (`admin@rvce.edu.in` / `admin123`).*

### 2. Run the Backend
```bash
cd backend
node server.js
```
The backend starts on `http://localhost:5000`.

### 3. Run the Frontend
```bash
cd frontend
npm run dev
```
The frontend starts on `http://localhost:3000`.

---

## 🔑 Demo Credentials

### Student Portal (Password for all students: `password123`)
| Name | USN | Branch | Role / Domain |
| :--- | :--- | :--- | :--- |
| **Riya Sharma** | `1RV23CS001` | CSE | Computer Vision & Edge AI Lead |
| **Aditya Verma** | `1RV23AI007` | AIML | Generative AI & NLP Specialist |
| **Karthik Nambiar** | `1RV23CY018` | CY | Cybersecurity & Network Defense |
| **Sneha Hegde** | `1RV23EC031` | ECE | IoT, TinyML & Hardware |
| **Rajesh Kumar** | `1RV23CS015` | CSE | Cloud Systems & DevOps Lead |

### Campus Intelligence (Admin Portal)
- **Email / ID**: `admin@rvce.edu.in`
- **Password**: `admin123`
*(One-click demo buttons are available on the login page for instantaneous evaluation).*

---

## 📜 License
CampusConnect is built for the RVCE AIML Experiential Learning & Capstone Program.
#   A I M L - p r o j  
 