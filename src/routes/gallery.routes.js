import { Router } from 'express';
import {
  createGalleryItem,
  getGallery,
  updateGalleryItem,
  deleteGalleryItem
} from '../controllers/gallery.controller.js';

import { upload } from '../config/upload.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();

router.post('/', authMiddleware
  , upload.single('image'), createGalleryItem);
router.get('/', authMiddleware, getGallery);
router.put('/:id', authMiddleware, upload.single('image'), updateGalleryItem);
router.delete('/:id', authMiddleware, deleteGalleryItem);

export default router;
