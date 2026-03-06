"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { canUserAccessContract } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { contracts, tqAttachments, tqs } from "@/lib/mock-data";
import { fetchTqById } from "@/lib/supabase/data";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/data";

export async function uploadAttachmentAction(formData: FormData): Promise<void> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const tqId = formData.get("tqId");
  const file = formData.get("file");
  if (typeof tqId !== "string" || !(file instanceof File)) {
    return;
  }

  const tq = isSupabaseConfigured()
    ? await fetchTqById(tqId)
    : tqs.find((item) => item.id === tqId) ?? null;
  if (!tq) {
    return;
  }

  if (!(await canUserAccessContract(profile, tq.contractId))) {
    redirect("/tqs");
  }

  const supabase = await getSupabaseServerClient();
  const storagePath = `${tq.contractId}/${tqId}/${Date.now()}-${file.name}`;

  if (supabase) {
    await supabase.storage.from("tq-attachments").upload(storagePath, file, { upsert: false });

    await supabase.from("tq_attachments").insert({
      tq_id: tqId,
      filename: file.name,
      storage_path: storagePath,
      mime_type: file.type || "application/octet-stream",
      size_bytes: file.size,
      uploaded_by: profile.id,
    });
  } else {
    const contract = contracts.find((item) => item.id === tq.contractId);
    tqAttachments.push({
      id: crypto.randomUUID(),
      tqId,
      filename: file.name,
      storagePath: `contracts/${contract?.code ?? tq.contractId}/tqs/${tqId}/${file.name}`,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      uploadedBy: profile.id,
      createdAt: new Date().toISOString(),
    });
  }

  revalidatePath(`/tqs/${tqId}`);
}
