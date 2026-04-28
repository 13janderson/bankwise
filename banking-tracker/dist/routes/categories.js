import { Router } from 'express';
import { db } from '../db/index.js';
import { categories } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
const router = Router();
// Get all categories
router.get('/', async (req, res) => {
    try {
        const result = await db.select()
            .from(categories)
            .orderBy(desc(categories.isDefault), categories.name);
        res.json(result);
    }
    catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Create new category
router.post('/', async (req, res) => {
    try {
        const { name, color } = req.body;
        if (!name || !color) {
            return res.status(400).json({ error: 'name and color are required' });
        }
        const result = await db.insert(categories).values({
            name,
            color,
            isDefault: false,
        }).returning();
        res.status(201).json(result[0]);
    }
    catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Update category
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, color } = req.body;
        const updateData = {};
        if (name)
            updateData.name = name;
        if (color)
            updateData.color = color;
        const result = await db.update(categories)
            .set(updateData)
            .where(eq(categories.id, parseInt(id)))
            .returning();
        if (result.length === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json(result[0]);
    }
    catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Delete category (only custom categories)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Check if it's a default category
        const existing = await db.select().from(categories).where(eq(categories.id, parseInt(id)));
        if (existing.length === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        if (existing[0].isDefault) {
            return res.status(400).json({ error: 'Cannot delete default categories' });
        }
        await db.delete(categories).where(eq(categories.id, parseInt(id)));
        res.json({ success: true });
    }
    catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
export default router;
