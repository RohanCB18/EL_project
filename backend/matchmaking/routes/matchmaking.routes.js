import express from "express";
import pool from "../../config/db.js";
import { AiIntelligenceService } from "../services/aiIntelligence.service.js";
import { StudentModel } from "../models/Student.model.js";

const router = express.Router();

/**
 * GET /api/matchmaking/dashboard/:usn
 * Aggregated Student Dashboard Data
 */
router.get("/dashboard/:usn", async (req, res) => {
  try {
    const { usn } = req.params;
    const student = await StudentModel.findByUSN(usn);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    // 1. Calculate profile completion %
    let filledFields = 0;
    const totalFields = 10;
    if (student.name) filledFields++;
    if (student.branch && student.year) filledFields++;
    if (student.cgpa) filledFields++;
    if (student.average_el_marks) filledFields++;
    if (student.programming_languages && student.programming_languages.length > 0) filledFields++;
    if (student.tech_skills && student.tech_skills.length > 0) filledFields++;
    if (student.domain_interests && student.domain_interests.length > 0) filledFields++;
    if (student.bio) filledFields++;
    if (student.github_url || student.linkedin_url) filledFields++;
    if (student.past_projects && Array.isArray(student.past_projects) && student.past_projects.length > 0) filledFields++;

    const profileCompletionPercentage = Math.round((filledFields / totalFields) * 100);

    // 2. Teammate Matches (top 4)
    const teammateMatches = await AiIntelligenceService.getStudentRecommendations(usn, { limit: 4 });

    // 3. Recommended Projects (top 3)
    const recommendedProjects = await AiIntelligenceService.getProjectRecommendations(usn, 3);

    // 4. Recommended Opportunities (top 3)
    const recommendedOpportunities = await AiIntelligenceService.getOpportunityRecommendations(usn, 3);

    // 5. Active Collaborations & Pending Requests
    const receivedRequests = await pool.query(`
      SELECT cr.*, s.name as sender_name, s.branch as sender_branch, s.year as sender_year, s.tech_skills as sender_skills,
             p.title as project_title
      FROM collaboration_requests cr
      JOIN students s ON cr.sender_usn = s.usn
      LEFT JOIN projects p ON cr.project_id = p.project_id
      WHERE cr.receiver_usn = $1
      ORDER BY cr.created_at DESC
      LIMIT 5;
    `, [usn]);

    const sentRequests = await pool.query(`
      SELECT cr.*, s.name as receiver_name, s.branch as receiver_branch, s.year as receiver_year,
             p.title as project_title
      FROM collaboration_requests cr
      JOIN students s ON cr.receiver_usn = s.usn
      LEFT JOIN projects p ON cr.project_id = p.project_id
      WHERE cr.sender_usn = $1
      ORDER BY cr.created_at DESC
      LIMIT 5;
    `, [usn]);

    const acceptedCollaborations = await pool.query(`
      SELECT cr.*, s.name as partner_name, s.branch as partner_branch, s.rvce_email as partner_email,
             p.title as project_title, p.project_id
      FROM collaboration_requests cr
      JOIN students s ON (CASE WHEN cr.sender_usn = $1 THEN cr.receiver_usn ELSE cr.sender_usn END) = s.usn
      LEFT JOIN projects p ON cr.project_id = p.project_id
      WHERE (cr.sender_usn = $1 OR cr.receiver_usn = $1) AND cr.status = 'accepted'
      ORDER BY cr.updated_at DESC
      LIMIT 6;
    `, [usn]);

    // 6. Saved items
    const savedItemsRes = await pool.query(`
      SELECT * FROM saved_items WHERE student_usn = $1 ORDER BY created_at DESC;
    `, [usn]);

    // 7. Recent activities
    const activitiesRes = await pool.query(`
      SELECT * FROM student_activities WHERE student_usn = $1 ORDER BY created_at DESC LIMIT 6;
    `, [usn]);

    // 8. Actionable Student AI Insights
    const topMatch = teammateMatches[0];
    const studentAiInsights = [
      {
        id: "ai-1",
        type: "teammate_synergy",
        title: topMatch ? `High-Synergy Match with ${topMatch.student.name}` : "Expand Your Technical Profile",
        message: topMatch
          ? `${topMatch.student.name} (${topMatch.student.branch}) shares ${topMatch.shared_skills?.slice(0, 2).join(", ")} and brings complementary strength in ${topMatch.complementary_skills?.slice(0, 2).join(", ")}.`
          : "Add more technical skills and past projects to unlock higher compatibility pairings.",
        action_text: topMatch ? "View Match" : "Complete Profile",
        action_target: topMatch ? `/teammates?highlight=${topMatch.student.usn}` : "/profile"
      },
      {
        id: "ai-2",
        type: "project_gap",
        title: recommendedProjects[0] ? `Project Opening: ${recommendedProjects[0].title}` : "Create an Academic Project",
        message: recommendedProjects[0]
          ? `Matches ${recommendedProjects[0].matching_skills?.slice(0, 2).join(", ")} with ${recommendedProjects[0].open_positions} open team slots.`
          : "Showcase your EL or capstone project to find motivated teammates.",
        action_text: recommendedProjects[0] ? "Explore Project" : "New Project",
        action_target: recommendedProjects[0] ? `/projects/${recommendedProjects[0].project_id}` : "/projects/new"
      },
      {
        id: "ai-3",
        type: "opportunity_deadline",
        title: recommendedOpportunities[0] ? `Deadline Approaching: ${recommendedOpportunities[0].title}` : "Explore Opportunities",
        message: recommendedOpportunities[0]
          ? `Closes soon for ${recommendedOpportunities[0].organization}. High alignment with your ${student.branch} curriculum.`
          : "Discover hackathons, internships, and research grants.",
        action_text: "View Opportunity",
        action_target: "/opportunities"
      }
    ];

    // 9. Charts data (skills distribution & domain interests)
    const skillsChart = (student.tech_skills || []).map(skill => ({
      name: skill,
      level: 80 + Math.floor(Math.random() * 18)
    }));

    // 10. Personalized Learning & Skill-Gap Roadmap
    const learningRoadmap = await AiIntelligenceService.getStudentLearningRoadmap(usn);

    return res.json({
      student,
      profile_completion_percentage: profileCompletionPercentage,
      teammate_matches: teammateMatches,
      recommended_projects: recommendedProjects,
      recommended_opportunities: recommendedOpportunities,
      collaborations: {
        active: acceptedCollaborations.rows,
        received_requests: receivedRequests.rows,
        sent_requests: sentRequests.rows
      },
      saved_items: savedItemsRes.rows,
      recent_activity: activitiesRes.rows,
      ai_insights: studentAiInsights,
      skills_chart: skillsChart,
      learning_roadmap: learningRoadmap
    });
  } catch (err) {
    console.error("Dashboard aggregation error:", err);
    res.status(500).json({ error: "Failed to load student dashboard" });
  }
});

