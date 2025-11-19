import { Router } from "express";
import { search } from "../controllers/searchController";
import { optionalAuth } from "../middleware/auth";

const router = Router();

// Búsqueda puede ser pública (opcional auth)
router.get("/", optionalAuth, search);

export default router;
