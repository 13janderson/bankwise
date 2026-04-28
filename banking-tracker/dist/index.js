import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import transactionRoutes from './routes/transactions.js';
import categoryRoutes from './routes/categories.js';
import { initializeDefaultCategories } from './db/index.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
// API routes
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
// Serve the main app
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});
async function main() {
    // Initialize database
    await initializeDefaultCategories();
    app.listen(PORT, () => {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║           Banking Transaction Tracker                        ║
╠════════════════════════════════════════════════════════════╣
║  Server running at: http://localhost:${PORT}                   ║
║                                                              ║
║  To import your CSV:                                         ║
║  curl -X POST http://localhost:${PORT}/api/transactions/import \\\n║    -H "Content-Type: application/json" \\\n║    -d '{"filePath": "/path/to/your/statement.csv"}'           ║
╚════════════════════════════════════════════════════════════╝
    `);
    });
}
main().catch(console.error);
export default app;
