-- CreateEnum
CREATE TYPE "account_kind" AS ENUM ('CASH', 'INVESTMENT', 'PROPERTY', 'LIABILITY');

-- CreateEnum
CREATE TYPE "liquidity" AS ENUM ('CHECKING', 'SAVINGS', 'WALLET', 'PREPAID', 'OTHER');

-- CreateTable
CREATE TABLE "accounts" (
    "account_id" UUID NOT NULL,
    "workspace_id" UUID NOT NULL,
    "kind" "account_kind" NOT NULL DEFAULT 'CASH',
    "subtype" "liquidity" NOT NULL DEFAULT 'CHECKING',
    "name" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'EUR',
    "initial_balance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "icon" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "min_balance" DECIMAL(14,2),
    "archived_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("account_id")
);

-- CreateIndex
CREATE INDEX "accounts_workspace_id_idx" ON "accounts"("workspace_id");

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
