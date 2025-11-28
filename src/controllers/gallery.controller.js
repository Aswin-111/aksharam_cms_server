// src/controllers/gallery.controller.js
import GalleryItem from '../models/GalleryItem.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..');

const deleteFileIfExists = async (urlPath) => {
  if (!urlPath) return;

  try {
    const relativePath = urlPath.startsWith('/') ? urlPath.slice(1) : urlPath;
    const absPath = path.join(rootDir, relativePath);

    await fs.promises.unlink(absPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Error deleting file:', err);
    }
  }
};

// Create
// Create
export const createGalleryItem = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (!payload.title || !payload.title.trim()) {
      return res.status(400).json({
        success: false,
        code: "GALLERY_TITLE_REQUIRED",
        message: "Title is required.",
      });
    }

    // 🔐 check for duplicate title (exact match, case-insensitive)
    const existing = await GalleryItem.findOne({
      title: payload.title.trim(),
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        code: "GALLERY_TITLE_EXISTS",
        message: "A gallery item with this title already exists.",
      });
    }

    if (req.file) {
      payload.imageUrl = `/uploads/${req.file.filename}`;
    }

    payload.title = payload.title.trim();

    const item = await GalleryItem.create(payload);
    return res.json({
      success: true,
      item,
    });
  } catch (err) {
    console.error("Create gallery error:", err);
    return res.status(500).json({
      success: false,
      code: "GALLERY_CREATE_ERROR",
      message: err.message,
    });
  }
};


// Get all
export const getGallery = async (req, res) => {
  try {
    const items = await GalleryItem.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update (only changed values, imageUrl only if present / file uploaded)
export const updateGalleryItem = async (req, res) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Not found' });
    }

    const oldImage = item.imageUrl;

    // Update only fields from body, excluding imageUrl (handled separately)
    Object.keys(req.body || {}).forEach((key) => {
      if (key === 'imageUrl') return;
      const value = req.body[key];
      if (value !== undefined && value !== item[key]) {
        item[key] = value;
      }
    });

    if (req.file) {
      item.imageUrl = `/uploads/${req.file.filename}`;
      if (oldImage && oldImage !== item.imageUrl) {
        await deleteFileIfExists(oldImage);
      }
    } else if (Object.prototype.hasOwnProperty.call(req.body, 'imageUrl')) {
      // Explicitly set/clear imageUrl from body
      item.imageUrl = req.body.imageUrl;
    }
    // else: imageUrl remains unchanged

    const updated = await item.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete (also delete image file)
export const deleteGalleryItem = async (req, res) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Not found' });
    }

    const imgPath = item.imageUrl;

    await GalleryItem.deleteOne({ _id: item._id });

    if (imgPath) {
      await deleteFileIfExists(imgPath);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
