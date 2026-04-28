export interface ParsedTransaction {
    date: Date;
    transactionType: string;
    description: string;
    amount: number;
}
export interface CsvRow {
    [key: string]: string;
}
export interface BankStatementAdapter {
    name: string;
    canParse(headers: string[]): boolean;
    parseRow(row: CsvRow): ParsedTransaction | null;
}
export interface ImportResult {
    imported: number;
    skipped: number;
    errors: string[];
}
//# sourceMappingURL=index.d.ts.map