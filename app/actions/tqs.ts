"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { canUserAccessContract } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { sendNotificationEmail } from "@/lib/notifications/email";
import { createTqSchema, transitionTqSchema } from "@/lib/validation/tq";
import type { NotificationEvent } from "@/lib/types";

export async function createTqAction(formData: FormData): Promise<void> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const parsed = createTqSchema.safeParse({
    projectId: formData.get("projectId"),
    contractId: formData.get("contractId"),
    title: formData.get("title"),
    description: formData.get("description"),
    discipline: formData.get("discipline"),
    location: formData.get("location"),
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    redirect("/tqs/new?error=validation");
  }

  if (!canUserAccessContract(profile, parsed.data.contractId)) {
    redirect("/tqs/new?error=access");
  }

  const event: NotificationEvent = {
    id: crypto.randomUUID(),
    tqId: "pending",
    eventType: "submitted",
    recipientEmail: profile.email,
    sentAt: null,
    metadata: {
      title: parsed.data.title,
      contractId: parsed.data.contractId,
    },
  };

  await sendNotificationEmail(event);
  revalidatePath("/tqs");
  redirect("/tqs");
}

export async function transitionTqAction(formData: FormData): Promise<void> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const parsed = transitionTqSchema.safeParse({
    tqId: formData.get("tqId"),
    toStatus: formData.get("toStatus"),
  });

  if (!parsed.success) {
    redirect("/tqs");
  }

  const event: NotificationEvent = {
    id: crypto.randomUUID(),
    tqId: parsed.data.tqId,
    eventType: "status_changed",
    recipientEmail: profile.email,
    sentAt: null,
    metadata: {
      toStatus: parsed.data.toStatus,
    },
  };

  await sendNotificationEmail(event);
  revalidatePath(`/tqs/${parsed.data.tqId}`);
}
