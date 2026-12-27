import express from "express";
import { StudentModel } from "../models/Student.model.js";
import { SemanticSimilarityService } from "../services/semanticSimilarity.service.js";

const router = express.Router();

/**
 * CREATE OR UPDATE STUDENT PROFILE (UPSERT)
 */
router.post("/profile", async (req, res) => {
  try {
    await StudentModel.upsert(req.body);
    if (req.body?.usn) {
      await SemanticSimilarityService.invalidateEmbedding("student", req.body.usn);
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error in /api/student/profile:", err);
    res.status(400).json({
      error: err.message || "Failed to save profile",
      detail: err.detail || null
    });
  }
});

router.get("/:usn", async (req, res) => {
  try {
    const student = await StudentModel.findByUSN(req.params.usn);

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
