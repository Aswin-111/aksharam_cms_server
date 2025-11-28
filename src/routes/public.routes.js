// src/routes/public.routes.js
import { Router } from "express";
import Exhibition from "../models/Exhibition.js";
import GalleryItem from "../models/GalleryItem.js";

const router = Router();

// Helper to parse pagination
function getPagination(query) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(query.limit, 10) || 10, 1);
    const skip = (page - 1) * limit;
    return { page, limit, skip };
}

/**
 * GET /api/public/exhibitions
 * Query: ?page=1&limit=10
 */
router.get("/exhibitions", async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const [items, total] = await Promise.all([
            Exhibition.find({})
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Exhibition.countDocuments({}),
        ]);

        return res.json({
            items,
            page,
            limit,
            totalItems: total,
            totalPages: Math.ceil(total / limit),
        });
    } catch (err) {
        console.error("Public exhibitions list error:", err);
        return res.status(500).json({ message: "Failed to fetch exhibitions." });
    }
});

/**
 * GET /api/public/exhibitions/:id
 */
router.get("/exhibitions/:id", async (req, res) => {
    try {
        const item = await Exhibition.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: "Exhibition not found." });
        }
        return res.json(item);
    } catch (err) {
        console.error("Public exhibition detail error:", err);
        return res.status(500).json({ message: "Failed to fetch exhibition." });
    }
});

/**
 * GET /api/public/gallery
 * Query: ?page=1&limit=10
 */
router.get("/gallery", async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const [items, total] = await Promise.all([
            GalleryItem.find({})
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            GalleryItem.countDocuments({}),
        ]);

        return res.json({
            items,
            page,
            limit,
            totalItems: total,
            totalPages: Math.ceil(total / limit),
        });
    } catch (err) {
        console.error("Public gallery list error:", err);
        return res.status(500).json({ message: "Failed to fetch gallery items." });
    }
});

/**
 * GET /api/public/gallery/:id
 */
router.get("/gallery/:id", async (req, res) => {
    try {
        const item = await GalleryItem.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: "Gallery item not found." });
        }
        return res.json(item);
    } catch (err) {
        console.error("Public gallery detail error:", err);
        return res.status(500).json({ message: "Failed to fetch gallery item." });
    }
});

export default router;
