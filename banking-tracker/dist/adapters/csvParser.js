import Papa from 'papaparse';
import { createHash } from 'crypto';
import { NationwideAdapter } from './bankAdapters.js';
import { db } from '../db/index.js';
import { transactions } from '../db/schema.js';
import { eq } from 'drizzle-orm';
const ADAPTERS = [
    new NationwideAdapter(),
    // Add more bank adapters here as needed, e.g.:
    // new BarclaysAdapter(),
    // new MonzoAdapter(),
];
export class CsvParserService {
    detectAdapter(headers) {
        for (const adapter of ADAPTERS) {
            if (adapter.canParse(headers)) {
                return adapter;
            }
        }
        return null;
    }
    async parseAndImport(csvContent) {
        const result = { imported: 0, skipped: 0, errors: [] };
        // First, parse all lines without headers to find the structure
        const allLines = Papa.parse(csvContent, {
            header: false,
            skipEmptyLines: true,
        });
        if (allLines.data.length === 0) {
            result.errors.push('No data found in CSV');
            return result;
        }
        // Find the header row by checking which row has valid headers for any adapter
        let headerRowIndex = -1;
        let detectedAdapter = null;
        let headers = [];
        for (let i = 0; i < Math.min(allLines.data.length, 30); i++) {
            const row = allLines.data[i];
            const normalizedHeaders = row.map(h => h.toLowerCase().trim().replace(/^["']+|["']+$/g, ''));
            const adapter = this.detectAdapter(normalizedHeaders);
            if (adapter) {
                headerRowIndex = i;
                detectedAdapter = adapter;
                headers = row.map(h => h.trim().replace(/^["']+|["']+$/g, ''));
                break;
            }
        }
        if (headerRowIndex === -1 || !detectedAdapter) {
            result.errors.push('Could not detect bank format. No valid header row found.');
            return result;
        }
        console.log(`Using adapter: ${detectedAdapter.name}`);
        console.log(`Found headers at row ${headerRowIndex}: ${headers.join(', ')}`);
        // Process data rows (everything after the header)
        const dataRows = allLines.data.slice(headerRowIndex + 1);
        for (const row of dataRows) {
            try {
                // Skip empty rows
                if (row.every(cell => !cell || cell.trim() === '')) {
                    continue;
                }
                // Create row object mapping headers to values
                const rowObj = {};
                headers.forEach((header, index) => {
                    rowObj[header] = row[index] || '';
                });
                const parsed = detectedAdapter.parseRow(rowObj);
                if (!parsed) {
                    continue;
                }
                // Generate hash for deduplication
                const hash = this.generateHash(parsed);
                // Check if transaction already exists
                const existing = await db.select().from(transactions).where(eq(transactions.hash, hash));
                if (existing.length > 0) {
                    result.skipped++;
                    continue;
                }
                // Insert new transaction (categoryId will be null = Uncategorized)
                await db.insert(transactions).values({
                    date: parsed.date,
                    transactionType: parsed.transactionType,
                    description: parsed.description,
                    amount: parsed.amount,
                    hash,
                });
                result.imported++;
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                result.errors.push(`Error processing row: ${errorMessage}`);
            }
        }
        return result;
    }
    generateHash(transaction) {
        const data = `${transaction.date.toISOString()}|${transaction.description}|${transaction.amount}`;
        return createHash('sha256').update(data).digest('hex').substring(0, 32);
    }
}
export const csvParserService = new CsvParserService();
