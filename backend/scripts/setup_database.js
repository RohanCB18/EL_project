import pg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const pgUser = process.env.PG_USER || process.env.MM_DB_USER || "postgres";
const pgPassword = process.env.PG_PASSWORD || process.env.MM_DB_PASSWORD;
const pgHost = process.env.PG_HOST || process.env.MM_DB_HOST || "localhost";
const pgPort = parseInt(process.env.PG_PORT || process.env.MM_DB_PORT || "5432", 10);
const targetDb = "campusconnect_db";

async function main() {
  console.log(`Connecting to Postgres server at ${pgHost}:${pgPort} as ${pgUser}...`);
  
  // Step 1: Connect to default postgres DB to create campusconnect_db
  const rootClient = new pg.Client({
    user: pgUser,
    password: pgPassword,
    host: pgHost,
    port: pgPort,
    database: "postgres",
  });

  await rootClient.connect();
  console.log("Connected to default postgres database.");

  const checkDb = await rootClient.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [targetDb]
  );

  if (checkDb.rows.length === 0) {
    console.log(`Creating fresh database '${targetDb}'...`);
    await rootClient.query(`CREATE DATABASE ${targetDb}`);
    console.log(`Database '${targetDb}' created successfully!`);
  } else {
    console.log(`Database '${targetDb}' already exists. Rebuilding schema for CampusConnect...`);
  }

  await rootClient.end();

  // Step 2: Connect to campusconnect_db and set up tables
  const dbClient = new pg.Client({
    user: pgUser,
    password: pgPassword,
    host: pgHost,
    port: pgPort,
    database: targetDb,
  });

  await dbClient.connect();
  console.log(`Connected to '${targetDb}'. Initializing schema...`);

  await dbClient.query(`
    -- Drop old mentor/teacher remnants if any
    DROP TABLE IF EXISTS teachers CASCADE;
    DROP TABLE IF EXISTS teacher_profiles CASCADE;
    DROP TABLE IF EXISTS faculty CASCADE;
    
    -- Drop old table if needed
    CREATE TABLE IF NOT EXISTS students (
      usn TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      rvce_email TEXT UNIQUE,
      password_hash TEXT,
      branch TEXT,
      year INTEGER,
      section TEXT,
      cgpa NUMERIC(4,2),
      average_el_marks NUMERIC(5,2),
      gender TEXT,
      residence TEXT,
      project_completion_approach TEXT,
      commitment_preference TEXT,
      availability_hours_per_week INTEGER DEFAULT 15,
      preferred_team_size INTEGER DEFAULT 4,
      programming_languages TEXT[] DEFAULT '{}',
      tech_skills TEXT[] DEFAULT '{}',
      domain_interests TEXT[] DEFAULT '{}',
      academic_interests TEXT[] DEFAULT '{}',
      past_projects JSONB DEFAULT '[]'::jsonb,
      hackathon_participation_count INTEGER DEFAULT 0,
      hackathon_achievement_level TEXT DEFAULT 'none',
      github_url TEXT,
      linkedin_url TEXT,
      bio TEXT,
      is_looking_for_teammates BOOLEAN DEFAULT TRUE,
      is_visible_for_matching BOOLEAN DEFAULT TRUE,
      profile_embedding JSONB,
      cluster_id INTEGER,
      cluster_name TEXT,
      projection_x NUMERIC(6,3),
      projection_y NUMERIC(6,3),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS admins (
      admin_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'campus_admin',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      project_id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      problem_statement TEXT,
      objectives TEXT[] DEFAULT '{}',
      domain TEXT NOT NULL,
      tech_stack TEXT[] DEFAULT '{}',
      required_skills TEXT[] DEFAULT '{}',
      difficulty TEXT DEFAULT 'Intermediate',
      status TEXT DEFAULT 'open',
      owner_id TEXT REFERENCES students(usn) ON DELETE CASCADE,
      team_members JSONB DEFAULT '[]'::jsonb,
      open_positions INTEGER DEFAULT 2,
      github_url TEXT,
      deployment_url TEXT,
      documentation_url TEXT,
      image_url TEXT,
      project_embedding JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      opportunity_id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      organization TEXT NOT NULL,
      description TEXT NOT NULL,
      eligibility TEXT,
      eligible_branches TEXT[] DEFAULT '{}',
      eligible_years INTEGER[] DEFAULT '{}',
      required_skills TEXT[] DEFAULT '{}',
      domains TEXT[] DEFAULT '{}',
      deadline TIMESTAMPTZ,
      application_link TEXT,
      location TEXT DEFAULT 'Virtual / Bengaluru',
      stipend_or_prize TEXT,
      opportunity_embedding JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS collaboration_requests (
      request_id SERIAL PRIMARY KEY,
      sender_usn TEXT REFERENCES students(usn) ON DELETE CASCADE,
      receiver_usn TEXT REFERENCES students(usn) ON DELETE CASCADE,
      project_id INTEGER REFERENCES projects(project_id) ON DELETE SET NULL,
      type TEXT NOT NULL,
      message TEXT,
      status TEXT DEFAULT 'pending',
      compatibility_score NUMERIC(5,2),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS saved_items (
      id SERIAL PRIMARY KEY,
      student_usn TEXT REFERENCES students(usn) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(student_usn, item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS opportunity_applications (
      id SERIAL PRIMARY KEY,
      student_usn TEXT REFERENCES students(usn) ON DELETE CASCADE,
      opportunity_id INTEGER REFERENCES opportunities(opportunity_id) ON DELETE CASCADE,
      status TEXT DEFAULT 'applied',
      notes TEXT,
      applied_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(student_usn, opportunity_id)
    );

    CREATE TABLE IF NOT EXISTS student_clusters (
      cluster_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      dominant_domain TEXT,
      dominant_skills TEXT[] DEFAULT '{}',
      student_count INTEGER DEFAULT 0,
      avg_cgpa NUMERIC(4,2),
      seeking_collaborators_count INTEGER DEFAULT 0,
      description TEXT,
      projection_x NUMERIC(6,3),
      projection_y NUMERIC(6,3),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS generated_teams (
      team_id SERIAL PRIMARY KEY,
      team_name TEXT NOT NULL,
      domain TEXT,
      members JSONB NOT NULL,
      skill_coverage TEXT[] DEFAULT '{}',
      compatibility_score NUMERIC(5,2),
      rationale TEXT,
      created_by TEXT DEFAULT 'admin',
      status TEXT DEFAULT 'draft',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS campus_announcements (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT DEFAULT 'general',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS student_activities (
      id SERIAL PRIMARY KEY,
      student_usn TEXT REFERENCES students(usn) ON DELETE CASCADE,
      action_type TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  console.log("All tables created successfully in campusconnect_db!");
  await dbClient.end();
}

main().catch(err => {
  console.error("Setup error:", err);
  process.exit(1);
});
