"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { saveImage, deleteUpload } from "@/lib/files";

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export async function createSample(formData: FormData) {
  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    throw new Error("Válassz egy képet");
  }
  const filename = await saveImage(photo);

  await prisma.sample.create({
    data: {
      filename,
      title: str(formData, "title"),
      notes: str(formData, "notes"),
    },
  });

  revalidatePath("/samples");
  redirect("/samples");
}

export async function updateSample(id: number, formData: FormData) {
  const sample = await prisma.sample.findUniqueOrThrow({ where: { id } });
  const photo = formData.get("photo");
  let filename = sample.filename;
  if (photo instanceof File && photo.size > 0) {
    await deleteUpload(sample.filename);
    filename = await saveImage(photo);
  }
  await prisma.sample.update({
    where: { id },
    data: {
      filename,
      title: str(formData, "title"),
      notes: str(formData, "notes"),
    },
  });
  revalidatePath("/samples");
  revalidatePath(`/samples/${id}`);
  redirect(`/samples/${id}`);
}

export async function deleteSample(id: number, _formData: FormData) {
  const sample = await prisma.sample.findUnique({ where: { id } });
  if (sample) {
    await deleteUpload(sample.filename);
    await prisma.sample.delete({ where: { id } });
  }
  revalidatePath("/samples");
  redirect("/samples");
}
