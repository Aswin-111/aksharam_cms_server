// src/controllers/exhibitions.controller.js
import Exhibition from '../models/Exhibition.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// controllers -> src -> project root
const rootDir = path.resolve(__dirname, '..', '..');

const deleteFileIfExists = async (urlPath) => {
  if (!urlPath) return;

  try {
    // stored as "/uploads/filename.ext" -> remove leading slash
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
export const createExhibition = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (req.file) {
      payload.bannerImage = `/uploads/${req.file.filename}`;
    }

    const data = await Exhibition.create(payload);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all
export const getExhibitions = async (req, res) => {
  try {
    const list = await Exhibition.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.log(err)
    res.status(500).json({ error: err.message });
  }
};

// Get one
export const getExhibition = async (req, res) => {
  try {
    const item = await Exhibition.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(item);
  } catch (err) {
    res.status(404).json({ error: 'Not found' });
  }
};

// Update (only changed values, bannerImage only if present / file uploaded)
export const updateExhibition = async (req, res) => {
  try {
    const exhibition = await Exhibition.findById(req.params.id);
    if (!exhibition) {
      return res.status(404).json({ error: 'Not found' });
    }

    const oldBanner = exhibition.bannerImage;

    // Update only fields that are present in req.body
    Object.keys(req.body || {}).forEach((key) => {
      if (key === 'bannerImage') return; // handle separately
      const value = req.body[key];
      if (value !== undefined && value !== exhibition[key]) {
        exhibition[key] = value;
      }
    });

    // If a new file is uploaded, replace and delete old file
    if (req.file) {
      exhibition.bannerImage = `/uploads/${req.file.filename}`;
      if (oldBanner && oldBanner !== exhibition.bannerImage) {
        await deleteFileIfExists(oldBanner);
      }
    } else if (Object.prototype.hasOwnProperty.call(req.body, 'bannerImage')) {
      // If bannerImage is explicitly in body (e.g. to clear or set a URL)
      exhibition.bannerImage = req.body.bannerImage;
    }
    // else: bannerImage stays unchanged

    const updated = await exhibition.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete (also delete banner image file)
export const deleteExhibition = async (req, res) => {
  try {
    const exhibition = await Exhibition.findById(req.params.id);
    if (!exhibition) {
      return res.status(404).json({ error: 'Not found' });
    }

    const imgPath = exhibition.bannerImage;

    await Exhibition.deleteOne({ _id: exhibition._id });

    if (imgPath) {
      await deleteFileIfExists(imgPath);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
