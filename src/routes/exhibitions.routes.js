import { Router } from 'express';
import {
  createExhibition,
  getExhibitions,
  getExhibition,
  updateExhibition,
  deleteExhibition
} from '../controllers/exhibitions.controller.js';
import { upload } from '../config/upload.js';
const router = Router();
import { authMiddleware } from '../middleware/auth.js';
router.post('/', authMiddleware, upload.single('bannerImage'), createExhibition);
router.get('/', authMiddleware, getExhibitions);
router.get('/:id', authMiddleware, getExhibition);
router.put('/:id', authMiddleware, upload.single('bannerImage'), updateExhibition);
router.delete('/:id', authMiddleware, deleteExhibition);

export default router;
