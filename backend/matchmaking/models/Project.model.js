import pool from "../../config/db.js";

export const ProjectModel = {
  async create(project) {
    const query = `
      INSERT INTO projects (
        title, description, problem_statement, objectives,
        domain, tech_stack, required_skills, difficulty, status,
        owner_id, team_members, open_positions, github_url, deployment_url, documentation_url, image_url
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *;
    `;

    const values = [
      project.title,
      project.description,
      project.problem_statement || null,
      project.objectives || [],
      project.domain,
      project.tech_stack || [],
      project.required_skills || [],
      project.difficulty || "Intermediate",
      project.status || "open",
      project.owner_id,
      JSON.stringify(project.team_members || [project.owner_id]),
      project.open_positions !== undefined ? parseInt(project.open_positions, 10) : 2,
      project.github_url || null,
      project.deployment_url || null,
      project.documentation_url || null,
      project.image_url || null
    ];

    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async findAll(filters = {}) {
    let query = `
      SELECT p.*, s.name as owner_name, s.branch as owner_branch, s.rvce_email as owner_email
      FROM projects p
      LEFT JOIN students s ON p.owner_id = s.usn
      WHERE 1=1
    `;
    const params = [];

    if (filters.domain) {
      params.push(`%${filters.domain}%`);
      query += ` AND p.domain ILIKE $${params.length}`;
    }
    if (filters.difficulty) {
      params.push(filters.difficulty);
      query += ` AND p.difficulty = $${params.length}`;
    }
    if (filters.status) {
      params.push(filters.status);
      query += ` AND p.status = $${params.length}`;
    }
    if (filters.owner_id) {
      params.push(filters.owner_id);
      query += ` AND p.owner_id = $${params.length}`;
    }
    if (filters.search) {
      params.push(`%${filters.search}%`);
      query += ` AND (p.title ILIKE $${params.length} OR p.description ILIKE $${params.length} OR array_to_string(p.tech_stack, ',') ILIKE $${params.length} OR array_to_string(p.required_skills, ',') ILIKE $${params.length})`;
    }

    query += ` ORDER BY p.created_at DESC`;
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findById(projectId) {
    const query = `
      SELECT p.*, s.name as owner_name, s.branch as owner_branch, s.rvce_email as owner_email
      FROM projects p
      LEFT JOIN students s ON p.owner_id = s.usn
      WHERE p.project_id = $1
    `;
    const { rows } = await pool.query(query, [projectId]);
    return rows[0] || null;
  },

  async findByOwner(ownerId) {
    const { rows } = await pool.query(
      `SELECT * FROM projects WHERE owner_id = $1 ORDER BY created_at DESC`,
      [ownerId]
    );
    return rows;
  },

  async update(projectId, project) {
    const query = `
      UPDATE projects
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        problem_statement = COALESCE($3, problem_statement),
        objectives = COALESCE($4, objectives),
        domain = COALESCE($5, domain),
        tech_stack = COALESCE($6, tech_stack),
        required_skills = COALESCE($7, required_skills),
        difficulty = COALESCE($8, difficulty),
        status = COALESCE($9, status),
        open_positions = COALESCE($10, open_positions),
        github_url = COALESCE($11, github_url),
        deployment_url = COALESCE($12, deployment_url),
        documentation_url = COALESCE($13, documentation_url),
        team_members = COALESCE($14, team_members),
        updated_at = NOW()
      WHERE project_id = $15
      RETURNING *;
    `;

    const values = [
      project.title,
      project.description,
      project.problem_statement,
      project.objectives,
      project.domain,
      project.tech_stack,
      project.required_skills,
      project.difficulty,
      project.status,
      project.open_positions !== undefined ? parseInt(project.open_positions, 10) : null,
      project.github_url,
      project.deployment_url,
      project.documentation_url,
      project.team_members ? JSON.stringify(project.team_members) : null,
      projectId
    ];

    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async delete(projectId) {
    await pool.query(`DELETE FROM projects WHERE project_id = $1`, [projectId]);
  },

  async addMember(projectId, studentUsn) {
    const proj = await this.findById(projectId);
    if (!proj) throw new Error("Project not found");

    let members = Array.isArray(proj.team_members) ? proj.team_members : [];
    if (!members.includes(studentUsn)) {
      members.push(studentUsn);
      const newOpen = Math.max(0, (proj.open_positions || 1) - 1);
      await pool.query(
        `UPDATE projects SET team_members = $1, open_positions = $2, updated_at = NOW() WHERE project_id = $3`,
        [JSON.stringify(members), newOpen, projectId]
      );
    }
  }
};

export default ProjectModel;
