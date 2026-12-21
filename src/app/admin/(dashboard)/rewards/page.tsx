import { formatNairobi } from "@/lib/poster-time";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { CloseAccountButton } from "./CloseAccountButton";

export default async function AdminRewardsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const query = ((await searchParams).q ?? "").trim().toLowerCase().slice(0, 254);

  const [accounts, total] = await Promise.all([
    prisma.loyaltyAccount.findMany({
      where: query ? { email: { contains: query } } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { _count: { select: { orders: true } } },
    }),
    prisma.loyaltyAccount.count(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-light tracking-[-0.03em]">Hideaway Rewards</h1>
      <p className="mt-3 text-sm text-black/50">
        Guests who joined Rewards in the app ({total.toLocaleString("en-KE")} in all). When a guest asks for their account
        to be closed, find them here and close it: their email address, points and history are deleted, and their past
        orders stay for the accounts without their email.
      </p>

      <form className="mt-6 flex gap-2" role="search">
        <label htmlFor="rewards-search" className="sr-only">Search by email</label>
        <input
          id="rewards-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by email"
          className="w-full max-w-sm rounded-lg border border-black/15 bg-white px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg bg-black px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white">
          Search
        </button>
      </form>

      {accounts.length === 0 ? (
        <p className="mt-6 border border-dashed border-black/20 px-4 py-6 text-sm text-black/55">
          {query ? `No account matches “${query}”.` : "No one has joined Rewards yet."}
        </p>
      ) : (
        <div className="mt-6 grid gap-3">
          {accounts.map((account) => (
            <article key={account.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-5">
              <div>
                <p className="font-medium">{account.email}</p>
                <p className="mt-1 text-sm text-black/55">
                  {account.points.toLocaleString("en-KE")} points · {account._count.orders} order
                  {account._count.orders === 1 ? "" : "s"} · joined {formatNairobi(account.createdAt)}
                </p>
              </div>
              <CloseAccountButton id={account.id} email={account.email} points={account.points} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
