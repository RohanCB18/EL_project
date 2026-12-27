import express from "express";
import { OpportunityModel } from "../models/Opportunity.model.js";
import pool from "../../config/db.js";

const router = express.Router();

/**
 * GET /api/opportunities
 */
router.get("/", async (req, res) => {
  try {
    const { type, domain, search, active_only } = req.query;
    const opps = await OpportunityModel.findAll({
      type,
      domain,
      search,
      activeOnly: active_only === "true"
    });
    res.json(opps);
  } catch (err) {
    console.error("List opportunities error:", err);
    res.status(500).json({ error: "Failed to fetch opportunities" });
  }
});

/**
 * GET /api/opportunities/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const opp = await OpportunityModel.findById(req.params.id);
    if (!opp) return res.status(404).json({ error: "Opportunity not found" });
    res.json(opp);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch opportunity" });
  }
});

/**
 * POST /api/opportunities
 */
router.post("/", async (req, res) => {
  try {
    const created = await OpportunityModel.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    console.error("Create opportunity error:", err);
    res.status(500).json({ error: "Failed to create opportunity" });
  }
});

/**
 * POST /api/opportunities/:id/apply
 */
router.post("/:id/apply", async (req, res) => {
  try {
    const { id } = req.params;
    const { student_usn, notes } = req.body;

    const application = await OpportunityModel.apply(student_usn, id, notes);

    // Log activity
    await pool.query(
      `INSERT INTO student_activities (student_usn, action_type, description) VALUES ($1, 'opportunity_applied', $2)`,
      [student_usn, `Applied / Registered interest for opportunity #${id}`]
    );

    res.json(application);
  } catch (err) {
    console.error("Apply opportunity error:", err);
    res.status(500).json({ error: "Failed to register application" });
  }
});

/**
 * GET /api/opportunities/applied/:usn
 */
router.get("/applied/:usn", async (req, res) => {
  try {
    const applications = await OpportunityModel.getApplicationsForStudent(req.params.usn);
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student applications" });
  }
});

export default router;
