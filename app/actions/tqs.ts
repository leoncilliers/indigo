"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { canUserAccessContract } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { sendNotificationEmail } from "@/lib/notifications/email";
import {
  fetchContractById,
  fetchProjectById,
  getNextTqNumber,
  isSupabaseConfigured,
} from "@/lib/supabase/data";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { contracts, projects, tqs, tqStatusHistory } from "@/lib/mock-data";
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

  if (!(await canUserAccessContract(profile, parsed.data.contractId))) {
    redirect("/tqs/new?error=access");
  }

  const now = new Date().toISOString();
  const tqId = crypto.randomUUID();

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      redirect("/tqs/new?error=config");
    }

    const contract = await fetchContractById(parsed.data.contractId);
    const project = contract ? await fetchProjectById(contract.projectId) : null;
    if (!contract || !project) {
      redirect("/tqs/new?error=notfound");
    }

    const number = await getNextTqNumber(
      project.code,
      contract.code,
      parsed.data.contractId,
    );
    if (!number) {
      redirect("/tqs/new?error=number");
    }

    const { error: insertError } = await supabase.from("tqs").insert({
      id: tqId,
      project_id: parsed.data.projectId,
      contract_id: parsed.data.contractId,
      number,
      title: parsed.data.title,
      description: parsed.data.description,
      discipline: parsed.data.discipline,
      location: parsed.data.location,
      status: "draft",
      due_date: parsed.data.dueDate || null,
      requester_id: profile.id,
      assignee_id: null,
      created_at: now,
      updated_at: now,
    });

    if (insertError) {
      redirect("/tqs/new?error=insert");
    }

    await supabase.from("tq_status_history").insert({
      tq_id: tqId,
      from_status: null,
      to_status: "draft",
      changed_by: profile.id,
      note: null,
      created_at: now,
    });
  } else {
    const project = projects.find((p) => p.id === parsed.data.projectId);
    const contract = contracts.find((c) => c.id === parsed.data.contractId);
    const projectCode = project?.code ?? "PRJ";
    const contractCode = contract?.code ?? "CTR";
    const count = tqs.filter((t) => t.contractId === parsed.data.contractId).length;
    const number = `${projectCode}-${contractCode}-TQ-${String(count + 1).padStart(3, "0")}`;

    tqs.push({
      id: tqId,
      projectId: parsed.data.projectId,
      contractId: parsed.data.contractId,
      number,
      title: parsed.data.title,
      description: parsed.data.description,
      discipline: parsed.data.discipline,
      location: parsed.data.location,
      status: "draft",
      dueDate: parsed.data.dueDate || null,
      requesterId: profile.id,
      assigneeId: null,
      createdAt: now,
      updatedAt: now,
    });

    tqStatusHistory.push({
      id: crypto.randomUUID(),
      tqId,
      fromStatus: null,
      toStatus: "draft",
      changedBy: profile.id,
      note: null,
      createdAt: now,
    });
  }

  const event: NotificationEvent = {
    id: crypto.randomUUID(),
    tqId,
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

  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      redirect("/tqs");
    }

    const { data: existing } = await supabase
      .from("tqs")
      .select("status")
      .eq("id", parsed.data.tqId)
      .single();

    if (!existing) {
      redirect("/tqs");
    }

    const { error: updateError } = await supabase
      .from("tqs")
      .update({
        status: parsed.data.toStatus,
        updated_at: now,
      })
      .eq("id", parsed.data.tqId);

    if (updateError) {
      redirect("/tqs");
    }

    await supabase.from("tq_status_history").insert({
      tq_id: parsed.data.tqId,
      from_status: existing.status,
      to_status: parsed.data.toStatus,
      changed_by: profile.id,
      note: null,
      created_at: now,
    });
  } else {
    const tq = tqs.find((item) => item.id === parsed.data.tqId);
    if (!tq) {
      redirect("/tqs");
    }

    const fromStatus = tq.status;
    tq.status = parsed.data.toStatus;
    tq.updatedAt = now;

    tqStatusHistory.push({
      id: crypto.randomUUID(),
      tqId: parsed.data.tqId,
      fromStatus,
      toStatus: parsed.data.toStatus,
      changedBy: profile.id,
      note: null,
      createdAt: now,
    });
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
  revalidatePath("/tqs");
}
