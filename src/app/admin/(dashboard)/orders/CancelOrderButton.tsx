"use client";

/**
 * The Cancel button on an order card. Cancelling can't be undone, so staff
 * confirm first, and are reminded of anything the guest has already paid.
 */
export function CancelOrderButton({ number, paidWith, pointsRedeemed }: { number: number; paidWith: string | null; pointsRedeemed: number }) {
  const notes = [
    paidWith ? `This order has been paid (${paidWith}): refund the guest separately.` : null,
    pointsRedeemed > 0 ? `The ${pointsRedeemed} Rewards points they used will be returned.` : null,
  ].filter(Boolean);

  return (
    <button
      type="submit"
      name="status"
      value="cancelled"
      className="rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-red-600/70 hover:text-red-600"
      onClick={(event) => {
        if (!confirm([`Cancel order #${number}? This can't be undone.`, ...notes].join("\n\n"))) {
          event.preventDefault();
        }
      }}
    >
      Cancel
    </button>
  );
}
