import Database from 'better-sqlite3';
import * as schema from './schema.js';
export declare const db: import("drizzle-orm/better-sqlite3").BetterSQLite3Database<typeof schema> & {
    $client: Database.Database;
};
export declare const DEFAULT_CATEGORIES: {
    name: string;
    color: string;
    isDefault: boolean;
}[];
export declare function initializeDefaultCategories(): Promise<void>;
//# sourceMappingURL=index.d.ts.map