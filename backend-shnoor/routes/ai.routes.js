import express from "express";
import { getCategories, getQuestionsByCategory, getAnswer } from "../controllers/ai.controller.js";
import firebaseAuth from "../middlewares/firebaseAuth.js";
import attachUser from "../middlewares/attachUser.js";

const router = express.Router();

// All routes require authentication
router.get("/categories", firebaseAuth, attachUser, getCategories);
router.get("/questions", firebaseAuth, attachUser, getQuestionsByCategory);
router.get("/answer/:question_id", firebaseAuth, attachUser, getAnswer);

export default router;
