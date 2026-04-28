import express from "express";
import { exportJsResource, generateConcept, generate3DConcept } from "../controllers/aiController.js";

const router = express.Router();

router.post("/generate", generateConcept);
router.post("/generate-3d", generate3DConcept);
router.post("/export-js-resource", exportJsResource);

export default router;
