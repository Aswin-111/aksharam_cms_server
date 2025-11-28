// src/routes/auth.routes.js
import express from 'express';


import { login } from "../controllers/user.controller.js"

const router = express.Router();

// POST /api/auth/login
// Body: { email, password }
router.post('/login', login);

export default router;
