export * from './schema';
export * from './client';
export * from './migrate';

// Reexporta os operadores para a API não precisar depender do drizzle-orm diretamente
export { gt, eq, and, or, desc, asc, sql, isNull, inArray } from 'drizzle-orm';