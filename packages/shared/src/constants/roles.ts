export const ROLES = ["USER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const DEFAULT_ROLE: Role = "USER";
