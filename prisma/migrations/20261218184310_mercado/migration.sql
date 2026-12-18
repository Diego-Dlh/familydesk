-- CreateEnum
CREATE TYPE "Stock" AS ENUM ('HAVE', 'LOW', 'OUT');

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "aisle" TEXT NOT NULL DEFAULT 'despensa',
    "note" TEXT,
    "stock" "Stock" NOT NULL DEFAULT 'OUT',
    "inCart" BOOLEAN NOT NULL DEFAULT false,
    "boughtAt" TIMESTAMP(3),
    "changedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_key_key" ON "Product"("key");

-- CreateIndex
CREATE INDEX "Product_stock_idx" ON "Product"("stock");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
