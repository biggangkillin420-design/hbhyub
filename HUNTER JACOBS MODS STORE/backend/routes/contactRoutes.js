import express from "express";
import { getContactInfo } from "../controllers/contactController.js";

const router = express.Router();

router.get("/", getContactInfo);

export default router;
