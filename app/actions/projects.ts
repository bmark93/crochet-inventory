"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  saveImage,
  saveAttachment,
  deleteUpload,
  deleteAttachment,
} from "@/lib/files";
import { toIntOrNull } from "@/lib/money";
import type { Prisma } from "@/lib/generated/prisma/client";

type ProjectYarnRow = {
  yarnId: number | null;
  brand: string;
  color: string;
  colorHex: string | null;
  amount: string;
  weightGrams: number | null;
};

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function selectStr(formData: FormData, key: string): string {
  const v = str(formData, key);
  return v.startsWith("__") ? "" : v;
}

function strList(formData: FormData, key: string): string[] {
  return formData.getAll(key).map((v) => (typeof v === "string" ? v : ""));
}

function fileList(formData: FormData, key: string): File[] {
  return formData.getAll(key).filter((v): v is File => v instanceof File);
}

function buildProjectYarnRows(formData: FormData): ProjectYarnRow[] {
  const yarnIds = strList(formData, "yarn_id");
  const brand = strList(formData, "yarn_brand");
  const color = strList(formData, "yarn_color");
  const colorHex = strList(formData, "yarn_color_hex");
  const amount = strList(formData, "yarn_amount");
  const weight = strList(formData, "yarn_weight");

  const rows: ProjectYarnRow[] = [];
  for (let i = 0; i < brand.length; i++) {
    const rowYarnId = toIntOrNull(yarnIds[i] ?? "");
    const rowBrand = brand[i] ?? "";
    const rowColor = color[i] ?? "";
    const rowHex = (colorHex[i] ?? "").trim() || null;
    const rowAmount = amount[i] ?? "";
    const rowWeight = weight[i] ?? "";
    if (!(rowBrand || rowColor || rowAmount || rowWeight || rowYarnId)) continue;
    rows.push({
      yarnId: rowYarnId,
      brand: rowBrand,
      color: rowColor,
      colorHex: rowHex,
      amount: rowAmount,
      weightGrams: toIntOrNull(rowWeight),
    });
  }
  return rows;
}

function projectBaseData(formData: FormData) {
  const deadline = str(formData, "deadline");
  return {
    title: str(formData, "title").trim(),
    customerName: str(formData, "customer_name").trim(),
    contactPlatform: selectStr(formData, "contact_platform"),
    price: str(formData, "price").trim(),
    materialCost: str(formData, "material_cost").trim(),
    deadline: deadline ? new Date(`${deadline}T00:00:00.000Z`) : null,
    status: str(formData, "status") || "active",
    notes: str(formData, "notes"),
    familyGuyEpisodes: toIntOrNull(str(formData, "family_guy_episodes")),
    advanceAmount: str(formData, "advance_amount").trim(),
    isAdvancePaid: str(formData, "is_advance_paid") === "1",
    advancePaymentMethod: selectStr(formData, "advance_payment_method"),
    advanceInvoiceNumber: str(formData, "advance_invoice_number").trim() || null,
    isRemainingPaid: str(formData, "is_remaining_paid") === "1",
    remainingPaymentMethod: selectStr(formData, "remaining_payment_method"),
    finalInvoiceNumber: str(formData, "final_invoice_number").trim() || null,
    shippingMethod: selectStr(formData, "shipping_method"),
  };
}

async function syncCalculationLinks(projectId: number, formData: FormData) {
  const selectedIds = strList(formData, "calculation_ids")
    .map((v) => toIntOrNull(v))
    .filter((v): v is number => v !== null);

  await prisma.priceCalculation.updateMany({
    where: { projectId, id: { notIn: selectedIds } },
    data: { projectId: null },
  });
  if (selectedIds.length > 0) {
    await prisma.priceCalculation.updateMany({
      where: { id: { in: selectedIds } },
      data: { projectId },
    });
  }
}

export async function createProject(formData: FormData) {
  const project = await prisma.project.create({ data: projectBaseData(formData) });

  for (const upload of fileList(formData, "new_photos")) {
    if (upload.size > 0) {
      const filename = await saveImage(upload);
      await prisma.projectPhoto.create({ data: { projectId: project.id, filename } });
    }
  }
  for (const upload of fileList(formData, "new_attachments")) {
    if (upload.size > 0) {
      const { filename, originalName } = await saveAttachment(upload);
      await prisma.projectAttachment.create({
        data: { projectId: project.id, filename, originalName },
      });
    }
  }

  const yarnRows = buildProjectYarnRows(formData);
  for (const row of yarnRows) {
    await prisma.projectYarn.create({ data: { ...row, projectId: project.id } });
  }

  await syncCalculationLinks(project.id, formData);

  revalidatePath("/", "layout");
  redirect(`/projects/${project.id}`);
}

