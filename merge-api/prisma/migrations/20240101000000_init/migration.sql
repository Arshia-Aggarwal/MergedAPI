-- CreateTable
CREATE TABLE "merge_records" (
    "id" TEXT NOT NULL,
    "arrayA" INTEGER[],
    "arrayB" INTEGER[],
    "resultArray" INTEGER[],
    "resultLength" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "durationMs" INTEGER NOT NULL,

    CONSTRAINT "merge_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "merge_records_resultLength_idx" ON "merge_records"("resultLength");

-- CreateIndex
CREATE INDEX "merge_records_createdAt_idx" ON "merge_records"("createdAt");
