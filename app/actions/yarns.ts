"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { saveImage, deleteUpload } from "@/lib/files";
import { toIntOrNull } from "@/lib/money";

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function file(formData: FormData, key: string): File | null {
  const v = formData.get(key);
  return v instanceof File && v.size > 0 ? v : null;
}

export async function createYarn(formData: FormData) {
  const photo = file(formData, "photo");
  const photoFilename = photo ? await saveImage(photo) : null;

  const yarn = await prisma.yarn.create({
    data: {
      brand: str(formData, "brand"),
      material: str(formData, "material"),
      thickness: str(formData, "thickness"),
      colorName: str(formData, "color_name"),
      colorHex: str(formData, "color_hex") || "#cccccc",
      notes: str(formData, "notes"),
      quantity: Math.max(0, toIntOrNull(str(formData, "quantity")) ?? 1),
      weightGrams: toIntOrNull(str(formData, "weight_grams")),
      barcode: str(formData, "barcode"),
      webshop: str(formData, "webshop"),
      costPrice: str(formData, "cost_price"),
      photoFilename,
    },
  });

  revalidatePath("/yarns");
  redirect(`/yarns/${yarn.id}`);
}

export async function updateYarn(id: number, formData: FormData) {
  const yarn = await prisma.yarn.findUniqueOrThrow({ where: { id } });

  const photo = file(formData, "photo");
  let photoFilename = yarn.photoFilename;
  if (photo) {
    await deleteUpload(yarn.photoFilename);
    photoFilename = await saveImage(photo);
  } else if (str(formData, "delete_photo") === "1") {
    await deleteUpload(yarn.photoFilename);
    photoFilename = null;
  }

  await prisma.yarn.update({
    where: { id },
    data: {
      brand: str(formData, "brand"),
      material: str(formData, "material"),
      thickness: str(formData, "thickness"),
      colorName: str(formData, "color_name"),
      colorHex: str(formData, "color_hex") || "#cccccc",
      notes: str(formData, "notes"),
      quantity: Math.max(0, toIntOrNull(str(formData, "quantity")) ?? 1),
      weightGrams: toIntOrNull(str(formData, "weight_grams")),
      barcode: str(formData, "barcode"),
      webshop: str(formData, "webshop"),
      costPrice: str(formData, "cost_price"),
      photoFilename,
    },
  });

  revalidatePath("/", "layout");
  redirect(`/yarns/${id}`);
}

export async function adjustYarnQuantity(id: number, delta: number) {
  const yarn = await prisma.yarn.findUnique({ where: { id } });
  if (!yarn) return;
  const nextQty = Math.max(0, (yarn.quantity ?? 0) + delta);
  await prisma.yarn.update({
    where: { id },
    data: { quantity: nextQty },
  });
  revalidatePath("/", "layout");
}

export async function deleteYarn(id: number, _formData: FormData) {
  const yarn = await prisma.yarn.findUnique({ where: { id } });
  if (yarn) {
    await deleteUpload(yarn.photoFilename);
    await prisma.yarn.delete({ where: { id } });
  }
  revalidatePath("/yarns");
  redirect("/yarns");
}
