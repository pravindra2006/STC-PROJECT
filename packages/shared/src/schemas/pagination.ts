import { z } from "zod";
import { PAGINATION } from "../constants/app.ts";

/**
 * Query params for list endpoints. When `page`/`limit` are omitted the endpoint
 * returns everything and MUST skip the extra `count()` query.
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(PAGINATION.maxLimit).optional(),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = { items: T[]; meta: PageMeta | null };
