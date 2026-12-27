import pool from "../../config/db.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const AuthModel = {
  async signup({ user_type, user_id, password, name, email, branch, year }) {
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    if (user_type === "admin") {
      const query = `
        INSERT INTO admins (admin_id, name, email, password_hash)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (admin_id) DO NOTHING
        RETURNING admin_id, name, email, role;
      `;
      const res = await pool.query(query, [user_id, name || "Admin", email || user_id, password_hash]);
      if (res.rows[0]) {
        await pool.query(
          `INSERT INTO users (user_type, user_id, password_hash) VALUES ('admin', $1, $2) ON CONFLICT (user_type, user_id) DO NOTHING`,
          [user_id, password_hash]
        );
        return { user_type: "admin", user_id };
      }
      return null;
    }

    // Default: student signup
    const studentQuery = `
      INSERT INTO students (usn, name, rvce_email, password_hash, branch, year)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (usn) DO NOTHING
      RETURNING usn, name, rvce_email, branch, year;
    `;
    const res = await pool.query(studentQuery, [
      user_id,
      name || user_id,
      email || `${user_id.toLowerCase()}@rvce.edu.in`,
      password_hash,
      branch || "CSE",
      year ? parseInt(year, 10) : 3
    ]);

    if (res.rows[0]) {
      await pool.query(
        `INSERT INTO users (user_type, user_id, password_hash) VALUES ('student', $1, $2) ON CONFLICT (user_type, user_id) DO NOTHING`,
        [user_id, password_hash]
      );
      return { user_type: "student", user_id, ...res.rows[0] };
    }
    return null;
  },

  async login({ user_type, user_id, password }) {
    if (user_type === "admin") {
      const res = await pool.query(`SELECT * FROM admins WHERE admin_id = $1 OR email = $1`, [user_id]);
      const admin = res.rows[0];
      if (!admin) return { ok: false, error: "Admin account not found" };

      const match = await bcrypt.compare(password, admin.password_hash);
      if (!match) return { ok: false, error: "Invalid admin password" };

      return {
        ok: true,
        user: {
          user_type: "admin",
          user_id: admin.admin_id,
          name: admin.name,
          email: admin.email,
          role: admin.role
        }
      };
    }

    // Student login
    const res = await pool.query(`SELECT * FROM students WHERE usn = $1 OR rvce_email = $1`, [user_id]);
    const student = res.rows[0];
    if (!student) return { ok: false, error: "Student not found with USN/Email: " + user_id };

    // Check user table or student password_hash
    const hash = student.password_hash;
    if (hash) {
      const match = await bcrypt.compare(password, hash);
      if (!match) return { ok: false, error: "Invalid password" };
    }

    return {
      ok: true,
      user: {
        user_type: "student",
        user_id: student.usn,
        usn: student.usn,
        name: student.name,
        email: student.rvce_email,
        branch: student.branch,
        year: student.year,
        cgpa: student.cgpa
      }
    };
  }
};

export default AuthModel;
