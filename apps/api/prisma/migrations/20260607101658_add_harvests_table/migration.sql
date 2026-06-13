-- CreateEnum
CREATE TYPE "HarvestUnit" AS ENUM ('KILOGRAM', 'TON', 'LITER', 'PIECE');

-- CreateEnum
CREATE TYPE "HarvestQuality" AS ENUM ('GRADE_A', 'GRADE_B', 'GRADE_C', 'REJECT');

-- CreateTable
CREATE TABLE "harvests" (
    "id" TEXT NOT NULL,
    "field_id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "commodity" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" "HarvestUnit" NOT NULL DEFAULT 'KILOGRAM',
    "quality" "HarvestQuality",
    "price" DOUBLE PRECISION,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "harvests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "harvests_field_id_idx" ON "harvests"("field_id");

-- CreateIndex
CREATE INDEX "harvests_date_idx" ON "harvests"("date");

-- AddForeignKey
ALTER TABLE "harvests" ADD CONSTRAINT "harvests_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "fields"("id") ON DELETE CASCADE ON UPDATE CASCADE;
