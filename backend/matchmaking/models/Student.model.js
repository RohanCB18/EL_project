import pool from "../../config/db.js";

export const StudentModel = {
  async setPasswordHash(usn, password_hash) {
    const { rows } = await pool.query(
      `UPDATE students SET password_hash = $1 WHERE usn = $2 RETURNING usn, name`,
      [password_hash, usn]
    );
    return rows[0];
  },

  async findByUSN(usn) {
    const { rows } = await pool.query(
      `SELECT * FROM students WHERE usn = $1`,
      [usn]
    );
    return rows[0] || null;
  },

  async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT * FROM students WHERE rvce_email = $1`,
      [email]
    );
    return rows[0] || null;
  },

  async findAll(filters = {}) {
    let query = `SELECT * FROM students WHERE 1=1`;
    const params = [];

    if (filters.branch) {
      params.push(filters.branch);
      query += ` AND branch = $${params.length}`;
    }
    if (filters.year) {
      params.push(parseInt(filters.year, 10));
      query += ` AND year = $${params.length}`;
    }
    if (filters.is_looking_for_teammates !== undefined) {
      params.push(filters.is_looking_for_teammates);
      query += ` AND is_looking_for_teammates = $${params.length}`;
    }
    if (filters.search) {
      params.push(`%${filters.search}%`);
      query += ` AND (name ILIKE $${params.length} OR usn ILIKE $${params.length} OR array_to_string(tech_skills, ',') ILIKE $${params.length} OR array_to_string(domain_interests, ',') ILIKE $${params.length})`;
    }

    query += ` ORDER BY name ASC`;
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findVisible() {
    const { rows } = await pool.query(
      `SELECT * FROM students WHERE is_visible_for_matching = TRUE ORDER BY name ASC`
    );
    return rows;
  },

  async upsert(student) {
    const query = `
      INSERT INTO students (
        usn, name, rvce_email, branch, year, section,
        cgpa, average_el_marks, gender, residence,
        project_completion_approach, commitment_preference,
        availability_hours_per_week, preferred_team_size,
        programming_languages, tech_skills, domain_interests, academic_interests,
        past_projects, hackathon_participation_count, hackathon_achievement_level,
        github_url, linkedin_url, bio,
        is_looking_for_teammates, is_visible_for_matching
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,
        $7,$8,$9,$10,
        $11,$12,
        $13,$14,
        $15,$16,$17,$18,
        $19,$20,$21,
        $22,$23,$24,
        $25,$26
      )
      ON CONFLICT (usn) DO UPDATE SET
        name = COALESCE(EXCLUDED.name, students.name),
        rvce_email = COALESCE(EXCLUDED.rvce_email, students.rvce_email),
        branch = COALESCE(EXCLUDED.branch, students.branch),
        year = COALESCE(EXCLUDED.year, students.year),
        section = COALESCE(EXCLUDED.section, students.section),
        cgpa = COALESCE(EXCLUDED.cgpa, students.cgpa),
        average_el_marks = COALESCE(EXCLUDED.average_el_marks, students.average_el_marks),
        gender = COALESCE(EXCLUDED.gender, students.gender),
        residence = COALESCE(EXCLUDED.residence, students.residence),
        project_completion_approach = COALESCE(EXCLUDED.project_completion_approach, students.project_completion_approach),
        commitment_preference = COALESCE(EXCLUDED.commitment_preference, students.commitment_preference),
        availability_hours_per_week = COALESCE(EXCLUDED.availability_hours_per_week, students.availability_hours_per_week),
        preferred_team_size = COALESCE(EXCLUDED.preferred_team_size, students.preferred_team_size),
        programming_languages = COALESCE(EXCLUDED.programming_languages, students.programming_languages),
        tech_skills = COALESCE(EXCLUDED.tech_skills, students.tech_skills),
        domain_interests = COALESCE(EXCLUDED.domain_interests, students.domain_interests),
        academic_interests = COALESCE(EXCLUDED.academic_interests, students.academic_interests),
        past_projects = COALESCE(EXCLUDED.past_projects, students.past_projects),
        hackathon_participation_count = COALESCE(EXCLUDED.hackathon_participation_count, students.hackathon_participation_count),
        hackathon_achievement_level = COALESCE(EXCLUDED.hackathon_achievement_level, students.hackathon_achievement_level),
        github_url = COALESCE(EXCLUDED.github_url, students.github_url),
        linkedin_url = COALESCE(EXCLUDED.linkedin_url, students.linkedin_url),
        bio = COALESCE(EXCLUDED.bio, students.bio),
        is_looking_for_teammates = COALESCE(EXCLUDED.is_looking_for_teammates, students.is_looking_for_teammates),
        is_visible_for_matching = COALESCE(EXCLUDED.is_visible_for_matching, students.is_visible_for_matching),
        updated_at = NOW()
      RETURNING *;
    `;

    const values = [
      student.usn,
      student.name,
      student.rvce_email || null,
      student.branch || null,
      student.year ? parseInt(student.year, 10) : null,
      student.section || null,
      student.cgpa ? parseFloat(student.cgpa) : null,
      student.average_el_marks ? parseFloat(student.average_el_marks) : null,
      student.gender || null,
      student.residence || null,
      student.project_completion_approach || null,
      student.commitment_preference || null,
      student.availability_hours_per_week ? parseInt(student.availability_hours_per_week, 10) : 15,
      student.preferred_team_size ? parseInt(student.preferred_team_size, 10) : 4,
      student.programming_languages || [],
      student.tech_skills || [],
      student.domain_interests || [],
      student.academic_interests || [],
      JSON.stringify(student.past_projects || []),
      student.hackathon_participation_count ? parseInt(student.hackathon_participation_count, 10) : 0,
      student.hackathon_achievement_level || "none",
      student.github_url || null,
      student.linkedin_url || null,
      student.bio || null,
      student.is_looking_for_teammates ?? true,
      student.is_visible_for_matching ?? true
    ];

    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async updateVisibility(usn, isVisible) {
    await pool.query(
      `UPDATE students SET is_visible_for_matching = $1, updated_at = NOW() WHERE usn = $2`,
      [isVisible, usn]
    );
  },

  async updateLookingForTeammates(usn, isLooking) {
    await pool.query(
      `UPDATE students SET is_looking_for_teammates = $1, updated_at = NOW() WHERE usn = $2`,
      [isLooking, usn]
    );
  }
};

export default StudentModel;
