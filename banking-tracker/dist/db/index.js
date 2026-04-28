import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import * as schema from './schema.js';
const DB_PATH = './data/banking.db';
// Ensure data directory exists
mkdirSync(dirname(DB_PATH), { recursive: true });
const sqlite = new Database(DB_PATH);
export const db = drizzle(sqlite, { schema });
// Initialize default categories
export const DEFAULT_CATEGORIES = [
    { name: 'Uncategorized', color: '#9ca3af', isDefault: true },
    { name: 'Food & Dining', color: '#f97316', isDefault: true },
    { name: 'Transport', color: '#3b82f6', isDefault: true },
    { name: 'Shopping', color: '#ec4899', isDefault: true },
    { name: 'Entertainment', color: '#8b5cf6', isDefault: true },
    { name: 'Bills & Utilities', color: '#ef4444', isDefault: true },
    { name: 'Health & Fitness', color: '#10b981', isDefault: true },
    { name: 'Travel', color: '#06b6d4', isDefault: true },
    { name: 'Investments', color: '#6366f1', isDefault: true },
    { name: 'Subscriptions', color: '#f59e0b', isDefault: true },
];
export async function initializeDefaultCategories() {
    const existing = await db.select().from(schema.categories);
    if (existing.length === 0) {
        await db.insert(schema.categories).values(DEFAULT_CATEGORIES);
        console.log('Default categories initialized');
    }
}
