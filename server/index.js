import { syncCatalog } from './mayarCatalog.js';
import { app } from './app.js';
import { db } from './common.js';
import { reconcile } from './payments.js';

const server = app.listen(Number(process.env.PORT || 3000));
// Recheck pending payments even if the buyer closes the browser or a webhook is lost.
let cursor;
let running = false;
async function sweep() {
  if (running) return;
  running = true;
  try {
    const pending = await db.order.findMany({
      where: { status: 'PENDING', ...(cursor && { id: { gt: cursor } }) },
      orderBy: { id: 'asc' },
      take: 10,
    });
    cursor = pending.length === 10 ? pending.at(-1).id : undefined;
    for (const order of pending) {
      try {
        await reconcile(order);
      } catch {
        console.warn('Payment check deferred', order.id);
      }
    }
  } catch {
    console.error('Payment queue unavailable');
  } finally {
    running = false;
  }
}
syncCatalog();
const catalogTimer = setInterval(syncCatalog, 300000);
const timer = setInterval(sweep, 120000);
process.once('SIGTERM', () => {
  clearInterval(timer);
  clearInterval(catalogTimer);
  server.close(() => db.$disconnect());
});
