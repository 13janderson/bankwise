import { Router } from 'express';
import { db, initializeDefaultCategories } from '../db/index.js';
import { transactions, categories } from '../db/schema.js';
import { csvParserService } from '../adapters/csvParser.js';
import { eq, isNull, desc, sql, and, gte, lte } from 'drizzle-orm';
import { readFileSync } from 'fs';
const router = Router();
// Initialize categories on first request
let initialized = false;
async function ensureInitialized() {
    if (!initialized) {
        await initializeDefaultCategories();
        initialized = true;
    }
}
// Import CSV transactions
router.post('/import', async (req, res) => {
    await ensureInitialized();
    try {
        const { filePath } = req.body;
        if (!filePath) {
            return res.status(400).json({ error: 'filePath is required' });
        }
        const csvContent = readFileSync(filePath, 'utf-8');
        const result = await csvParserService.parseAndImport(csvContent);
        res.json(result);
    }
    catch (error) {
        console.error('Import error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get all transactions with optional filters
router.get('/', async (req, res) => {
    await ensureInitialized();
    try {
        const { uncategorized, categoryId, startDate, endDate } = req.query;
        let query = db.select({
            transaction: transactions,
            category: categories,
        })
            .from(transactions)
            .leftJoin(categories, eq(transactions.categoryId, categories.id))
            .$dynamic();
        const conditions = [];
        if (uncategorized === 'true') {
            conditions.push(isNull(transactions.categoryId));
        }
        if (categoryId) {
            conditions.push(eq(transactions.categoryId, parseInt(categoryId)));
        }
        if (startDate) {
            conditions.push(gte(transactions.date, new Date(startDate)));
        }
        if (endDate) {
            conditions.push(lte(transactions.date, new Date(endDate)));
        }
        if (conditions.length > 0) {
            query = query.where(and(...conditions));
        }
        const result = await query.orderBy(desc(transactions.date));
        res.json(result.map(r => ({
            ...r.transaction,
            category: r.category,
        })));
    }
    catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get spending summary by category
router.get('/summary', async (req, res) => {
    await ensureInitialized();
    try {
        const { startDate, endDate } = req.query;
        let query = db.select({
            categoryId: transactions.categoryId,
            categoryName: categories.name,
            categoryColor: categories.color,
            totalSpent: sql `sum(${transactions.amount})`.as('totalSpent'),
            count: sql `count(*)`.as('count'),
        })
            .from(transactions)
            .leftJoin(categories, eq(transactions.categoryId, categories.id))
            .$dynamic();
        const conditions = [];
        if (startDate) {
            conditions.push(gte(transactions.date, new Date(startDate)));
        }
        if (endDate) {
            conditions.push(lte(transactions.date, new Date(endDate)));
        }
        if (conditions.length > 0) {
            query = query.where(and(...conditions));
        }
        const result = await query
            .groupBy(transactions.categoryId, categories.name, categories.color)
            .orderBy(desc(sql `totalSpent`));
        res.json(result);
    }
    catch (error) {
        console.error('Get summary error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Categorize a transaction
router.patch('/:id/category', async (req, res) => {
    await ensureInitialized();
    try {
        const { id } = req.params;
        const { categoryId } = req.body;
        await db.update(transactions)
            .set({ categoryId: categoryId ? parseInt(categoryId) : null })
            .where(eq(transactions.id, parseInt(id)));
        res.json({ success: true });
    }
    catch (error) {
        console.error('Categorize error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Bulk categorize transactions
router.post('/bulk-categorize', async (req, res) => {
    await ensureInitialized();
    try {
        const { transactionIds, categoryId } = req.body;
        for (const id of transactionIds) {
            await db.update(transactions)
                .set({ categoryId: categoryId ? parseInt(categoryId) : null })
                .where(eq(transactions.id, parseInt(id)));
        }
        res.json({ success: true, count: transactionIds.length });
    }
    catch (error) {
        console.error('Bulk categorize error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
export default router;
