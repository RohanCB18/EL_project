import pool from "../../config/db.js";

export const OpportunityModel = {
  async findAll(filters = {}) {
    let query = `SELECT * FROM opportunities WHERE 1=1`;
    const params = [];

    if (filters.type) {
      params.push(filters.type);
      query += ` AND type = $${params.length}`;
    }
    if (filters.domain) {
      params.push(`%${filters.domain}%`);
      query += ` AND array_to_string(domains, ',') ILIKE $${params.length}`;
    }
    if (filters.search) {
      params.push(`%${filters.search}%`);
      query += ` AND (title ILIKE $${params.length} OR organization ILIKE $${params.length} OR description ILIKE $${params.length})`;
    }
    if (filters.activeOnly) {
      query += ` AND (deadline IS NULL OR deadline >= NOW())`;
    }

    query += ` ORDER BY deadline ASC NULLS LAST, created_at DESC`;
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findById(opportunityId) {
    const { rows } = await pool.query(
      `SELECT * FROM opportunities WHERE opportunity_id = $1`,
      [opportunityId]
    );
    return rows[0] || null;
  },

  async create(opp) {
    const query = `
      INSERT INTO opportunities (
        title, type, organization, description, eligibility,
        eligible_branches, eligible_years, required_skills, domains,
        deadline, application_link, location, stipend_or_prize
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *;
    `;
    const values = [
      opp.title,
      opp.type,
      opp.organization,
      opp.description,
      opp.eligibility || null,
      opp.eligible_branches || [],
      opp.eligible_years || [],
      opp.required_skills || [],
      opp.domains || [],
      opp.deadline || null,
      opp.application_link || null,
      opp.location || "Virtual / Bengaluru",
      opp.stipend_or_prize || null
    ];
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async apply(studentUsn, opportunityId, notes = "") {
    const query = `
      INSERT INTO opportunity_applications (student_usn, opportunity_id, notes, status, applied_at)
      VALUES ($1, $2, $3, 'applied', NOW())
      ON CONFLICT (student_usn, opportunity_id) DO UPDATE SET notes = EXCLUDED.notes, applied_at = NOW()
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [studentUsn, opportunityId, notes]);
    return rows[0];
  },

  async getApplicationsForStudent(studentUsn) {
    const query = `
      SELECT oa.*, o.title, o.organization, o.type, o.deadline, o.application_link
      FROM opportunity_applications oa
      JOIN opportunities o ON oa.opportunity_id = o.opportunity_id
      WHERE oa.student_usn = $1
      ORDER BY oa.applied_at DESC
    `;
    const { rows } = await pool.query(query, [studentUsn]);
    return rows;
  }
};

export default OpportunityModel;
