import type { PageMeta } from "@repo/shared";
import { PAGINATION } from "@repo/shared";
import { BadRequestError, ConflictError, NotFoundError } from "../../errors/app-error.ts";

export function parsePagination(query: { page?: number; limit?: number }): {
  isPaginated: boolean;
  page: number;
  limit: number;
  skip: number;
} {
  const isPaginated = query.page !== undefined || query.limit !== undefined;
  const page = query.page ?? 1;
  const limit = query.limit ?? PAGINATION.defaultLimit;
  return {
    isPaginated,
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function buildPageMeta(page: number, limit: number, total: number): PageMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function toIso(date: Date): string {
  return date.toISOString();
}

export function toNullableIso(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null;
}

export function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value || !value.trim()) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new BadRequestError("Please enter a valid date.");
  }
  return parsed;
}

function getPrismaCode(err: unknown): string | undefined {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

export function rethrowPrismaError(err: unknown, contextLabel = "item"): never {
  const code = getPrismaCode(err);
  if (code === "P2002") {
    throw new ConflictError(
      `A ${contextLabel} with that name already exists. Please try a slightly different name.`,
    );
  }
  if (code === "P2003") {
    throw new BadRequestError(
      `This ${contextLabel} cannot be updated or removed while it is still connected to other items.`,
    );
  }
  if (code === "P2025") {
    throw new NotFoundError(`That ${contextLabel} could not be found.`);
  }
  throw err;
}
