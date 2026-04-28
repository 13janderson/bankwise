import type { ImportResult } from '../types/index.js';
export declare class CsvParserService {
    private detectAdapter;
    parseAndImport(csvContent: string): Promise<ImportResult>;
    private generateHash;
}
export declare const csvParserService: CsvParserService;
//# sourceMappingURL=csvParser.d.ts.map