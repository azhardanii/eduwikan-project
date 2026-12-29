ALTER TABLE "Profile" ADD COLUMN "state" JSONB NOT NULL DEFAULT '{}',
 ADD COLUMN "photo" TEXT, ADD COLUMN "lastSeen" TIMESTAMPTZ;
ALTER TABLE "Order" ADD COLUMN "pendingKey" TEXT, ADD COLUMN "paymentUrl" TEXT,
 ADD COLUMN "transactionId" TEXT, ADD COLUMN "expiresAt" TIMESTAMPTZ;
CREATE UNIQUE INDEX "Order_pendingKey_key" ON "Order"("pendingKey");
CREATE UNIQUE INDEX "Order_transactionId_key" ON "Order"("transactionId");
ALTER TABLE "Affiliate" ADD COLUMN "whatsapp" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Affiliate" ALTER COLUMN "whatsapp" DROP DEFAULT;
