import type { ParsedTransaction, CsvRow, BankStatementAdapter } from '../types/index.js';
/**
 * Adapter for Nationwide (UK) bank CSV format
 * Headers: Date, Transaction type, Description, Paid out, Paid in, Balance
 *
 * Only processes outgoing transactions (money leaving the account)
 */
export declare class NationwideAdapter implements BankStatementAdapter {
    name: string;
    canParse(headers: string[]): boolean;
    parseRow(row: CsvRow): ParsedTransaction | null;
    private parseDate;
    private parseAmount;
}
//# sourceMappingURL=bankAdapters.d.ts.map