"use server";

import { revalidatePath } from "next/cache";
import { AdminInputError, adminAction, requiredText, type ActionResult } from "@/lib/admin-action";
import { awardPoints, refundPoints } from "@/lib/loyalty";
import { ORDER_STATUSES, nextStatuses, type Fulfilment, type OrderStatus } from "@/lib/order-rules";
import { prisma } from "@/lib/prisma";

export async function setOrderStatus(formData: FormData): Promise<ActionResult> {
  return adminAction("setOrderStatus", async () => {
    const id = requiredText(formData, "id", { label: "Order ID" });
    const status = requiredText(formData, "status", { label: "Status" }) as OrderStatus;
    if (!ORDER_STATUSES.includes(status)) throw new AdminInputError("Choose a valid status.");

    const order = await prisma.order.findUnique({ where: { id }, select: { status: true, fulfilment: true } });
    if (!order) throw new AdminInputError("This order no longer exists. Refresh the page.");
    if (!nextStatuses(order.status as OrderStatus, order.fulfilment as Fulfilment).includes(status)) {
      throw new AdminInputError("Someone else has just updated this order. Refresh the page.");
    }
    await prisma.$transaction(async (tx) => {
      // Only moves the order if no one else has moved it since this page loaded.
      const moved = await tx.order.updateMany({ where: { id, status: order.status }, data: { status } });
      if (moved.count === 0) throw new AdminInputError("Someone else has just updated this order. Refresh the page.");
      if (status === "completed") await awardPoints(id, tx);
      if (status === "cancelled") await refundPoints(id, tx);
    });
    revalidatePath("/admin/orders");
  });
}

/** For cash, card or room-bill orders: staff record that the guest has paid. */
export async function markOrderPaid(formData: FormData): Promise<ActionResult> {
  return adminAction("markOrderPaid", async () => {
    const id = requiredText(formData, "id", { label: "Order ID" });
    await prisma.order.update({ where: { id }, data: { paymentStatus: "paid" } });
    revalidatePath("/admin/orders");
  });
}
