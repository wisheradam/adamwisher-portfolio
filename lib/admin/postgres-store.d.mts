import type { Store } from './db';
export function databaseMode(env?: NodeJS.ProcessEnv): 'postgres' | 'aurora-data-api' | 'pglite';
export function createPostgresStore(options?: { env?: NodeJS.ProcessEnv; direct?: boolean }): Store;
