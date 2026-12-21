import { AdminForm } from "@/components/admin/AdminForm";
import {
  FULFILMENT_LABELS,
  PAYMENT_LABELS,
  STATUS_LABELS,
  nextStatuses,
  type Fulfilment,
  type OrderStatus,
  type Payment,
} from "@/lib/order-rules";
import { formatNairobi } from "@/lib/poster-time";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { markOrderPaid, setOrderStatus } from "./actions";
import { AutoRefresh } from "./AutoRefresh";
import { CancelOrderButton } from "./CancelOrderButton";

const PAYMENT_BADGES: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-700",
  unpaid: "bg-black/5 text-black/60",
};

function ksh(amount: number) {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}

/** Open orders, oldest first, and those finished in the last day. */
async function loadOrders() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return Promise.all([
    prisma.order.findMany({
      where: { status: { notIn: ["completed", "cancelled"] } },
      orderBy: { createdAt: "asc" },
      include: { items: true },
      take: 200,
    }),
    prisma.order.findMany({
      where: { status: { in: ["completed", "cancelled"] }, updatedAt: { gte: since } },
      orderBy: { updatedAt: "desc" },
      include: { items: true },
      take: 100,
    }),
  ]);
}

export default async function AdminOrdersPage() {
  await requireAdmin();
  const [open, done] = await loadOrders();
  const latestNumber = Math.max(0, ...open.map((order) => order.number));

  return (
    <div>
      <AutoRefresh latestNumber={latestNumber} />
      <h1 className="text-2xl font-light tracking-[-0.03em]">App orders</h1>
      <p className="mt-3 text-sm text-black/50">
        Food and drinks ordered from the Hideaway app, oldest first. This page updates itself every 15 seconds and
        chimes for a new order once you have clicked anywhere on it. An M-Pesa order marked <em>awaiting payment</em>{" "}
        has not been paid yet.
      </p>

      <h2 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-black/60">Open ({open.length})</h2>
      {open.length === 0 ? (
        <p className="mt-3 border border-dashed border-black/20 px-4 py-6 text-sm text-black/55">No open orders.</p>
      ) : (
        <div className="mt-3 grid gap-3">
          {open.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.14em] text-black/60">Finished in the last day</h2>
      {done.length === 0 ? (
        <p className="mt-3 text-sm text-black/45">None yet.</p>
      ) : (
        <div className="mt-3 grid gap-3 opacity-70">
          {done.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

type OrderRow = Awaited<ReturnType<typeof prisma.order.findMany<{ include: { items: true } }>>>[number];

function OrderCard({ order }: { order: OrderRow }) {
  const status = order.status as OrderStatus;
  const fulfilment = order.fulfilment as Fulfilment;
  const awaitingMpesa = order.payment === "mpesa" && order.paymentStatus !== "paid";
  const actions = nextStatuses(status, fulfilment);

  return (
    <article className="rounded-2xl border border-black/10 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-lg font-medium">
          #{order.number} · {FULFILMENT_LABELS[fulfilment] ?? order.fulfilment}
          {order.location ? <span className="font-normal text-black/70">: {order.location}</span> : null}
        </p>
        <p className="text-xs text-black/45">{formatNairobi(order.createdAt)}</p>
      </div>
      <p className="mt-1 text-sm text-black/60">
        {order.name} · <a href={`tel:${order.phone}`} className="underline">{order.phone}</a>
      </p>

      <ul className="mt-3 grid gap-1 text-sm">
        {order.items.map((item) => (
          <li key={item.id}>
            <span className="font-medium">{item.quantity} ×</span> {item.name}
            {item.note ? <span className="text-black/55"> ({item.note})</span> : null}
          </li>
        ))}
      </ul>
      {order.notes ? <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">Note: {order.notes}</p> : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">{ksh(order.total)}</span>
        {order.deliveryFee > 0 ? <span className="text-black/45">(incl. {ksh(order.deliveryFee)} delivery)</span> : null}
        {order.discount > 0 ? (
          <span className="text-black/45">
            after {ksh(order.discount)} off ({order.pointsRedeemed} points)
          </span>
        ) : null}
        <span className="text-black/50">· {PAYMENT_LABELS[order.payment as Payment] ?? order.payment}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs ${PAYMENT_BADGES[order.paymentStatus] ?? PAYMENT_BADGES.unpaid}`}>
          {awaitingMpesa ? (order.paymentStatus === "failed" ? "M-Pesa failed" : "awaiting payment") : order.paymentStatus}
        </span>
        {order.mpesaReceipt ? <span className="text-xs text-black/45">Receipt {order.mpesaReceipt}</span> : null}
        {order.loyaltyAccountId ? (
          <span className="rounded-full bg-[#c8a96b]/20 px-2 py-0.5 text-xs text-[#6b5526]">
            Rewards{order.pointsEarned > 0 ? `: +${order.pointsEarned} points` : ""}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-3">
        <p className="text-sm">
          Status: <strong>{STATUS_LABELS[status] ?? order.status}</strong>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus !== "paid" && order.payment !== "mpesa" && status !== "cancelled" ? (
            <AdminForm action={markOrderPaid} successMessage="Marked as paid.">
              <input type="hidden" name="id" value={order.id} />
              <button type="submit" className="rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-black/70 hover:text-black">
                Mark paid
              </button>
            </AdminForm>
          ) : null}
          {actions.length > 0 ? (
            <AdminForm action={setOrderStatus} successMessage="Order updated." className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={order.id} />
              {actions.map((next) =>
                next === "cancelled" ? (
                  <CancelOrderButton
                    key={next}
                    number={order.number}
                    paidWith={order.paymentStatus === "paid" && order.total > 0 ? PAYMENT_LABELS[order.payment as Payment] ?? order.payment : null}
                    pointsRedeemed={order.pointsRedeemed}
                  />
                ) : (
                  <button
                    key={next}
                    type="submit"
                    name="status"
                    value={next}
                    className="rounded-lg bg-black px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-black/80"
                  >
                    {STATUS_LABELS[next]}
                  </button>
                ),
              )}
            </AdminForm>
          ) : null}
        </div>
      </div>
    </article>
  );
}
