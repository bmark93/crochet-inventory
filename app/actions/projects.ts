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
  brand: string;
  color: string;
  amount: string;
  weightGrams: number | null;
};

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function file(formData: FormData, key: string): File | null {
  const v = formData.get(key);
  return v instanceof File && v.size > 0 ? v : null;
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
  const brand = strList(formData, "yarn_brand");
  const color = strList(formData, "yarn_color");
  const amount = strList(formData, "yarn_amount");
  const weight = strList(formData, "yarn_weight");

  const rows: ProjectYarnRow[] = [];
  for (let i = 0; i < brand.length; i++) {
    const rowBrand = brand[i] ?? "";
    const rowColor = color[i] ?? "";
    const rowAmount = amount[i] ?? "";
    const rowWeight = weight[i] ?? "";
    if (!(rowBrand || rowColor || rowAmount || rowWeight)) continue;
    rows.push({
      brand: rowBrand,
      color: rowColor,
      amount: rowAmount,
      weightGrams: toIntOrNull(rowWeight),
    });
  }
  return rows;
}

function projectBaseData(formData: FormData) {
  const deadline = str(formData, "deadline");
  return {
    title: str(formData, "title"),
    customerName: str(formData, "customer_name"),
    contactPlatform: selectStr(formData, "contact_platform"),
    price: str(formData, "price"),
    materialCost: str(formData, "material_cost"),
    deadline: deadline ? new Date(`${deadline}T00:00:00.000Z`) : null,
    status: str(formData, "status") || "active",
    notes: str(formData, "notes"),
    familyGuyEpisodes: toIntOrNull(str(formData, "family_guy_episodes")),
    advanceAmount: str(formData, "advance_amount"),
    isAdvancePaid: str(formData, "is_advance_paid") === "1",
    advancePaymentMethod: selectStr(formData, "advance_payment_method"),
    isRemainingPaid: str(formData, "is_remaining_paid") === "1",
    remainingPaymentMethod: selectStr(formData, "remaining_payment_method"),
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

  const advanceInvoice = file(formData, "advance_invoice");
  const finalInvoice = file(formData, "final_invoice");
  const invoiceUpdate: Prisma.ProjectUpdateInput = {};
  if (advanceInvoice) {
    const { filename, originalName } = await saveAttachment(advanceInvoice);
    invoiceUpdate.advanceInvoiceFilename = filename;
    invoiceUpdate.advanceInvoiceOriginal = originalName;
  }
  if (finalInvoice) {
    const { filename, originalName } = await saveAttachment(finalInvoice);
    invoiceUpdate.finalInvoiceFilename = filename;
    invoiceUpdate.finalInvoiceOriginal = originalName;
  }
  if (Object.keys(invoiceUpdate).length > 0) {
    await prisma.project.update({ where: { id: project.id }, data: invoiceUpdate });
  }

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

  revalidatePath("/projects");
  revalidatePath("/calculator");
  redirect(`/projects/${project.id}`);
}

export async function updateProject(id: number, formData: FormData) {
  const project = await prisma.project.findUniqueOrThrow({ where: { id } });

  const data: Prisma.ProjectUpdateInput = projectBaseData(formData);

  const advanceInvoice = file(formData, "advance_invoice");
  const finalInvoice = file(formData, "final_invoice");
  if (advanceInvoice) {
    await deleteAttachment(project.advanceInvoiceFilename);
    const { filename, originalName } = await saveAttachment(advanceInvoice);
    data.advanceInvoiceFilename = filename;
    data.advanceInvoiceOriginal = originalName;
  } else if (str(formData, "delete_advance_invoice") === "1") {
    await deleteAttachment(project.advanceInvoiceFilename);
    data.advanceInvoiceFilename = null;
    data.advanceInvoiceOriginal = null;
  }
  if (finalInvoice) {
    await deleteAttachment(project.finalInvoiceFilename);
    const { filename, originalName } = await saveAttachment(finalInvoice);
    data.finalInvoiceFilename = filename;
    data.finalInvoiceOriginal = originalName;
  } else if (str(formData, "delete_final_invoice") === "1") {
    await deleteAttachment(project.finalInvoiceFilename);
    data.finalInvoiceFilename = null;
    data.finalInvoiceOriginal = null;
  }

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

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  revalidatePath("/calculator");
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
  revalidatePath("/projects");
  redirect("/projects");
}

export async function startTimer(id: number, _formData: FormData) {
  const running = await prisma.projectTimeEntry.findFirst({
    where: { projectId: id, stoppedAt: null },
  });
  if (!running) {
    await prisma.projectTimeEntry.create({
      data: { projectId: id, startedAt: new Date() },
    });
  }
  revalidatePath(`/projects/${id}`);
  redirect(`/projects/${id}`);
}

export async function stopTimer(id: number, _formData: FormData) {
  const running = await prisma.projectTimeEntry.findFirst({
    where: { projectId: id, stoppedAt: null },
  });
  if (running) {
    await prisma.projectTimeEntry.update({
      where: { id: running.id },
      data: { stoppedAt: new Date() },
    });
  }
  revalidatePath(`/projects/${id}`);
  redirect(`/projects/${id}`);
}
