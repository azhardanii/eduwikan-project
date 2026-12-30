import { PrismaClient } from '@prisma/client';
import { SEED_ACCESS, SEED_PRODUCTS } from '../src/data/catalog.js';

const db = new PrismaClient();
try {
  await db.$transaction(async (tx) => {
    // Only bootstrap an empty catalog. Never restore deleted items on redeploy.
    if (await tx.product.count() || await tx.material.count({ where: { id: { not: 'quiz-excel' } } })) return;
    for (const { id, type, title, description, builtIn = false, ...content } of SEED_ACCESS) {
      await tx.material.create({ data: { id, type, title, description, builtIn, content } });
    }
    for (const [position, { accessIds, ...product }] of SEED_PRODUCTS.entries()) {
      await tx.product.create({
        data: {
          ...product, position,
          materials: { create: accessIds.map((materialId, position) => ({ materialId, position })) },
        },
      });
    }
  });
  console.log('Catalog ready:', await db.product.count(), 'products,', await db.material.count(), 'materials');
} finally {
  await db.$disconnect();
}
