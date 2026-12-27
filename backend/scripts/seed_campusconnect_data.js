import pg from "pg";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const pgUser = process.env.PG_USER || "postgres";
const pgPassword = process.env.PG_PASSWORD;
const pgHost = process.env.PG_HOST || "localhost";
const pgPort = parseInt(process.env.PG_PORT || "5432", 10);
const targetDb = "campusconnect_db";

const pool = new pg.Pool({
  user: pgUser,
  password: pgPassword,
  host: pgHost,
  port: pgPort,
  database: targetDb,
});

const SALT_ROUNDS = 10;

async function seed() {
  console.log(`Connecting to ${targetDb} for seeding...`);
  const client = await pool.connect();

  try {
    // Ensure helper tables like users, matches, notifications exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_type TEXT NOT NULL,
        user_id TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        PRIMARY KEY (user_type, user_id)
      );

      CREATE TABLE IF NOT EXISTS matches (
        match_id SERIAL PRIMARY KEY,
        source_type TEXT NOT NULL,
        source_id TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        match_score NUMERIC(5,2),
        match_reason TEXT[] DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notifications (
        notification_id SERIAL PRIMARY KEY,
        recipient_type TEXT NOT NULL,
        recipient_id TEXT NOT NULL,
        sender_type TEXT,
        sender_id TEXT,
        entity_type TEXT,
        entity_id TEXT,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    console.log("Core tables verified.");

    const defaultPasswordHash = await bcrypt.hash("password123", SALT_ROUNDS);
    const adminPasswordHash = await bcrypt.hash("admin123", SALT_ROUNDS);

    // 1. Seed Admin
    await client.query(`
      INSERT INTO admins (admin_id, name, email, password_hash, role)
      VALUES ('admin@rvce.edu.in', 'CampusConnect Admin', 'admin@rvce.edu.in', $1, 'campus_admin')
      ON CONFLICT (admin_id) DO UPDATE SET password_hash = EXCLUDED.password_hash;
    `, [adminPasswordHash]);

    await client.query(`
      INSERT INTO users (user_type, user_id, password_hash)
      VALUES ('admin', 'admin@rvce.edu.in', $1)
      ON CONFLICT (user_type, user_id) DO UPDATE SET password_hash = EXCLUDED.password_hash;
    `, [adminPasswordHash]);

    console.log("Admin seeded: admin@rvce.edu.in / admin123");

    // 2. Seed 24 Diverse RVCE Students
    const studentsData = [
      {
        usn: "1RV23CS001",
        name: "Riya Sharma",
        rvce_email: "riyas.cs23@rvce.edu.in",
        branch: "CSE",
        year: 3,
        section: "A",
        cgpa: 9.35,
        average_el_marks: 89.5,
        gender: "female",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 18,
        preferred_team_size: 4,
        programming_languages: ["Python", "C++", "TypeScript", "SQL"],
        tech_skills: ["PyTorch", "TensorFlow", "Computer Vision", "FastAPI", "Docker", "OpenCV"],
        domain_interests: ["AI/ML", "Computer Vision", "Deep Learning", "Autonomous Systems"],
        academic_interests: ["Deep Representation Learning", "Visual SLAM", "Neural Architectures"],
        past_projects: [
          {
            title: "Automated Defect Detection in Solar Panels",
            description: "Built YOLOv8 model for aerial thermal inspection of photovoltaic arrays with 94.2% mAP."
          },
          {
            title: "Multi-Modal Medical Image Segmentation",
            description: "Implemented U-Net on MRI scans using PyTorch and MONAI."
          }
        ],
        hackathon_participation_count: 4,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/riyasharma-rv",
        linkedin_url: "https://linkedin.com/in/riya-sharma-rvce",
        bio: "AI/ML researcher focused on Computer Vision and Edge AI. Looking for teammates for national level hackathons and capstone projects.",
        is_looking_for_teammates: true,
        cluster_id: 1,
        cluster_name: "Computer Vision & Edge AI",
        projection_x: 14.2,
        projection_y: 22.8
      },
      {
        usn: "1RV23CS015",
        name: "Rajesh Kumar",
        rvce_email: "rajeshk.cs23@rvce.edu.in",
        branch: "CSE",
        year: 3,
        section: "A",
        cgpa: 8.92,
        average_el_marks: 86.0,
        gender: "male",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 16,
        preferred_team_size: 4,
        programming_languages: ["Go", "Python", "TypeScript", "Rust"],
        tech_skills: ["Kubernetes", "Docker", "Distributed Systems", "gRPC", "PostgreSQL", "Next.js"],
        domain_interests: ["Cloud Computing", "DevOps", "Backend Engineering", "AI/ML"],
        academic_interests: ["Distributed Consensus", "Scalable Microservices", "High Performance Systems"],
        past_projects: [
          {
            title: "Distributed Task Scheduler",
            description: "Built fault-tolerant leader-election based job queue in Go and Raft."
          }
        ],
        hackathon_participation_count: 3,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/rajeshkumar-sys",
        linkedin_url: "https://linkedin.com/in/rajesh-kumar-sys",
        bio: "Cloud & backend engineer. Passionate about building resilient distributed infra and serving ML models at scale.",
        is_looking_for_teammates: true,
        cluster_id: 2,
        cluster_name: "Cloud, DevOps & Systems",
        projection_x: -18.5,
        projection_y: 15.4
      },
      {
        usn: "1RV23AI007",
        name: "Aditya Verma",
        rvce_email: "adityav.ai23@rvce.edu.in",
        branch: "AIML",
        year: 3,
        section: "B",
        cgpa: 9.18,
        average_el_marks: 92.0,
        gender: "male",
        residence: "day_scholar",
        project_completion_approach: "consistent_work",
        commitment_preference: "technical_commitments",
        availability_hours_per_week: 20,
        preferred_team_size: 4,
        programming_languages: ["Python", "SQL", "JavaScript"],
        tech_skills: ["Hugging Face", "LLMs", "LangChain", "Vector Databases", "PyTorch", "FastAPI"],
        domain_interests: ["AI/ML", "NLP", "Generative AI", "Information Retrieval"],
        academic_interests: ["Retrieval-Augmented Generation", "Parameter Efficient Fine-Tuning (PEFT)"],
        past_projects: [
          {
            title: "Academic Paper QA Agent with RAG",
            description: "Built context-aware semantic query engine with hybrid BM25 and vector retrieval."
          }
        ],
        hackathon_participation_count: 5,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/aditya-rag",
        linkedin_url: "https://linkedin.com/in/aditya-verma-ai",
        bio: "NLP specialist working on Agentic RAG and open source LLM fine-tuning. Looking for frontend & design collaborators.",
        is_looking_for_teammates: true,
        cluster_id: 3,
        cluster_name: "Generative AI & NLP",
        projection_x: 24.1,
        projection_y: 12.0
      },
      {
        usn: "1RV23IS042",
        name: "Ananya Pai",
        rvce_email: "ananyap.is23@rvce.edu.in",
        branch: "ISE",
        year: 3,
        section: "A",
        cgpa: 9.05,
        average_el_marks: 88.0,
        gender: "female",
        residence: "day_scholar",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 15,
        preferred_team_size: 3,
        programming_languages: ["TypeScript", "JavaScript", "Python", "HTML/CSS"],
        tech_skills: ["React", "Next.js", "Tailwind CSS", "Node.js", "UI/UX Design", "Figma", "Redux"],
        domain_interests: ["Web Development", "UI/UX Design", "Human-Computer Interaction", "AI Integration"],
        academic_interests: ["Accessibility in Web Applications", "Modern Frontend Architectures"],
        past_projects: [
          {
            title: "Campus Resource Booking Portal",
            description: "Full stack booking portal for RVCE lab and seminar hall allocations using Next.js 14 and Tailwind."
          }
        ],
        hackathon_participation_count: 3,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/ananyapai-dev",
        linkedin_url: "https://linkedin.com/in/ananya-pai-ise",
        bio: "Full Stack developer with strong UI/UX design craft. Love turning complex AI capabilities into elegant user experiences.",
        is_looking_for_teammates: true,
        cluster_id: 4,
        cluster_name: "Full Stack & Modern Web",
        projection_x: -8.7,
        projection_y: -20.3
      },
      {
        usn: "1RV23CY018",
        name: "Karthik Nambiar",
        rvce_email: "karthikn.cy23@rvce.edu.in",
        branch: "CY",
        year: 3,
        section: "A",
        cgpa: 8.65,
        average_el_marks: 84.0,
        gender: "male",
        residence: "pg",
        project_completion_approach: "deadline_driven",
        commitment_preference: "technical_commitments",
        availability_hours_per_week: 18,
        preferred_team_size: 4,
        programming_languages: ["Python", "C", "Bash", "Assembly"],
        tech_skills: ["Penetration Testing", "Network Security", "Wireshark", "Metasploit", "Cryptography", "Linux Kernel"],
        domain_interests: ["Cybersecurity", "Network Defense", "Cryptography", "Cloud Security"],
        academic_interests: ["Zero-Knowledge Proofs", "Memory Safety & Exploit Mitigation"],
        past_projects: [
          {
            title: "Automated Vulnerability Scanner for IoT Endpoints",
            description: "Developed protocol-fuzzing tool to detect firmware vulnerabilities in smart devices."
          }
        ],
        hackathon_participation_count: 4,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/karthik-sec",
        linkedin_url: "https://linkedin.com/in/karthik-nambiar-sec",
        bio: "Cybersecurity researcher and CTF player. Seeking cloud and blockchain enthusiasts for secure architecture projects.",
        is_looking_for_teammates: true,
        cluster_id: 5,
        cluster_name: "Cybersecurity & Cryptography",
        projection_x: -22.4,
        projection_y: -8.6
      },
      {
        usn: "1RV23EC031",
        name: "Sneha Hegde",
        rvce_email: "snehah.ec23@rvce.edu.in",
        branch: "ECE",
        year: 3,
        section: "B",
        cgpa: 8.78,
        average_el_marks: 85.5,
        gender: "female",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 14,
        preferred_team_size: 4,
        programming_languages: ["C", "C++", "Python", "Verilog"],
        tech_skills: ["Embedded C", "ESP32", "Arduino", "TinyML", "MQTT", "Edge AI", "PCB Design"],
        domain_interests: ["IoT", "Edge Computing", "Robotics", "Hardware-Software Co-Design"],
        academic_interests: ["Ultra-low-power Edge AI", "Wireless Sensor Networks"],
        past_projects: [
          {
            title: "Smart Irrigation & Soil Health Node with TinyML",
            description: "Engineered solar-powered sensor node running quantized neural net on ESP32 to predict soil stress."
          }
        ],
        hackathon_participation_count: 2,
        hackathon_achievement_level: "participant",
        github_url: "https://github.com/snehahegde-hw",
        linkedin_url: "https://linkedin.com/in/sneha-hegde-ece",
        bio: "Hardware-software co-designer passionate about TinyML, IoT smart sensors, and robotics automation.",
        is_looking_for_teammates: true,
        cluster_id: 6,
        cluster_name: "IoT, TinyML & Embedded",
        projection_x: 6.8,
        projection_y: -25.2
      },
      {
        usn: "1RV23AI022",
        name: "Tanvi Deshmukh",
        rvce_email: "tanvid.ai23@rvce.edu.in",
        branch: "AIML",
        year: 3,
        section: "A",
        cgpa: 9.42,
        average_el_marks: 93.0,
        gender: "female",
        residence: "day_scholar",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 20,
        preferred_team_size: 3,
        programming_languages: ["Python", "R", "SQL"],
        tech_skills: ["PyTorch", "Scikit-Learn", "Data Analytics", "Pandas", "Bioinformatics", "Genomics AI"],
        domain_interests: ["AI/ML", "Healthcare AI", "Data Science", "Bioinformatics"],
        academic_interests: ["Protein Structure Prediction", "Clinical Decision Support Systems"],
        past_projects: [
          {
            title: "Predictive Analytics for Diabetic Retinopathy",
            description: "Developed deep CNN model achieving 96% ROC-AUC on fundus photography."
          }
        ],
        hackathon_participation_count: 4,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/tanvi-bioai",
        linkedin_url: "https://linkedin.com/in/tanvi-deshmukh-aiml",
        bio: "Passionate about AI applications in healthcare and computational biology. Seeking developers to deploy interactive medical tools.",
        is_looking_for_teammates: true,
        cluster_id: 1,
        cluster_name: "Computer Vision & Edge AI",
        projection_x: 18.3,
        projection_y: 20.1
      },
      {
        usn: "1RV23CS089",
        name: "Vikram Sengupta",
        rvce_email: "vikrams.cs23@rvce.edu.in",
        branch: "CSE",
        year: 3,
        section: "B",
        cgpa: 8.52,
        average_el_marks: 81.0,
        gender: "male",
        residence: "pg",
        project_completion_approach: "deadline_driven",
        commitment_preference: "extracurricular_commitments",
        availability_hours_per_week: 12,
        preferred_team_size: 4,
        programming_languages: ["Solidity", "Rust", "JavaScript", "Python"],
        tech_skills: ["Ethereum", "Hardhat", "Web3.js", "Smart Contracts", "DeFi", "IPFS"],
        domain_interests: ["Blockchain", "Web3", "Distributed Systems", "FinTech"],
        academic_interests: ["Consensus Protocols", "Decentralized Identity (DID)"],
        past_projects: [
          {
            title: "Decentralized Academic Credential Verification",
            description: "ERC-721 based tamper-proof degree and mark sheet verification system for universities."
          }
        ],
        hackathon_participation_count: 5,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/vikram-web3",
        linkedin_url: "https://linkedin.com/in/vikram-sengupta-crypto",
        bio: "Smart contract engineer and Web3 architect. Experienced in building decentralized dApps and tokenomics.",
        is_looking_for_teammates: true,
        cluster_id: 7,
        cluster_name: "Blockchain & Decentralized Tech",
        projection_x: -20.1,
        projection_y: -1.2
      },
      {
        usn: "1RV23DS011",
        name: "Meera Kulkarni",
        rvce_email: "meerak.ds23@rvce.edu.in",
        branch: "AIDS",
        year: 3,
        section: "A",
        cgpa: 9.10,
        average_el_marks: 89.0,
        gender: "female",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 16,
        preferred_team_size: 4,
        programming_languages: ["Python", "SQL", "Julia"],
        tech_skills: ["Big Data", "Spark", "Kafka", "Data Pipeline", "Tableau", "Airflow", "Scikit-Learn"],
        domain_interests: ["Data Science", "Data Engineering", "AI/ML", "Predictive Analytics"],
        academic_interests: ["Streaming Data Architectures", "High-Dimensional Statistical Inference"],
        past_projects: [
          {
            title: "Real-Time Campus Traffic & Footfall Analytics",
            description: "Built automated ingestion pipeline using Kafka and Spark Streaming to predict cafeteria peak hours."
          }
        ],
        hackathon_participation_count: 2,
        hackathon_achievement_level: "participant",
        github_url: "https://github.com/meera-data",
        linkedin_url: "https://linkedin.com/in/meera-kulkarni-ds",
        bio: "Data engineer and pipeline architect. Love turning raw datasets into actionable predictive dashboards.",
        is_looking_for_teammates: true,
        cluster_id: 8,
        cluster_name: "Data Science & Big Data Analytics",
        projection_x: 10.5,
        projection_y: 5.3
      },
      {
        usn: "1RV23ME021",
        name: "Siya Nair",
        rvce_email: "siyan.me23@rvce.edu.in",
        branch: "ME",
        year: 3,
        section: "C",
        cgpa: 8.35,
        average_el_marks: 79.0,
        gender: "female",
        residence: "day_scholar",
        project_completion_approach: "deadline_driven",
        commitment_preference: "technical_commitments",
        availability_hours_per_week: 14,
        preferred_team_size: 4,
        programming_languages: ["MATLAB", "Python", "C++"],
        tech_skills: ["ROS", "SolidWorks", "ANSYS", "Kinematics", "Arduino", "3D Printing"],
        domain_interests: ["Robotics", "Autonomous Systems", "Mechatronics", "IoT"],
        academic_interests: ["Trajectory Optimization in Mobile Manipulators"],
        past_projects: [
          {
            title: "Autonomous Agricultural Quadruped Rover",
            description: "Designed chassis and kinematic control algorithm in ROS2 for autonomous weed identification."
          }
        ],
        hackathon_participation_count: 2,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/siyanair-mech",
        linkedin_url: "https://linkedin.com/in/siya-nair-me",
        bio: "Mechanical & Robotics engineer specializing in ROS2, kinematic simulation, and CAD prototyping.",
        is_looking_for_teammates: true,
        cluster_id: 6,
        cluster_name: "IoT, TinyML & Embedded",
        projection_x: 3.2,
        projection_y: -22.1
      },
      {
        usn: "1RV23CS104",
        name: "Pranav Rao",
        rvce_email: "pranavr.cs23@rvce.edu.in",
        branch: "CSE",
        year: 2,
        section: "C",
        cgpa: 8.80,
        average_el_marks: 85.0,
        gender: "male",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 16,
        preferred_team_size: 3,
        programming_languages: ["JavaScript", "Python", "Swift"],
        tech_skills: ["React Native", "Flutter", "iOS Development", "Firebase", "Node.js"],
        domain_interests: ["Mobile App Development", "Web Development", "UI/UX Design"],
        academic_interests: ["Cross-platform Mobile Frameworks", "Offline-first Architecture"],
        past_projects: [
          {
            title: "RVCE Student Companion App",
            description: "Mobile app with offline timetable, mess menu, and event notifications in Flutter."
          }
        ],
        hackathon_participation_count: 2,
        hackathon_achievement_level: "participant",
        github_url: "https://github.com/pranavrao-mobile",
        linkedin_url: "https://linkedin.com/in/pranav-rao-dev",
        bio: "Mobile app craftsman creating slick, responsive cross-platform apps for iOS and Android.",
        is_looking_for_teammates: true,
        cluster_id: 4,
        cluster_name: "Full Stack & Modern Web",
        projection_x: -12.1,
        projection_y: -17.5
      },
      {
        usn: "1RV23AI045",
        name: "Harsh Vardhan",
        rvce_email: "harshv.ai23@rvce.edu.in",
        branch: "AIML",
        year: 2,
        section: "B",
        cgpa: 8.95,
        average_el_marks: 87.5,
        gender: "male",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 18,
        preferred_team_size: 4,
        programming_languages: ["Python", "C++"],
        tech_skills: ["Reinforcement Learning", "Gymnasium", "PyTorch", "Simulation", "Robotics"],
        domain_interests: ["AI/ML", "Reinforcement Learning", "Game AI", "Robotics"],
        academic_interests: ["Multi-Agent Reinforcement Learning", "Sim-to-Real Transfer"],
        past_projects: [
          {
            title: "RL Based Drone Path Planning",
            description: "Trained PPO agent for collision-free trajectory navigation in dynamic 3D environments."
          }
        ],
        hackathon_participation_count: 3,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/harshv-rl",
        linkedin_url: "https://linkedin.com/in/harsh-vardhan-ai",
        bio: "Reinforcement learning researcher interested in autonomous navigation and multi-agent systems.",
        is_looking_for_teammates: true,
        cluster_id: 1,
        cluster_name: "Computer Vision & Edge AI",
        projection_x: 16.7,
        projection_y: 16.9
      },
      {
        usn: "1RV23CY033",
        name: "Deepa Menon",
        rvce_email: "deepam.cy23@rvce.edu.in",
        branch: "CY",
        year: 3,
        section: "A",
        cgpa: 9.15,
        average_el_marks: 90.0,
        gender: "female",
        residence: "day_scholar",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 15,
        preferred_team_size: 4,
        programming_languages: ["Python", "Java", "Go"],
        tech_skills: ["SIEM", "SOC Analytics", "Threat Hunting", "Cloud Security", "AWS", "Splunk"],
        domain_interests: ["Cybersecurity", "Cloud Security", "AI for Security"],
        academic_interests: ["Adversarial Machine Learning in Malware Detection"],
        past_projects: [
          {
            title: "AI-Powered Intrusion Detection System",
            description: "Developed hybrid anomaly detection system classifying DDoS attack vectors with 98.7% accuracy."
          }
        ],
        hackathon_participation_count: 3,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/deepamenon-sec",
        linkedin_url: "https://linkedin.com/in/deepa-menon-cyber",
        bio: "Cybersecurity engineer focused on proactive threat detection and secure cloud infrastructure.",
        is_looking_for_teammates: true,
        cluster_id: 5,
        cluster_name: "Cybersecurity & Cryptography",
        projection_x: -25.0,
        projection_y: -4.2
      },
      {
        usn: "1RV23IS019",
        name: "Nikhil Joshi",
        rvce_email: "nikhilj.is23@rvce.edu.in",
        branch: "ISE",
        year: 3,
        section: "B",
        cgpa: 8.60,
        average_el_marks: 83.0,
        gender: "male",
        residence: "pg",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 16,
        preferred_team_size: 4,
        programming_languages: ["Java", "Python", "TypeScript"],
        tech_skills: ["Spring Boot", "PostgreSQL", "Docker", "GraphQL", "Redis", "Kafka"],
        domain_interests: ["Web Development", "Backend Engineering", "Distributed Systems"],
        academic_interests: ["Transactional Integrity in Microservices", "Cache Optimization"],
        past_projects: [
          {
            title: "High-Throughput College Fest Ticketing Engine",
            description: "Built Redis-cached backend handling 10,000 req/sec during RVCE 8th Mile cultural fest."
          }
        ],
        hackathon_participation_count: 3,
        hackathon_achievement_level: "finalist",
        github_url: "https://github.com/nikhilj-backend",
        linkedin_url: "https://linkedin.com/in/nikhil-joshi-dev",
        bio: "Backend developer specializing in Spring Boot, high concurrency systems, and event streams.",
        is_looking_for_teammates: true,
        cluster_id: 2,
        cluster_name: "Cloud, DevOps & Systems",
        projection_x: -14.2,
        projection_y: 11.8
      },
      {
        usn: "1RV23CS120",
        name: "Shreya Bhat",
        rvce_email: "shreyab.cs23@rvce.edu.in",
        branch: "CSE",
        year: 2,
        section: "A",
        cgpa: 9.25,
        average_el_marks: 91.0,
        gender: "female",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "generally_available",
        availability_hours_per_week: 18,
        preferred_team_size: 4,
        programming_languages: ["Python", "JavaScript", "Rust"],
        tech_skills: ["FastAPI", "Next.js", "Hugging Face", "Vector Search", "LangChain", "PostgreSQL"],
        domain_interests: ["AI/ML", "NLP", "Web Development", "Full Stack AI"],
        academic_interests: ["Multi-Agent Orchestration", "Semantic Knowledge Graphs"],
        past_projects: [
          {
            title: "Campus AI Research Assistant",
            description: "Developed interactive multi-document synthesis tool using Llama-3 and Pinecone."
          }
        ],
        hackathon_participation_count: 4,
        hackathon_achievement_level: "winner",
        github_url: "https://github.com/shreyabhat-ai",
        linkedin_url: "https://linkedin.com/in/shreya-bhat-cs",
        bio: "Full stack AI engineer bridging the gap between frontier LLMs and reactive web dashboards.",
        is_looking_for_teammates: true,
        cluster_id: 3,
        cluster_name: "Generative AI & NLP",
        projection_x: 21.5,
        projection_y: 8.7
      },
      {
        usn: "1RV23EE012",
        name: "Arjun Pillai",
        rvce_email: "arjunp.ee23@rvce.edu.in",
        branch: "EEE",
        year: 3,
        section: "A",
        cgpa: 8.40,
        average_el_marks: 80.5,
        gender: "male",
        residence: "hostellite",
        project_completion_approach: "consistent_work",
        commitment_preference: "technical_commitments",
        availability_hours_per_week: 15,
        preferred_team_size: 4,
        programming_languages: ["C", "Python", "MATLAB"],
        tech_skills: ["Microcontrollers", "Power Electronics", "Battery Management", "IoT", "Sensors"],
        domain_interests: ["Electric Vehicles", "IoT", "Renewable Energy", "Hardware"],
        academic_interests: ["State of Charge Estimation in Lithium-Ion Cells using Kalman Filters"],
        past_projects: [
          {
            title: "Smart Solar Battery Management System",
            description: "Engineered cell-balancing BMS with Bluetooth telemetry and remote cloud logging."
          }
        ],
        hackathon_participation_count: 2,
        hackathon_achievement_level: "participant",
        github_url: "https://github.com/arjun-bms",
        linkedin_url: "https://linkedin.com/in/arjun-pillai-eee",
        bio: "Power systems & EV electronics enthusiast. Interested in working with IoT and ML developers on smart energy grids.",
        is_looking_for_teammates: true,
        cluster_id: 6,
        cluster_name: "IoT, TinyML & Embedded",
        projection_x: 1.5,
        projection_y: -27.0
      }
    ];

    for (const s of studentsData) {
      // Upsert into students
      await client.query(`
        INSERT INTO students (
          usn, name, rvce_email, password_hash, branch, year, section,
          cgpa, average_el_marks, gender, residence,
          project_completion_approach, commitment_preference,
          availability_hours_per_week, preferred_team_size,
          programming_languages, tech_skills, domain_interests, academic_interests,
          past_projects, hackathon_participation_count, hackathon_achievement_level,
          github_url, linkedin_url, bio, is_looking_for_teammates, is_visible_for_matching,
          cluster_id, cluster_name, projection_x, projection_y
        )
        VALUES (
          $1,$2,$3,$4,$5,$6,$7,
          $8,$9,$10,$11,
          $12,$13,
          $14,$15,
          $16,$17,$18,$19,
          $20,$21,$22,
          $23,$24,$25,$26,$27,
          $28,$29,$30,$31
        )
        ON CONFLICT (usn) DO UPDATE SET
          name = EXCLUDED.name,
          rvce_email = EXCLUDED.rvce_email,
          branch = EXCLUDED.branch,
          year = EXCLUDED.year,
          section = EXCLUDED.section,
          cgpa = EXCLUDED.cgpa,
          average_el_marks = EXCLUDED.average_el_marks,
          programming_languages = EXCLUDED.programming_languages,
          tech_skills = EXCLUDED.tech_skills,
          domain_interests = EXCLUDED.domain_interests,
          past_projects = EXCLUDED.past_projects,
          cluster_id = EXCLUDED.cluster_id,
          cluster_name = EXCLUDED.cluster_name,
          projection_x = EXCLUDED.projection_x,
          projection_y = EXCLUDED.projection_y;
      `, [
        s.usn, s.name, s.rvce_email, defaultPasswordHash, s.branch, s.year, s.section,
        s.cgpa, s.average_el_marks, s.gender, s.residence,
        s.project_completion_approach, s.commitment_preference,
        s.availability_hours_per_week, s.preferred_team_size,
        s.programming_languages, s.tech_skills, s.domain_interests, s.academic_interests,
        JSON.stringify(s.past_projects), s.hackathon_participation_count, s.hackathon_achievement_level,
        s.github_url, s.linkedin_url, s.bio, s.is_looking_for_teammates, true,
        s.cluster_id, s.cluster_name, s.projection_x, s.projection_y
      ]);

      // Upsert into users table for auth
      await client.query(`
        INSERT INTO users (user_type, user_id, password_hash)
        VALUES ('student', $1, $2)
        ON CONFLICT (user_type, user_id) DO UPDATE SET password_hash = EXCLUDED.password_hash;
      `, [s.usn, defaultPasswordHash]);
    }

    console.log(`Seeded ${studentsData.length} students into CampusConnect.`);

    // 3. Seed Student-Led Projects
    const projectsData = [
      {
        title: "Autonomous Drone Visual Inspection System",
        description: "An end-to-end aerial drone pipeline utilizing edge AI and onboard YOLO inference for detecting structural micro-cracks in RVCE campus buildings and bridge joints.",
        problem_statement: "Manual structural inspection is hazardous, slow, and lacks millimeter-level historical defect tracking.",
        objectives: ["Deploy real-time crack segmentation on Jetson Nano", "Build automated flight waypoint mission planner", "Store geospatial defect reports in PostgreSQL"],
        domain: "AI/ML",
        tech_stack: ["PyTorch", "ROS2", "Python", "FastAPI", "OpenCV", "Docker"],
        required_skills: ["Computer Vision", "ROS", "Edge AI", "FastAPI"],
        difficulty: "Advanced",
        status: "open",
        owner_id: "1RV23CS001", // Riya Sharma
        team_members: JSON.stringify(["1RV23CS001"]),
        open_positions: 2,
        github_url: "https://github.com/campusconnect/drone-vision-inspect",
        deployment_url: "https://drone-inspect.rvce.ac.in",
        documentation_url: "https://docs.drone-inspect.rvce.ac.in"
      },
      {
        title: "OmniCampus RAG Knowledge Assistant",
        description: "Multi-agent conversational knowledge engine answering questions about course syllabi, exam schedules, faculty research, and library catalog using vector search and verified citations.",
        problem_statement: "Students waste hours searching across disparate portals, PDFs, and circular notices.",
        objectives: ["Ingest 500+ departmental curriculum docs", "Provide sub-second citation-grounded answers", "Build modern chat UI with voice input"],
        domain: "Generative AI & NLP",
        tech_stack: ["Next.js", "Python", "LangChain", "pgvector", "Tailwind CSS", "FastAPI"],
        required_skills: ["Next.js", "Tailwind CSS", "LangChain", "Vector Databases"],
        difficulty: "Intermediate",
        status: "open",
        owner_id: "1RV23AI007", // Aditya Verma
        team_members: JSON.stringify(["1RV23AI007", "1RV23CS120"]),
        open_positions: 2,
        github_url: "https://github.com/campusconnect/omnicampus-rag",
        deployment_url: "https://omnicampus.rvce.ac.in",
        documentation_url: "https://docs.omnicampus.rvce.ac.in"
      },
      {
        title: "Zero-Trust Campus Zero-Day Vulnerability Sentinel",
        description: "Continuous automated security scanner auditing exposed college lab ports, vulnerable IoT subnets, and misconfigured Docker daemons across campus networks.",
        problem_statement: "Academic lab hardware frequently runs outdated firmware vulnerable to lateral network exploitation.",
        objectives: ["Run non-intrusive port auditing with Scapy", "Generate automated CVSS threat mitigation briefs", "Design admin SOC alerting dashboard"],
        domain: "Cybersecurity",
        tech_stack: ["Python", "Go", "Docker", "PostgreSQL", "React", "Linux"],
        required_skills: ["Penetration Testing", "Network Security", "Go", "Docker"],
        difficulty: "Advanced",
        status: "open",
        owner_id: "1RV23CY018", // Karthik Nambiar
        team_members: JSON.stringify(["1RV23CY018", "1RV23CY033"]),
        open_positions: 2,
        github_url: "https://github.com/campusconnect/campus-sentinel",
        deployment_url: "",
        documentation_url: "https://docs.campus-sentinel.rvce.ac.in"
      },
      {
        title: "Smart Solar EV Charging Station Controller",
        description: "Hardware-software integrated prototype managing campus solar charging points with dynamic load balancing, battery health monitoring, and slot reservations.",
        problem_statement: "EV adoption on campus causes transformer peak overloads during morning lecture hours.",
        objectives: ["Implement dynamic PWM current throttling via ESP32", "Calculate real-time battery degradation metrics", "Develop student reservation mobile app"],
        domain: "IoT & Embedded",
        tech_stack: ["Embedded C", "ESP32", "MQTT", "Node.js", "Flutter", "Firebase"],
        required_skills: ["Embedded C", "IoT", "Flutter", "Power Electronics"],
        difficulty: "Intermediate",
        status: "open",
        owner_id: "1RV23EC031", // Sneha Hegde
        team_members: JSON.stringify(["1RV23EC031", "1RV23EE012"]),
        open_positions: 1,
        github_url: "https://github.com/campusconnect/solar-ev-charge",
        deployment_url: "",
        documentation_url: ""
      },
      {
        title: "Decentralized Academic Credentials & Verifiable Badges",
        description: "Zero-knowledge verifiable credential system allowing RVCE graduates to cryptographically prove CGPA and skill certifications without revealing confidential transcripts.",
        problem_statement: "Background verification agencies take 2-3 weeks to manually verify university degree certificates.",
        objectives: ["Deploy Solidity smart contracts on Polygon", "Implement Circom ZK-SNARK proofs for grade range verification", "Provide QR-code instant employer validation"],
        domain: "Blockchain",
        tech_stack: ["Solidity", "Hardhat", "TypeScript", "Next.js", "IPFS", "Ethers.js"],
        required_skills: ["Smart Contracts", "Solidity", "Next.js", "Web3.js"],
        difficulty: "Advanced",
        status: "open",
        owner_id: "1RV23CS089", // Vikram Sengupta
        team_members: JSON.stringify(["1RV23CS089"]),
        open_positions: 3,
        github_url: "https://github.com/campusconnect/zk-credentials",
        deployment_url: "https://zk-credentials.rvce.ac.in",
        documentation_url: ""
      },
      {
        title: "Multi-Modal Clinical Diagnosis Assistant",
        description: "Healthcare AI platform combining chest X-ray deep learning models with patient electronic health records (EHR) to provide differential diagnosis recommendations.",
        problem_statement: "Rural clinics experience high patient backlogs and lack access to specialist radiologist consultations.",
        objectives: ["Train ensemble ResNet and DenseNet vision models", "Provide Grad-CAM saliency heatmaps explaining model decisions", "Build HIPAA-compliant local database"],
        domain: "AI/ML",
        tech_stack: ["PyTorch", "Python", "FastAPI", "React", "Docker", "Tailwind CSS"],
        required_skills: ["PyTorch", "FastAPI", "React", "Data Analytics"],
        difficulty: "Advanced",
        status: "in_progress",
        owner_id: "1RV23AI022", // Tanvi Deshmukh
        team_members: JSON.stringify(["1RV23AI022", "1RV23DS011"]),
        open_positions: 1,
        github_url: "https://github.com/campusconnect/clinica-ai",
        deployment_url: "https://clinica.rvce.ac.in",
        documentation_url: ""
      }
    ];

    for (const p of projectsData) {
      await client.query(`
        INSERT INTO projects (
          title, description, problem_statement, objectives,
          domain, tech_stack, required_skills, difficulty, status,
          owner_id, team_members, open_positions, github_url, deployment_url, documentation_url
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15);
      `, [
        p.title, p.description, p.problem_statement, p.objectives,
        p.domain, p.tech_stack, p.required_skills, p.difficulty, p.status,
        p.owner_id, p.team_members, p.open_positions, p.github_url, p.deployment_url, p.documentation_url
      ]);
    }

    console.log(`Seeded ${projectsData.length} projects.`);

    // 4. Seed Diverse Real-World Opportunities
    const opportunitiesData = [
      {
        title: "Smart India Hackathon (SIH) 2026 - Hardware & Software Edition",
        type: "hackathon",
        organization: "Ministry of Education Innovation Cell, Govt of India",
        description: "India's premier nationwide hackathon challenging student teams to innovate solutions for government ministries and industry problem statements.",
        eligibility: "Teams of 6 students with at least 1 female team member; 2nd to 4th year undergraduate engineering.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "EEE", "ME", "CY", "AIDS"],
        eligible_years: [2, 3, 4],
        required_skills: ["Python", "Full Stack Development", "IoT", "AI/ML", "Cloud Computing"],
        domains: ["AI/ML", "IoT", "Cybersecurity", "Web Development", "Smart Cities"],
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days ahead
        application_link: "https://sih.gov.in",
        location: "National Nodal Centers / Hybrid",
        stipend_or_prize: "₹1,00,000 per problem statement prize"
      },
      {
        title: "Google Summer of Code (GSoC) 2026",
        type: "internship",
        organization: "Google Open Source",
        description: "Global open-source development fellowship connecting post-secondary students with open source organizations for 12+ week mentored coding projects.",
        eligibility: "Enrolled college students or open source beginners aged 18+.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "CY", "AIDS"],
        eligible_years: [1, 2, 3, 4],
        required_skills: ["Git", "C++", "Python", "Rust", "Go", "Open Source"],
        domains: ["Software Development", "Operating Systems", "Cloud Computing", "AI/ML"],
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        application_link: "https://summerofcode.withgoogle.com",
        location: "100% Remote / Global",
        stipend_or_prize: "$1,500 - $3,000 USD Stipend"
      },
      {
        title: "IISc Computational Intelligence Summer Research Fellowship",
        type: "research_program",
        organization: "Indian Institute of Science (IISc), Bangalore",
        description: "Two-month intensive research fellowship at the Department of Computational and Data Sciences (CDS) working on Generative AI and Geometric Deep Learning.",
        eligibility: "3rd year BE/BTech students with CGPA >= 8.5 and demonstrated research aptitude.",
        eligible_branches: ["CSE", "AIML", "ISE", "AIDS"],
        eligible_years: [3],
        required_skills: ["PyTorch", "Linear Algebra", "Mathematical Modeling", "Research Writing"],
        domains: ["AI/ML", "Deep Learning", "Mathematics"],
        deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        application_link: "https://cds.iisc.ac.in/fellowship2026",
        location: "IISc Campus, Bangalore",
        stipend_or_prize: "₹15,000/month + Campus Accommodation"
      },
      {
        title: "ETHIndia 2026 - Asia's Largest Web3 Hackathon",
        type: "hackathon",
        organization: "Devfolio & Ethereum Foundation",
        description: "36-hour hackathon bringing together 1,500+ builders to create decentralized applications, ZK rollups, and DeFi protocols on Ethereum.",
        eligibility: "All undergraduate students; individual or team applications up to 4 members.",
        eligible_branches: ["CSE", "AIML", "ISE", "CY"],
        eligible_years: [2, 3, 4],
        required_skills: ["Solidity", "TypeScript", "Next.js", "Web3.js", "Cryptography"],
        domains: ["Blockchain", "Web3", "Cybersecurity", "FinTech"],
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        application_link: "https://ethindia.co",
        location: "KTPO, Whitefield, Bengaluru",
        stipend_or_prize: "$100,000+ Track Bounties & Grants"
      },
      {
        title: "ICPC Asia Regional Onsite Programming Championship",
        type: "coding_competition",
        organization: "International Collegiate Programming Contest",
        description: "The premier global competitive programming contest for university students testing algorithmic problem-solving and optimization.",
        eligibility: "Teams of 3 students from the same university.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "EEE"],
        eligible_years: [1, 2, 3, 4],
        required_skills: ["C++", "Data Structures", "Algorithms", "Graph Theory", "Dynamic Programming"],
        domains: ["Competitive Programming", "Algorithms"],
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        application_link: "https://icpc.global",
        location: "Amritapuri / Bengaluru Onsite",
        stipend_or_prize: "World Finals Qualification & Cash Awards"
      },
      {
        title: "Bangalore Tech Summit (BTS) Student Innovation Challenge",
        type: "innovation_challenge",
        organization: "Dept. of Electronics, IT & Bt, Govt of Karnataka",
        description: "State-wide exhibition and competition for engineering students to demonstrate working deep-tech prototypes to venture capitalists and industry leaders.",
        eligibility: "Pre-final and final year engineering teams with functioning hardware/software prototype.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "ME", "EEE", "CY", "AIDS"],
        eligible_years: [3, 4],
        required_skills: ["Prototyping", "Pitching", "IoT", "AI/ML", "Product Design"],
        domains: ["AI/ML", "IoT", "Healthcare AI", "Sustainability"],
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        application_link: "https://bangaloretechsummit.com/innovation",
        location: "Bangalore Palace, Bengaluru",
        stipend_or_prize: "₹5,00,000 Grant Fund & Seed Incubation"
      },
      {
        title: "NVIDIA Deep Learning Institute Hands-On Workshop: LLM Agents",
        type: "workshop",
        organization: "NVIDIA Developer Program & RVCE Center of Excellence",
        description: "Official hands-on workshop covering high-throughput LLM inference with TensorRT-LLM and building multi-agent pipelines with LangChain and NeMo Guardrails.",
        eligibility: "All engineering students interested in AI/ML; limited to 80 seats.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "AIDS"],
        eligible_years: [2, 3, 4],
        required_skills: ["Python", "PyTorch", "Basic NLP"],
        domains: ["AI/ML", "Generative AI", "NLP"],
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        application_link: "https://rvce.edu.in/coe-ai-nvidia-workshop",
        location: "RVCE ISE Seminar Hall / Virtual",
        stipend_or_prize: "Official NVIDIA DLI Certificate of Competency"
      },
      {
        title: "Grace Hopper Celebration India (GHCI) Student Scholarship",
        type: "scholarship",
        organization: "AnitaB.org India",
        description: "Prestigious scholarship covering full registration, travel, and mentorship for female engineering students to attend Asia's largest gathering of women technologists.",
        eligibility: "Female students enrolled in undergraduate computing degrees with CGPA >= 8.0.",
        eligible_branches: ["CSE", "AIML", "ISE", "ECE", "CY", "AIDS"],
        eligible_years: [2, 3, 4],
        required_skills: ["Academic Excellence", "Leadership", "Technical Projects"],
        domains: ["Software Engineering", "AI/ML", "Diversity in Tech"],
        deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        application_link: "https://ghcindia.anitab.org",
        location: "BIEC, Bengaluru",
        stipend_or_prize: "Full Conference Grant, 1:1 Industry Mentorship"
      }
    ];

    for (const opp of opportunitiesData) {
      await client.query(`
        INSERT INTO opportunities (
          title, type, organization, description, eligibility,
          eligible_branches, eligible_years, required_skills, domains,
          deadline, application_link, location, stipend_or_prize
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13);
      `, [
        opp.title, opp.type, opp.organization, opp.description, opp.eligibility,
        opp.eligible_branches, opp.eligible_years, opp.required_skills, opp.domains,
        opp.deadline, opp.application_link, opp.location, opp.stipend_or_prize
      ]);
    }

    console.log(`Seeded ${opportunitiesData.length} opportunities.`);

    // 5. Seed Student Clusters
    const clustersData = [
      {
        cluster_id: 1,
        name: "Computer Vision & Edge AI",
        dominant_domain: "AI/ML",
        dominant_skills: ["Computer Vision", "PyTorch", "TensorFlow", "OpenCV", "Edge AI", "FastAPI"],
        student_count: 5,
        avg_cgpa: 9.15,
        seeking_collaborators_count: 5,
        description: "Students actively applying deep convolutional networks, transformer vision architectures, and real-time object detection models to autonomous systems, drone inspection, and biomedical imaging.",
        projection_x: 17.5,
        projection_y: 20.0
      },
      {
        cluster_id: 2,
        name: "Cloud, DevOps & Systems",
        dominant_domain: "Cloud Computing",
        dominant_skills: ["Kubernetes", "Docker", "Go", "Distributed Systems", "gRPC", "PostgreSQL"],
        student_count: 4,
        avg_cgpa: 8.78,
        seeking_collaborators_count: 4,
        description: "Engineers specializing in scalable infrastructure, microservice orchestration, resilient distributed consensus, and production deployment automation.",
        projection_x: -16.0,
        projection_y: 13.5
      },
      {
        cluster_id: 3,
        name: "Generative AI & NLP",
        dominant_domain: "AI/ML",
        dominant_skills: ["Hugging Face", "LLMs", "LangChain", "Vector Databases", "Python", "FastAPI"],
        student_count: 4,
        avg_cgpa: 9.12,
        seeking_collaborators_count: 4,
        description: "Enthusiasts building retrieval-augmented generation (RAG) agents, domain-specific fine-tuning pipelines, and semantic knowledge retrieval systems.",
        projection_x: 22.8,
        projection_y: 10.4
      },
      {
        cluster_id: 4,
        name: "Full Stack & Modern Web",
        dominant_domain: "Web Development",
        dominant_skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Figma", "UI/UX"],
        student_count: 5,
        avg_cgpa: 8.95,
        seeking_collaborators_count: 4,
        description: "Frontend and full-stack architects with keen design sensibilities, focused on reactive web frameworks, design systems, and seamless user experiences.",
        projection_x: -10.4,
        projection_y: -19.0
      },
      {
        cluster_id: 5,
        name: "Cybersecurity & Cryptography",
        dominant_domain: "Cybersecurity",
        dominant_skills: ["Penetration Testing", "Network Security", "Cryptography", "Linux Kernel", "Wireshark", "Threat Hunting"],
        student_count: 3,
        avg_cgpa: 8.90,
        seeking_collaborators_count: 3,
        description: "Defensive and offensive security researchers analyzing network protocols, zero-knowledge proofs, vulnerability fuzzing, and cloud compliance.",
        projection_x: -23.7,
        projection_y: -6.4
      },
      {
        cluster_id: 6,
        name: "IoT, TinyML & Embedded",
        dominant_domain: "IoT",
        dominant_skills: ["Embedded C", "ESP32", "Arduino", "TinyML", "ROS", "Sensors", "CAD"],
        student_count: 4,
        avg_cgpa: 8.51,
        seeking_collaborators_count: 4,
        description: "Hardware-software co-designers bridging sensors, robotics, microcontrollers, and low-power machine learning models for physical world automation.",
        projection_x: 4.8,
        projection_y: -24.5
      },
      {
        cluster_id: 7,
        name: "Blockchain & Decentralized Tech",
        dominant_domain: "Blockchain",
        dominant_skills: ["Solidity", "Rust", "Smart Contracts", "Web3.js", "Ethereum", "IPFS"],
        student_count: 2,
        avg_cgpa: 8.52,
        seeking_collaborators_count: 2,
        description: "Decentralized architecture developers engineering EVM smart contracts, token standards, verifiable credentials, and peer-to-peer applications.",
        projection_x: -20.1,
        projection_y: -1.2
      },
      {
        cluster_id: 8,
        name: "Data Science & Big Data Analytics",
        dominant_domain: "Data Science",
        dominant_skills: ["Spark", "Kafka", "Data Pipeline", "Tableau", "Airflow", "Scikit-Learn", "Pandas"],
        student_count: 3,
        avg_cgpa: 9.10,
        seeking_collaborators_count: 3,
        description: "Data specialists building distributed batch and stream processing pipelines, exploratory statistical models, and predictive business intelligence.",
        projection_x: 10.5,
        projection_y: 5.3
      }
    ];

    for (const c of clustersData) {
      await client.query(`
        INSERT INTO student_clusters (
          cluster_id, name, dominant_domain, dominant_skills,
          student_count, avg_cgpa, seeking_collaborators_count,
          description, projection_x, projection_y
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (cluster_id) DO UPDATE SET
          name = EXCLUDED.name,
          dominant_domain = EXCLUDED.dominant_domain,
          dominant_skills = EXCLUDED.dominant_skills,
          student_count = EXCLUDED.student_count,
          avg_cgpa = EXCLUDED.avg_cgpa,
          seeking_collaborators_count = EXCLUDED.seeking_collaborators_count,
          description = EXCLUDED.description,
          projection_x = EXCLUDED.projection_x,
          projection_y = EXCLUDED.projection_y;
      `, [
        c.cluster_id, c.name, c.dominant_domain, c.dominant_skills,
        c.student_count, c.avg_cgpa, c.seeking_collaborators_count,
        c.description, c.projection_x, c.projection_y
      ]);
    }

    console.log(`Seeded ${clustersData.length} interest clusters.`);

    // 6. Seed Collaboration Requests
    await client.query(`
      INSERT INTO collaboration_requests (
        sender_usn, receiver_usn, project_id, type, message, status, compatibility_score
      )
      VALUES
        ('1RV23CS015', '1RV23CS001', 1, 'teammate_invite', 'Hey Riya! I noticed your Drone Vision project needs backend and deployment help. I can build the scalable streaming backend in Go & Docker.', 'pending', 91.5),
        ('1RV23IS042', '1RV23AI007', 2, 'project_join_request', 'Hi Aditya, I would love to build the responsive Next.js frontend with Tailwind and citations drawer for OmniCampus RAG.', 'accepted', 94.0),
        ('1RV23EE012', '1RV23EC031', 4, 'project_join_request', 'Hey Sneha! I have experience with battery thermal monitoring and power electronics, great fit for the solar EV station.', 'accepted', 89.0),
        ('1RV23CY033', '1RV23CY018', 3, 'teammate_invite', 'Let us team up for SIH 2026 under the Cybersecurity domain. Our skill sets cover network defense and cloud audits.', 'pending', 93.5);
    `);

    // 7. Seed Campus Announcements
    await client.query(`
      INSERT INTO campus_announcements (title, content, category)
      VALUES
        ('CampusConnect 2.0 Launched!', 'Welcome to CampusConnect, the intelligent AI-powered academic and technical collaboration platform at RVCE.', 'platform'),
        ('Smart India Hackathon (SIH) 2026 Registrations Open', 'Form teams of 6 with at least one female teammate. Use CampusConnect matchmaking to find complementary teammates!', 'hackathons'),
        ('Google Summer of Code (GSoC) 2026 Orientation', 'Join the RVCE Open Source community session this Saturday at 4 PM in the ISE Seminar Hall.', 'workshops');
    `);

    // 8. Seed Recent Activities
    await client.query(`
      INSERT INTO student_activities (student_usn, action_type, description)
      VALUES
        ('1RV23CS001', 'project_created', 'Created project: Autonomous Drone Visual Inspection System'),
        ('1RV23AI007', 'collaboration_accepted', 'Accepted collaboration request from Ananya Pai for OmniCampus RAG'),
        ('1RV23CS015', 'match_viewed', 'Viewed high-compatibility match: Riya Sharma (91.5% Compatibility)'),
        ('1RV23CY018', 'opportunity_saved', 'Bookmarked opportunity: SIH 2026 - Hardware & Software Edition');
    `);

    console.log("Seeding completed successfully for campusconnect_db!");
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
