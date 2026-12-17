
-- Clear old test records before introducing mandatory user ownership.
DELETE FROM "Budget";
DELETE FROM "Transaction";

-- Drop the old global category uniqueness constraint.
DROP INDEX "Budget_category_key";

-- Add user ownership columns.
ALTER TABLE "Budget"
ADD COLUMN "userId" INTEGER NOT NULL;

ALTER TABLE "Transaction"
ADD COLUMN "userId" INTEGER NOT NULL;

-- Create the User table.
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- User email must be unique.
CREATE UNIQUE INDEX "User_email_key"
ON "User"("email");

-- User-specific budget indexes.
CREATE INDEX "Budget_userId_idx"
ON "Budget"("userId");

CREATE UNIQUE INDEX "Budget_userId_category_key"
ON "Budget"("userId", "category");

-- Transaction indexes.
CREATE INDEX "Transaction_userId_idx"
ON "Transaction"("userId");

CREATE INDEX "Transaction_userId_date_idx"
ON "Transaction"("userId", "date");

-- Enforce user ownership with foreign keys.
ALTER TABLE "Transaction"
ADD CONSTRAINT "Transaction_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Budget"
ADD CONSTRAINT "Budget_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
