-- CreateTable
CREATE TABLE "bitcoin_addresses" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "label" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bitcoin_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bitcoin_transactions" (
    "id" TEXT NOT NULL,
    "address_id" TEXT NOT NULL,
    "tx_hash" TEXT NOT NULL,
    "amount" BIGINT NOT NULL,
    "confirmations" INTEGER NOT NULL DEFAULT 0,
    "block_height" INTEGER,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bitcoin_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bitcoin_addresses_address_key" ON "bitcoin_addresses"("address");

-- CreateIndex
CREATE UNIQUE INDEX "bitcoin_transactions_tx_hash_key" ON "bitcoin_transactions"("tx_hash");

-- AddForeignKey
ALTER TABLE "bitcoin_transactions" ADD CONSTRAINT "bitcoin_transactions_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "bitcoin_addresses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
