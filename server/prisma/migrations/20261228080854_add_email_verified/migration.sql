-- AlterTable
ALTER TABLE "users" ADD COLUMN     "emailVerified" BOOLEAN NOT NULL DEFAULT false;
UPDATE "users"
SET "emailVerified" = true
WHERE "status" = 'ACTIVE';