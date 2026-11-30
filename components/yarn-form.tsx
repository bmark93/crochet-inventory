"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { THICKNESS_OPTIONS } from "@/lib/constants";
import type { getDictionary } from "@/lib/i18n/dictionaries";
import type { Yarn } from "@/lib/generated/prisma/client";

export function YarnForm({
  yarn,
  allBrands,
  allMaterials,
  action,
  t,
}: {
  yarn: Yarn | null;
  allBrands: string[];
  allMaterials: string[];
  action: (formData: FormData) => void;
  t: ReturnType<typeof getDictionary>;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [deletePhoto, setDeletePhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const f = t.yarns.form;

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (fileInputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInputRef.current.files = dt.files;
    }
    setDeletePhoto(false);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href={yarn ? `/yarns/${yarn.id}` : "/yarns"} />}
        >
          ←
        </Button>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {yarn ? f.titleEdit : f.titleAdd}
        </h1>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <Label className="mb-2 block">{f.photo}</Label>

          {yarn?.photoFilename && !preview && !deletePhoto && (
            <div className="mb-3">
              <img
                src={`/uploads/${yarn.photoFilename}`}
                alt={f.currentPhoto}
                className="mb-2 max-h-64 rounded-xl object-contain"
              />
              <div className="flex items-center gap-2">
                <Checkbox
                  id="deletePhoto"
                  checked={deletePhoto}
                  onCheckedChange={(v) => setDeletePhoto(v === true)}
                />
                <label
                  htmlFor="deletePhoto"
                  className="cursor-pointer text-sm text-destructive"
                >
                  {f.deletePhoto}
                </label>
              </div>
            </div>
          )}
          {deletePhoto && (
            <input type="hidden" name="delete_photo" value="1" />
          )}

          {preview && (
            <img
              src={preview}
              alt={f.preview}
              className="mx-auto mb-3 block max-h-64 rounded-xl object-contain"
            />
          )}

          <label
            className={`block cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-colors ${
              dragOver ? "border-berry bg-berry/5" : "border-berry/30 bg-berry/5"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            <UploadCloud className="mx-auto mb-1 size-8 text-berry" />
            <div className="text-sm font-semibold">
              {f.dropzone}
            </div>
            <div className="text-xs text-muted-foreground">
              {f.dropzoneHint}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              name="photo"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="brand" className="mb-1.5">
                {f.brand}
              </Label>
              <Input
                id="brand"
                name="brand"
                list="brandList"
                placeholder={f.brandPlaceholder}
                defaultValue={yarn?.brand ?? ""}
              />
              <datalist id="brandList">
                {allBrands.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
            <div>
              <Label htmlFor="material" className="mb-1.5">
                {f.material}
              </Label>
              <Input
                id="material"
                name="material"
                list="materialList"
                placeholder={f.materialPlaceholder}
                defaultValue={yarn?.material ?? ""}
              />
              <datalist id="materialList">
                {allMaterials.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <Label htmlFor="thickness" className="mb-1.5">
            {f.thickness}
          </Label>
          <Select name="thickness" defaultValue={yarn?.thickness ?? undefined}>
            <SelectTrigger id="thickness" className="w-full">
              <SelectValue placeholder={f.choose} />
            </SelectTrigger>
            <SelectContent>
              {THICKNESS_OPTIONS.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <Label className="mb-1.5 block">{f.color}</Label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="color_hex"
              defaultValue={yarn?.colorHex ?? "#cccccc"}
              className="h-11 w-13 cursor-pointer rounded-lg border"
            />
            <Input
              name="color_name"
              placeholder={f.colorNamePlaceholder}
              defaultValue={yarn?.colorName ?? ""}
              className="flex-1"
            />
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <Label htmlFor="quantity" className="mb-1.5">
                {f.quantity}
              </Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min={0}
                defaultValue={yarn?.quantity ?? 1}
              />
            </div>
            <div>
              <Label htmlFor="weight_grams" className="mb-1.5">
                {f.weight}
              </Label>
              <Input
                id="weight_grams"
                name="weight_grams"
                type="number"
                min={0}
                placeholder={f.weightPlaceholder}
                defaultValue={yarn?.weightGrams ?? ""}
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="notes" className="mb-1.5">
                {f.notes}
              </Label>
              <Textarea
                id="notes"
                name="notes"
                rows={1}
                placeholder={f.notesPlaceholder}
                defaultValue={yarn?.notes ?? ""}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            {f.procurement}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="barcode" className="mb-1.5">
                {f.barcode}
              </Label>
              <Input
                id="barcode"
                name="barcode"
                placeholder={f.barcodePlaceholder}
                defaultValue={yarn?.barcode ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="webshop" className="mb-1.5">
                {f.webshop}
              </Label>
              <Input
                id="webshop"
                name="webshop"
                placeholder={f.webshopPlaceholder}
                defaultValue={yarn?.webshop ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="cost_price" className="mb-1.5">
                {f.costPrice}
              </Label>
              <Input
                id="cost_price"
                name="cost_price"
                placeholder={f.costPricePlaceholder}
                defaultValue={yarn?.costPrice ?? ""}
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-18 z-10 flex items-center gap-2.5 rounded-2xl border bg-card/92 p-3 shadow-lg backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <Button type="submit" className="min-h-11 flex-1 rounded-xl px-6 font-bold sm:flex-none">
            <Check className="size-4" /> {t.common.save}
          </Button>
          <Button
            variant="outline"
            className="min-h-11 rounded-xl px-5"
            render={<Link href={yarn ? `/yarns/${yarn.id}` : "/yarns"} />}
          >
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </div>
  );
}
