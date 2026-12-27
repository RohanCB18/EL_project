import { GoogleGenerativeAI } from "@google/generative-ai";
import crypto from "crypto";
import pool from "../../config/db.js";

let genAI = null;
let embeddingModel = null;

function getModel() {
  if (!embeddingModel && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    embeddingModel = genAI.getGenerativeModel({
      model: "gemini-embedding-001"
    });
  }
  return embeddingModel;
}

/**
 * Normalize vector
 */
const normalize = (vec) => {
  const magnitude = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (magnitude === 0) return vec;
  return vec.map(v => v / magnitude);
};

/**
 * Compute SHA-256 content hash for cache invalidation
 */
const hashContent = (text) =>
  crypto.createHash("sha256").update(String(text || "")).digest("hex");

export const SemanticSimilarityService = {
  /**
   * Generate embedding for input text (with optional PostgreSQL caching)
   */
  async getEmbedding(text, cacheKey = null) {
    if (!text || text.trim().length === 0) return null;

    const contentHash = hashContent(text);

    // 1. Check PostgreSQL embedding_cache if cacheKey provided
    if (cacheKey && cacheKey.entityType && cacheKey.entityId) {
      try {
        const cached = await pool.query(
          `SELECT content_hash, embedding FROM embedding_cache WHERE entity_type = $1 AND entity_id = $2`,
          [cacheKey.entityType, String(cacheKey.entityId)]
        );
        if (cached.rows.length > 0 && cached.rows[0].content_hash === contentHash) {
          return cached.rows[0].embedding;
        }
      } catch (err) {
        console.warn("Embedding cache lookup warning:", err.message);
      }
    }

    // 2. Compute fresh embedding via Gemini
    try {
      const model = getModel();
      if (!model) return null;
      const result = await model.embedContent(text);
      const vector = result.embedding.values;

      // 3. Persist to PostgreSQL embedding_cache
      if (vector && cacheKey && cacheKey.entityType && cacheKey.entityId) {
        try {
          await pool.query(
            `INSERT INTO embedding_cache (entity_type, entity_id, content_hash, embedding, updated_at)
             VALUES ($1, $2, $3, $4::jsonb, CURRENT_TIMESTAMP)
             ON CONFLICT (entity_type, entity_id)
             DO UPDATE SET content_hash = EXCLUDED.content_hash, embedding = EXCLUDED.embedding, updated_at = CURRENT_TIMESTAMP`,
            [cacheKey.entityType, String(cacheKey.entityId), contentHash, JSON.stringify(vector)]
          );
        } catch (err) {
          console.warn("Embedding cache write warning:", err.message);
        }
      }

      return vector;
    } catch (err) {
      console.warn("Embedding generation warning:", err.message);
      return null;
    }
  },

  /**
   * Explicitly invalidate cached embedding when a student profile or project changes
   */
  async invalidateEmbedding(entityType, entityId) {
    try {
      await pool.query(
        `DELETE FROM embedding_cache WHERE entity_type = $1 AND entity_id = $2`,
        [entityType, String(entityId)]
      );
    } catch (err) {
      console.warn("Embedding cache invalidation warning:", err.message);
    }
  },

  /**
   * Cosine similarity between two vectors
   */
  cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

    const a = normalize(vecA);
    const b = normalize(vecB);

    return a.reduce((sum, v, i) => sum + v * b[i], 0);
  },

  /**
   * Semantic similarity score (0–100)
   */
  async semanticScore(textA, textB, cacheKeyA = null, cacheKeyB = null) {
    try {
      const [embA, embB] = await Promise.all([
        this.getEmbedding(textA, cacheKeyA),
        this.getEmbedding(textB, cacheKeyB)
      ]);

      if (!embA || !embB) return 0;

      const cosine = this.cosineSimilarity(embA, embB);

      // Normalize from [-1,1] → [0,100]
      return Math.round(((cosine + 1) / 2) * 100);
    } catch (err) {
      console.warn("Semantic score calculation failed:", err.message);
      return 0;
    }
  }
};
