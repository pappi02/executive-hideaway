"use client";

import { AdminForm } from "@/components/admin/AdminForm";
import { closeRewardsAccount } from "./actions";

/** Closes a guest's Rewards account after a confirmation; it can't be undone. */
export function CloseAccountButton({ id, email, points }: { id: string; email: string; points: number }) {
  return (
    <AdminForm action={closeRewardsAccount} successMessage={`Rewards account for ${email} closed.`}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="text-[10px] font-semibold uppercase tracking-[0.12em] text-red-600/70 hover:text-red-600"
        onClick={(event) => {
          const message = [
            `Close the Rewards account for ${email}? This can't be undone.`,
            points > 0 ? `Their ${points.toLocaleString("en-KE")} points will be lost.` : null,
            "Their email address, points history and app sign-ins are deleted. Their past orders stay, without their email.",
          ]
            .filter(Boolean)
            .join("\n\n");
          if (!confirm(message)) event.preventDefault();
        }}
      >
        Close account
      </button>
    </AdminForm>
  );
}
