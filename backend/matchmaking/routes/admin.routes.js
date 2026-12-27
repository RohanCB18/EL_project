import express from "express";
import pool from "../../config/db.js";
import { AiIntelligenceService } from "../services/aiIntelligence.service.js";
import { runSimulation } from "../services/simulationLab.js";

const router = express.Router();

router.get("/simulation", async (req, res) => {
  try {
    const simulation = await runSimulation(req.query.scenario ?? "hybrid", req.query.embedding === "gemini");
    if (!simulation) return res.status(400).json({ error: "Unknown simulation profile" });
    return res.json(simulation);
  } catch (error) {
    console.error("Simulation error:", error.message);
    return res.status(500).json({ error: "Could not run the simulation" });
  }
});

/**
 * GET /api/admin/overview
 * Comprehensive campus-wide metrics & distribution
 */
router.get("/overview", async (req, res) => {
  try {
    const studentsRes = await pool.query(`
      SELECT
        count(*) as total_students,
        count(*) FILTER (WHERE is_visible_for_matching = true) as active_students,
        count(*) FILTER (WHERE is_looking_for_teammates = true) as looking_for_teammates,
        avg(cgpa) as avg_cgpa,
        avg(average_el_marks) as avg_el_marks,
        count(*) FILTER (WHERE array_length(tech_skills, 1) >= 3 AND bio IS NOT NULL AND (github_url IS NOT NULL OR linkedin_url IS NOT NULL)) as complete_profiles
      FROM students;
    `);

    const projectsRes = await pool.query(`
      SELECT
        count(*) as total_projects,
        count(*) FILTER (WHERE status = 'open') as open_projects,
        count(*) FILTER (WHERE status = 'in_progress') as in_progress_projects,
        count(*) FILTER (WHERE status = 'completed') as completed_projects,
        sum(open_positions) as total_unfilled_positions
      FROM projects;
    `);

    const oppsRes = await pool.query(`
      SELECT
        count(*) as total_opportunities,
        count(*) FILTER (WHERE deadline >= NOW() OR deadline IS NULL) as active_opportunities
      FROM opportunities;
    `);

    const collabsRes = await pool.query(`
      SELECT
        count(*) as total_requests,
        count(*) FILTER (WHERE status = 'accepted') as active_collaborations,
        count(*) FILTER (WHERE status = 'pending') as pending_requests
      FROM collaboration_requests;
    `);

    const skillAnalytics = await AiIntelligenceService.getCampusSkillAnalytics();

    // Branch breakdown
    const branchRes = await pool.query(`
      SELECT branch, count(*) as count, avg(cgpa) as avg_cgpa
      FROM students
      WHERE branch IS NOT NULL
      GROUP BY branch
      ORDER BY count DESC;
    `);

    // Year breakdown
    const yearRes = await pool.query(`
      SELECT year, count(*) as count
      FROM students
      WHERE year IS NOT NULL
      GROUP BY year
      ORDER BY year ASC;
    `);

    const st = studentsRes.rows[0];
    const pr = projectsRes.rows[0];
    const op = oppsRes.rows[0];
    const cl = collabsRes.rows[0];

    const totalStudents = parseInt(st.total_students, 10) || 0;
    const completeProfiles = parseInt(st.complete_profiles, 10) || 0;
    const profileCompletionRate = totalStudents > 0 ? Math.round((completeProfiles / totalStudents) * 100) : 0;

    return res.json({
      metrics: {
        total_registered_students: totalStudents,
        active_students: parseInt(st.active_students, 10) || 0,
        students_seeking_teammates: parseInt(st.looking_for_teammates, 10) || 0,
        profile_completion_rate: profileCompletionRate,
        total_projects: parseInt(pr.total_projects, 10) || 0,
        open_projects: parseInt(pr.open_projects, 10) || 0,
        total_unfilled_positions: parseInt(pr.total_unfilled_positions, 10) || 0,
        total_opportunities: parseInt(op.total_opportunities, 10) || 0,
        active_collaborations: parseInt(cl.active_collaborations, 10) || 0,
        pending_collaboration_requests: parseInt(cl.pending_requests, 10) || 0,
        average_cgpa: parseFloat(st.avg_cgpa || 0).toFixed(2),
        average_el_marks: parseFloat(st.avg_el_marks || 0).toFixed(1)
      },
      branch_distribution: branchRes.rows,
      year_distribution: yearRes.rows,
      popular_domains: skillAnalytics.top_domains,
      popular_skills: skillAnalytics.top_skills
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    res.status(500).json({ error: "Failed to fetch admin overview" });
  }
});

/**
 * GET /api/admin/clusters
 * Fetch AI interest clusters with 2D projections and members
 */
router.get("/clusters", async (req, res) => {
  try {
    const result = await AiIntelligenceService.computeStudentClusters(6);
    return res.json({
      ...result,
      total_clusters: result.clusters.length
    });
  } catch (err) {
    console.error("Fetch clusters error:", err);
    res.status(500).json({ error: "Failed to fetch student clusters" });
  }
});

/**
 * POST /api/admin/recluster
 * Recompute unsupervised student clusters
 */
router.post("/recluster", async (req, res) => {
  try {
    const k = Number(req.body?.k ?? 6);
    if (!Number.isSafeInteger(k) || k < 1) {
      return res.status(400).json({ error: "Cluster count must be a positive integer" });
    }
    const result = await AiIntelligenceService.computeStudentClusters(k);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error("Recluster error:", err);
    res.status(500).json({ error: "Failed to recluster students" });
  }
});

/**
 * POST /api/admin/form-teams
 * Intelligent Student Group Formation
 */
router.post("/form-teams", async (req, res) => {
  try {
    const { domain, teamSize, requiredSkills, branchRestrictions, yearRestrictions, minCompatibility } = req.body;
    const result = await AiIntelligenceService.formIntelligentGroups({
      domain,
      teamSize: teamSize ? parseInt(teamSize, 10) : 4,
      requiredSkills: requiredSkills || [],
      branchRestrictions: branchRestrictions || [],
      yearRestrictions: yearRestrictions || [],
      minCompatibility: minCompatibility ? parseFloat(minCompatibility) : 70
    });
    return res.json(result);
  } catch (err) {
    console.error("Group formation error:", err);
    res.status(500).json({ error: "Failed to generate teams" });
  }
});

/**
 * POST /api/admin/save-team
 * Save or finalize generated student group
 */
router.post("/save-team", async (req, res) => {
  try {
    const { team_name, domain, members, skill_coverage, compatibility_score, rationale } = req.body;
    const query = `
      INSERT INTO generated_teams (
        team_name, domain, members, skill_coverage, compatibility_score, rationale, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'finalized')
      RETURNING *;
    `;
    const values = [
      team_name,
      domain,
      JSON.stringify(members),
      skill_coverage || [],
      compatibility_score || 85.0,
      rationale || null
    ];
    const { rows } = await pool.query(query, values);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Save team error:", err);
    res.status(500).json({ error: "Failed to save team" });
  }
});

/**
 * GET /api/admin/saved-teams
 */
router.get("/saved-teams", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM generated_teams ORDER BY created_at DESC`);
    return res.json(rows);
  } catch (err) {
    console.error("Get saved teams error:", err);
    res.status(500).json({ error: "Failed to fetch saved teams" });
  }
});

/**
 * GET /api/admin/skill-analytics
 */
router.get("/skill-analytics", async (req, res) => {
  try {
    const analytics = await AiIntelligenceService.getCampusSkillAnalytics();
    return res.json(analytics);
  } catch (err) {
    console.error("Skill analytics error:", err);
    res.status(500).json({ error: "Failed to fetch skill analytics" });
  }
});

/**
 * GET /api/admin/ecosystem-analytics
 */
router.get("/ecosystem-analytics", async (req, res) => {
  try {
    // Project ecosystem analytics
    const domainProjects = await pool.query(`
      SELECT domain, count(*) as count, count(*) FILTER (WHERE status = 'open') as open_count
      FROM projects
      GROUP BY domain
      ORDER BY count DESC;
    `);

    const statusBreakdown = await pool.query(`
      SELECT status, count(*) as count
      FROM projects
      GROUP BY status;
    `);

    const unfilledProjects = await pool.query(`
      SELECT p.*, s.name as owner_name, s.branch as owner_branch
      FROM projects p
      LEFT JOIN students s ON p.owner_id = s.usn
      WHERE p.open_positions > 0 AND p.status = 'open'
      ORDER BY p.open_positions DESC
      LIMIT 6;
    `);

    // Opportunity analytics
    const oppTypes = await pool.query(`
      SELECT type, count(*) as count
      FROM opportunities
      GROUP BY type
      ORDER BY count DESC;
    `);

    const upcomingOpps = await pool.query(`
      SELECT *
      FROM opportunities
      WHERE deadline >= NOW()
      ORDER BY deadline ASC
      LIMIT 6;
    `);

    return res.json({
      projects_by_domain: domainProjects.rows,
      projects_by_status: statusBreakdown.rows,
      projects_needing_teammates: unfilledProjects.rows,
      opportunities_by_type: oppTypes.rows,
      upcoming_opportunities: upcomingOpps.rows
    });
  } catch (err) {
    console.error("Ecosystem analytics error:", err);
    res.status(500).json({ error: "Failed to fetch ecosystem analytics" });
  }
});

/**
 * GET /api/admin/ai-insights
 */
router.get("/ai-insights", async (req, res) => {
  try {
    const insightsData = await AiIntelligenceService.getCampusAiInsights();
    return res.json(insightsData);
  } catch (err) {
    console.error("AI insights error:", err);
    res.status(500).json({ error: "Failed to fetch AI campus insights" });
  }
});

/**
 * GET /api/admin/emerging-communities
 */
router.get("/emerging-communities", async (req, res) => {
  try {
    const communities = [
      {
        id: "comm-1",
        name: "Edge AI & Autonomous Systems Guild",
        lead_domain: "AI/ML + IoT",
        candidate_count: 7,
        confidence_score: 92.4,
        description: "Convergence of Computer Vision specialists and Embedded Hardware engineers building drone and rover SLAM prototypes.",
        key_members: ["Riya Sharma (CSE)", "Sneha Hegde (ECE)", "Harsh Vardhan (AIML)", "Siya Nair (ME)"],
        suggested_action: "Sanction robotics lab space and provide Jetson Orin compute nodes."
      },
      {
        id: "comm-2",
        name: "Decentralized Trust & Zero-Knowledge Lab",
        lead_domain: "Blockchain + Cybersecurity",
        candidate_count: 5,
        confidence_score: 88.0,
        description: "Cross-departmental collaboration between Cryptography researchers and Smart Contract engineers building verifiable academic credential rollups.",
        key_members: ["Vikram Sengupta (CSE)", "Karthik Nambiar (CY)", "Deepa Menon (CY)"],
        suggested_action: "Sponsor collegiate delegation to ETHIndia 2026."
      },
      {
        id: "comm-3",
        name: "Bio-Informatics & Clinical AI Study Circle",
        lead_domain: "Healthcare AI + Big Data",
        candidate_count: 4,
        confidence_score: 85.5,
        description: "Students working on deep learning for ophthalmology scans, genomics analysis, and clinical streaming analytics.",
        key_members: ["Tanvi Deshmukh (AIML)", "Meera Kulkarni (AIDS)"],
        suggested_action: "Establish academic linkage with Bangalore Medical College & Research Institute."
      }
    ];

    const bridgeStudents = await AiIntelligenceService.getCrossClusterBridgeStudents();
    return res.json({ communities, bridge_students: bridgeStudents });
  } catch (err) {
    console.error("Emerging communities error:", err);
    res.status(500).json({ error: "Failed to fetch emerging communities" });
  }
});

/**
 * GET /api/admin/students
 * Manage and search all student profiles
 */
router.get("/students", async (req, res) => {
  try {
    const { branch, year, search, looking_for_teammates } = req.query;
    let query = `SELECT * FROM students WHERE 1=1`;
    const params = [];

    if (branch) {
      params.push(branch);
      query += ` AND branch = $${params.length}`;
    }
    if (year) {
      params.push(parseInt(year, 10));
      query += ` AND year = $${params.length}`;
    }
    if (looking_for_teammates !== undefined) {
      params.push(looking_for_teammates === "true");
      query += ` AND is_looking_for_teammates = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      query += ` AND (name ILIKE $${params.length} OR usn ILIKE $${params.length} OR array_to_string(tech_skills, ',') ILIKE $${params.length} OR array_to_string(domain_interests, ',') ILIKE $${params.length})`;
    }

    query += ` ORDER BY name ASC`;
    const { rows } = await pool.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error("Admin student list error:", err);
    res.status(500).json({ error: "Failed to fetch students" });
  }
});

/**
 * Announcements
 */
router.get("/announcements", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM campus_announcements ORDER BY created_at DESC`);
    return res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});

router.post("/announcements", async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const query = `
      INSERT INTO campus_announcements (title, content, category)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [title, content, category || "general"]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to create announcement" });
  }
});

export default router;