/**
 * GET /api/matchmaking/teammates/:usn
 * Get ranked AI teammate recommendations with filters
 */
router.get("/teammates/:usn", async (req, res) => {
  try {
    const { usn } = req.params;
    const { branch, year, domain, min_score, limit } = req.query;

    const matches = await AiIntelligenceService.getStudentRecommendations(usn, {
      branch,
      year,
      domain,
      min_score: min_score ? parseFloat(min_score) : null,
      limit: limit ? parseInt(limit, 10) : 25
    });

    return res.json(matches);
  } catch (err) {
    console.error("Teammates match error:", err);
    res.status(500).json({ error: "Failed to find teammate recommendations" });
  }
});

/**
 * GET /api/matchmaking/explore
 * Search and explore all student profiles
 */
router.get("/explore", async (req, res) => {
  try {
    const { branch, year, search, looking_for_teammates } = req.query;
    const students = await StudentModel.findAll({
      branch,
      year,
      search,
      is_looking_for_teammates: looking_for_teammates === "true" ? true : undefined
    });
    return res.json(students);
  } catch (err) {
    console.error("Explore students error:", err);
    res.status(500).json({ error: "Failed to search student profiles" });
  }
});

/**
 * POST /api/matchmaking/request
 * Send collaboration request
 */
router.post("/request", async (req, res) => {
  try {
    const { sender_usn, receiver_usn, project_id, type, message, compatibility_score } = req.body;

    if (!sender_usn || !receiver_usn) {
      return res.status(400).json({ error: "Sender and receiver USN are required" });
    }

    const query = `
      INSERT INTO collaboration_requests (
        sender_usn, receiver_usn, project_id, type, message, compatibility_score, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [
      sender_usn,
      receiver_usn,
      project_id || null,
      type || "teammate_invite",
      message || "Would like to collaborate on academic & technical projects.",
      compatibility_score || 85.0
    ]);

    // Log activity
    await pool.query(`
      INSERT INTO student_activities (student_usn, action_type, description)
      VALUES ($1, 'request_sent', $2)
    `, [sender_usn, `Sent collaboration request to ${receiver_usn}`]);

    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Send request error:", err);
    res.status(500).json({ error: "Failed to send collaboration request" });
  }
});

/**
 * GET /api/matchmaking/requests/:usn
 * Get received and sent requests
 */
router.get("/requests/:usn", async (req, res) => {
  try {
    const { usn } = req.params;
    const received = await pool.query(`
      SELECT cr.*, s.name as sender_name, s.branch as sender_branch, s.year as sender_year, s.tech_skills as sender_skills,
             p.title as project_title
      FROM collaboration_requests cr
      JOIN students s ON cr.sender_usn = s.usn
      LEFT JOIN projects p ON cr.project_id = p.project_id
      WHERE cr.receiver_usn = $1
      ORDER BY cr.created_at DESC;
    `, [usn]);

    const sent = await pool.query(`
      SELECT cr.*, s.name as receiver_name, s.branch as receiver_branch, s.year as receiver_year,
             p.title as project_title
      FROM collaboration_requests cr
      JOIN students s ON cr.receiver_usn = s.usn
      LEFT JOIN projects p ON cr.project_id = p.project_id
      WHERE cr.sender_usn = $1
      ORDER BY cr.created_at DESC;
    `, [usn]);

    return res.json({
      received: received.rows,
      sent: sent.rows
    });
  } catch (err) {
    console.error("Fetch requests error:", err);
    res.status(500).json({ error: "Failed to fetch collaboration requests" });
  }
});

/**
 * PATCH /api/matchmaking/request/:requestId/respond
 * Accept or reject collaboration request
 */
router.patch("/request/:requestId/respond", async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'accepted' or 'rejected'" });
    }

    const { rows } = await pool.query(`
      UPDATE collaboration_requests
      SET status = $1, updated_at = NOW()
      WHERE request_id = $2
      RETURNING *;
    `, [status, requestId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Request not found" });
    }

    const request = rows[0];

    // If accepted and tied to a project, add to project team members
    if (status === "accepted" && request.project_id) {
      const projRes = await pool.query(`SELECT team_members, open_positions FROM projects WHERE project_id = $1`, [request.project_id]);
      if (projRes.rows[0]) {
        let members = Array.isArray(projRes.rows[0].team_members) ? projRes.rows[0].team_members : [];
        if (!members.includes(request.sender_usn)) {
          members.push(request.sender_usn);
          const newOpen = Math.max(0, (projRes.rows[0].open_positions || 1) - 1);
          await pool.query(
            `UPDATE projects SET team_members = $1, open_positions = $2, updated_at = NOW() WHERE project_id = $3`,
            [JSON.stringify(members), newOpen, request.project_id]
          );
        }
      }
    }

    // Log activity
    await pool.query(`
      INSERT INTO student_activities (student_usn, action_type, description)
      VALUES ($1, $2, $3)
    `, [request.receiver_usn, `request_${status}`, `${status === 'accepted' ? 'Accepted' : 'Declined'} collaboration with ${request.sender_usn}`]);

    return res.json(request);
  } catch (err) {
    console.error("Respond request error:", err);
    res.status(500).json({ error: "Failed to respond to request" });
  }
});

/**
 * Saved / Bookmarked items
 */
router.get("/saved/:usn", async (req, res) => {
  try {
    const { usn } = req.params;
    const { rows } = await pool.query(`SELECT * FROM saved_items WHERE student_usn = $1 ORDER BY created_at DESC`, [usn]);
    return res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch saved items" });
  }
});

router.post("/saved", async (req, res) => {
  try {
    const { student_usn, item_type, item_id } = req.body;
    // Check if exists
    const check = await pool.query(
      `SELECT id FROM saved_items WHERE student_usn = $1 AND item_type = $2 AND item_id = $3`,
      [student_usn, item_type, String(item_id)]
    );

    if (check.rows.length > 0) {
      // Toggle off (remove)
      await pool.query(`DELETE FROM saved_items WHERE id = $1`, [check.rows[0].id]);
      return res.json({ saved: false });
    } else {
      // Toggle on (insert)
      await pool.query(
        `INSERT INTO saved_items (student_usn, item_type, item_id) VALUES ($1, $2, $3)`,
        [student_usn, item_type, String(item_id)]
      );
      return res.json({ saved: true });
    }
  } catch (err) {
    console.error("Toggle saved error:", err);
    res.status(500).json({ error: "Failed to toggle saved item" });
  }
});

/**
 * Toggle student visibility / looking for teammates
 */
router.patch("/student/:usn/settings", async (req, res) => {
  try {
    const { usn } = req.params;
    const { is_visible_for_matching, is_looking_for_teammates } = req.body;

    if (is_visible_for_matching !== undefined) {
      await StudentModel.updateVisibility(usn, is_visible_for_matching);
    }
    if (is_looking_for_teammates !== undefined) {
      await StudentModel.updateLookingForTeammates(usn, is_looking_for_teammates);
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("Student settings update error:", err);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export default router;
