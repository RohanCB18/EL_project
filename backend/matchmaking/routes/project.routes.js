import express from "express";
import { ProjectModel } from "../models/Project.model.js";
import pool from "../../config/db.js";

const router = express.Router();

/**
 * GET /api/projects
 * List all projects with optional filtering
 */
router.get("/", async (req, res) => {
  try {
    const { domain, difficulty, status, search, owner_id } = req.query;
    const projects = await ProjectModel.findAll({ domain, difficulty, status, search, owner_id });
    res.json(projects);
  } catch (err) {
    console.error("List projects error:", err);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

/**
 * GET /api/projects/:projectId
 * Get single project with rich owner and team details
 */
router.get("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await ProjectModel.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Fetch team member profile details
    let members = [];
    if (Array.isArray(project.team_members) && project.team_members.length > 0) {
      const membersRes = await pool.query(
        `SELECT usn, name, rvce_email, branch, year, tech_skills, average_el_marks FROM students WHERE usn = ANY($1)`,
        [project.team_members]
      );
      members = membersRes.rows;
    }

    // Fetch collaboration / join requests for this project
    const requestsRes = await pool.query(
      `SELECT cr.*, s.name as applicant_name, s.branch as applicant_branch, s.year as applicant_year, s.tech_skills as applicant_skills
       FROM collaboration_requests cr
       JOIN students s ON cr.sender_usn = s.usn
       WHERE cr.project_id = $1 AND cr.status = 'pending'`,
      [projectId]
    );

    res.json({
      ...project,
      member_details: members,
      pending_requests: requestsRes.rows
    });
  } catch (err) {
    console.error("Get project detail error:", err);
    res.status(500).json({ error: "Failed to fetch project details" });
  }
});

/**
 * POST /api/projects
 * Create project
 */
router.post("/", async (req, res) => {
  try {
    const created = await ProjectModel.create(req.body);

    // Log activity
    if (req.body.owner_id) {
      await pool.query(
        `INSERT INTO student_activities (student_usn, action_type, description) VALUES ($1, 'project_created', $2)`,
        [req.body.owner_id, `Created project: ${created.title}`]
      );
    }

    res.status(201).json(created);
  } catch (err) {
    console.error("Create project error:", err);
    res.status(500).json({ error: "Failed to create project" });
  }
});

/**
 * PUT /api/projects/:projectId
 * Update project
 */
router.put("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;
    const updated = await ProjectModel.update(projectId, req.body);
    const { SemanticSimilarityService } = await import("../services/semanticSimilarity.service.js");
    await SemanticSimilarityService.invalidateEmbedding("project", projectId);
    res.json(updated);
  } catch (err) {
    console.error("Update project error:", err);
    res.status(500).json({ error: "Failed to update project" });
  }
});

/**
 * DELETE /api/projects/:projectId
 * Delete project
 */
router.delete("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;
    await ProjectModel.delete(projectId);
    res.json({ message: "Project deleted successfully" });
  } catch (err) {
    console.error("Delete project error:", err);
    res.status(500).json({ error: "Failed to delete project" });
  }
});

/**
 * POST /api/projects/:projectId/join
 * Student requests to join project
 */
router.post("/:projectId/join", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { student_usn, message } = req.body;

    const project = await ProjectModel.findById(projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    // Check if already member
    const members = Array.isArray(project.team_members) ? project.team_members : [];
    if (members.includes(student_usn)) {
      return res.status(400).json({ error: "Already a member of this project" });
    }

    const query = `
      INSERT INTO collaboration_requests (
        sender_usn, receiver_usn, project_id, type, message, status
      )
      VALUES ($1, $2, $3, 'project_join_request', $4, 'pending')
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [
      student_usn,
      project.owner_id,
      projectId,
      message || `Request to join ${project.title}`
    ]);

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Join project request error:", err);
    res.status(500).json({ error: "Failed to request to join project" });
  }
});

export default router;
