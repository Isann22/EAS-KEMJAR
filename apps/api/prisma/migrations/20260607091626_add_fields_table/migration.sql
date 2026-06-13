-- CreateEnum
CREATE TYPE "AreaUnit" AS ENUM ('HECTARE', 'METER_SQUARE');

-- CreateTable
CREATE TABLE "fields" (
    "id" TEXT NOT NULL,
    "farmer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area" DOUBLE PRECISION NOT NULL,
    "area_unit" "AreaUnit" NOT NULL,
    "province" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "soil_type" TEXT,
    "main_commodity" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fields_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fields_farmer_id_idx" ON "fields"("farmer_id");

-- CreateIndex
CREATE INDEX "fields_province_city_idx" ON "fields"("province", "city");

-- AddForeignKey
ALTER TABLE "fields" ADD CONSTRAINT "fields_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
