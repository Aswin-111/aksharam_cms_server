// src/app.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

import exhibitionsRoutes from './routes/exhibitions.routes.js';
import galleryRoutes from './routes/gallery.routes.js';
import authRoutes from './routes/user.routes.js';
import publicRoutes from "./routes/public.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// --- static serving for uploads ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.resolve(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsPath));

// --- routes ---
app.use("/api/public", publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/exhibitions', exhibitionsRoutes);
app.use('/api/gallery', galleryRoutes);

export default app;
