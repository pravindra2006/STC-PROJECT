export { createDb, getDb, type CreateDbOptions, type Database } from "./client.ts";
export {
  FaqScope,
  MarqueePlacement,
  OfferConditionType,
  OfferDiscountType,
  Prisma,
  ProductMediaRole,
  ProductSpecKind,
  ProductStatus,
  Role,
  SocialPlatform,
  TrustFactPlacement,
} from "./generated/prisma/client.ts";
export type * from "./generated/prisma/models.ts";
