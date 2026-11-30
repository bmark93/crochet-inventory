"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { toIntOrNull } from "@/lib/money";

const COST_KEYS = [
  "yarn_price",
  "pattern_price",
  "labor_cost",
  "stuffing_cost",
  "packaging_cost",
  "extras_cost",
  "shipping_cost",
  "other_cost",
] as const;

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function calculationData(formData: FormData) {
  const costs = Object.fromEntries(
    COST_KEYS.map((key) => [key, toIntOrNull(str(formData, key)) ?? 0])
  ) as Record<(typeof COST_KEYS)[number], number>;

  const total = COST_KEYS.reduce((sum, key) => sum + costs[key], 0);

  return {
    title: str(formData, "title"),
    yarnPrice: costs.yarn_price,
    patternPrice: costs.pattern_price,
    laborCost: costs.labor_cost,
    stuffingCost: costs.stuffing_cost,
    packagingCost: costs.packaging_cost,
    extrasCost: costs.extras_cost,
    shippingCost: costs.shipping_cost,
    otherCost: costs.other_cost,
    total,
  };
}

export async function createCalculation(formData: FormData) {
  const calculation = await prisma.priceCalculation.create({
    data: calculationData(formData),
  });

  revalidatePath("/", "layout");
  redirect(`/calculator/${calculation.id}`);
}

export async function updateCalculation(id: number, formData: FormData) {
  const calculation = await prisma.priceCalculation.update({
    where: { id },
    data: calculationData(formData),
  });

  revalidatePath("/", "layout");
  redirect(`/calculator/${calculation.id}`);
}

export async function duplicateCalculation(id: number) {
  const src = await prisma.priceCalculation.findUniqueOrThrow({ where: { id } });
  const copy = await prisma.priceCalculation.create({
    data: {
      title: src.title ? `${src.title} (2)` : null,
      yarnPrice: src.yarnPrice,
      patternPrice: src.patternPrice,
      laborCost: src.laborCost,
      stuffingCost: src.stuffingCost,
      packagingCost: src.packagingCost,
      extrasCost: src.extrasCost,
      shippingCost: src.shippingCost,
      otherCost: src.otherCost,
      total: src.total,
    },
  });
  revalidatePath("/", "layout");
  redirect(`/calculator/${copy.id}`);
}

export async function deleteCalculation(id: number, _formData: FormData) {
  const calculation = await prisma.priceCalculation.delete({ where: { id } });

  revalidatePath("/calculator");
  if (calculation.projectId) revalidatePath(`/projects/${calculation.projectId}`);
  redirect("/calculator");
}