export async function updateProject(id: number, formData: FormData) {
  await prisma.project.findUniqueOrThrow({ where: { id } });

  const data: Prisma.ProjectUpdateInput = projectBaseData(formData);
  await prisma.project.update({ where: { id }, data });

  const deletePhotoIds = strList(formData, "delete_photo_ids")
    .map((v) => toIntOrNull(v))
    .filter((v): v is number => v !== null);
  for (const pid of deletePhotoIds) {
    const photo = await prisma.projectPhoto.findFirst({
      where: { id: pid, projectId: id },
    });
    if (photo) {
      await deleteUpload(photo.filename);
      await prisma.projectPhoto.delete({ where: { id: photo.id } });
    }
  }

  const deleteAttachmentIds = strList(formData, "delete_attachment_ids")
    .map((v) => toIntOrNull(v))
    .filter((v): v is number => v !== null);
  for (const aid of deleteAttachmentIds) {
    const att = await prisma.projectAttachment.findFirst({
      where: { id: aid, projectId: id },
    });
    if (att) {
      await deleteAttachment(att.filename);
      await prisma.projectAttachment.delete({ where: { id: att.id } });
    }
  }

  for (const upload of fileList(formData, "new_photos")) {
    if (upload.size > 0) {
      const filename = await saveImage(upload);
      await prisma.projectPhoto.create({ data: { projectId: id, filename } });
    }
  }
  for (const upload of fileList(formData, "new_attachments")) {
    if (upload.size > 0) {
      const { filename, originalName } = await saveAttachment(upload);
      await prisma.projectAttachment.create({
        data: { projectId: id, filename, originalName },
      });
    }
  }

  const yarnRows = buildProjectYarnRows(formData);
  await prisma.projectYarn.deleteMany({ where: { projectId: id } });
  for (const row of yarnRows) {
    await prisma.projectYarn.create({ data: { ...row, projectId: id } });
  }

  await syncCalculationLinks(id, formData);

  revalidatePath("/", "layout");
  redirect(`/projects/${id}`);
}

export async function deleteProject(id: number, _formData: FormData) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: { photos: true, attachments: true },
  });
  if (project) {
    for (const photo of project.photos) await deleteUpload(photo.filename);
    for (const att of project.attachments) await deleteAttachment(att.filename);
    await deleteAttachment(project.advanceInvoiceFilename);
    await deleteAttachment(project.finalInvoiceFilename);
    await prisma.project.delete({ where: { id } });
  }
  revalidatePath("/", "layout");
  redirect("/projects");
}

export async function setProjectStatus(projectId: number, nextStatus: string) {
  await prisma.project.update({
    where: { id: projectId },
    data: { status: nextStatus },
  });
  revalidatePath("/", "layout");
}

export async function toggleProjectPayment(
  projectId: number,
  kind: "advance" | "remaining"
) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return;
  await prisma.project.update({
    where: { id: projectId },
    data:
      kind === "advance"
        ? { isAdvancePaid: !project.isAdvancePaid }
        : { isRemainingPaid: !project.isRemainingPaid },
  });
  revalidatePath("/", "layout");
}

export async function startTimer(id: number) {
  const running = await prisma.projectTimeEntry.findFirst({
    where: { projectId: id, stoppedAt: null },
  });
  if (!running) {
    await prisma.projectTimeEntry.create({
      data: { projectId: id, startedAt: new Date() },
    });
  }
  revalidatePath("/", "layout");
}

export async function stopTimer(id: number, note?: string) {
  const running = await prisma.projectTimeEntry.findFirst({
    where: { projectId: id, stoppedAt: null },
  });
  if (running) {
    await prisma.projectTimeEntry.update({
      where: { id: running.id },
      data: {
        stoppedAt: new Date(),
        ...(note?.trim() ? { note: note.trim() } : {}),
      },
    });
  }
  revalidatePath("/", "layout");
}

export async function deleteTimeEntry(entryId: number) {
  await prisma.projectTimeEntry.deleteMany({
    where: { id: entryId },
  });
  revalidatePath("/", "layout");
}

export async function addManualTimeEntry(
  projectId: number,
  minutes: number,
  note?: string
) {
  const safeMinutes = Math.max(1, Math.min(24 * 60, Math.round(minutes)));
  const stoppedAt = new Date();
  const startedAt = new Date(stoppedAt.getTime() - safeMinutes * 60 * 1000);
  await prisma.projectTimeEntry.create({
    data: {
      projectId,
      startedAt,
      stoppedAt,
      note: note?.trim() || null,
    },
  });
  revalidatePath("/", "layout");
}

export async function updateTimeEntry(
  entryId: number,
  minutes: number,
  note: string
) {
  const entry = await prisma.projectTimeEntry.findUnique({
    where: { id: entryId },
  });
  if (!entry || !entry.startedAt) return;

  const safeMinutes = Math.max(1, Math.min(24 * 60, Math.round(minutes)));
  const newStoppedAt = new Date(
    entry.startedAt.getTime() + safeMinutes * 60 * 1000
  );

  await prisma.projectTimeEntry.update({
    where: { id: entryId },
    data: {
      stoppedAt: newStoppedAt,
      note: note.trim() || null,
    },
  });
  revalidatePath("/", "layout");
}

export async function startStandaloneTimer() {
  const running = await prisma.projectTimeEntry.findFirst({
    where: { projectId: null, stoppedAt: null },
  });
  if (!running) {
    await prisma.projectTimeEntry.create({
      data: { projectId: null, startedAt: new Date() },
    });
  }
  revalidatePath("/", "layout");
}

export async function stopStandaloneTimer(
  entryId: number,
  projectId: number,
  note?: string,
  overrideMinutes?: number
) {
  const entry = await prisma.projectTimeEntry.findUnique({
    where: { id: entryId },
  });
  if (!entry || !entry.startedAt) return;

  let stoppedAt = new Date();
  if (
    typeof overrideMinutes === "number" &&
    Number.isFinite(overrideMinutes) &&
    overrideMinutes >= 1
  ) {
    const safeMinutes = Math.max(1, Math.min(24 * 60, Math.round(overrideMinutes)));
    stoppedAt = new Date(entry.startedAt.getTime() + safeMinutes * 60 * 1000);
  }

  await prisma.projectTimeEntry.update({
    where: { id: entryId },
    data: {
      projectId,
      stoppedAt,
      note: note?.trim() || null,
    },
  });
  revalidatePath("/", "layout");
}

export async function discardStandaloneTimer(entryId: number) {
  await prisma.projectTimeEntry.deleteMany({
    where: { id: entryId, projectId: null, stoppedAt: null },
  });
  revalidatePath("/", "layout");
}
