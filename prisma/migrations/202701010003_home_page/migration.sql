-- A landing page without a product can be used as the home page.
ALTER TABLE "LandingPage" ALTER COLUMN "productId" DROP NOT NULL;
CREATE TABLE "Setting" (
  "id" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  CONSTRAINT "Setting_pkey" PRIMARY KEY ("id")
);
