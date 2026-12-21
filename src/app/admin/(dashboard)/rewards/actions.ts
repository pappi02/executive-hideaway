"use server";

import { revalidatePath } from "next/cache";
import { adminAction, requiredText, type ActionResult } from "@/lib/admin-action";
import { closeAccount } from "@/lib/loyalty";

export async function closeRewardsAccount(formData: FormData): Promise<ActionResult> {
  return adminAction("closeRewardsAccount", async () => {
    const id = requiredText(formData, "id", { label: "Account ID" });
    await closeAccount(id);
    revalidatePath("/admin/rewards");
  });
}
