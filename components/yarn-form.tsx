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
import type { Yarn } from "@/lib/generated/prisma/client";

export function YarnForm({
  yarn,
  allBrands,
  allMaterials,
  action,
}: {
  yarn: Yarn | null;
  allBrands: string[];
  allMaterials: string[];
  action: (formData: FormData) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [deletePhoto, setDeletePhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    if (fileInputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(f);
      fileInputRef.current.files = dt.files;
    }
    setDeletePhoto(false);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          render={<Link href={yarn ? `/yarns/${yarn.id}` : "/yarns"} />}
        >
          ←
        </Button>
        <h1
          className="text-2xl font-bold"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {yarn ? "Fonal szerkesztése" : "Új fonal"}
        </h1>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <Label className="mb-2 block">Fénykép</Label>

          {yarn?.photoFilename && !preview && !deletePhoto && (
            <div className="mb-3">
              <img
                src={`/uploads/${yarn.photoFilename}`}
                alt="jelenlegi kép"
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
                  Fotó törlése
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
              alt="előnézet"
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
              Kattints vagy húzd ide a képet
            </div>
            <div className="text-xs text-muted-foreground">
              JPG, PNG, WebP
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
                Márka
              </Label>
              <Input
                id="brand"
                name="brand"
                list="brandList"
                placeholder="pl. Drops, Alize, Lang…"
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
                Anyag
              </Label>
              <Input
                id="material"
                name="material"
                list="materialList"
                placeholder="pl. 100% gyapjú, pamut…"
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
            Vastagság
          </Label>
          <Select name="thickness" defaultValue={yarn?.thickness ?? undefined}>
            <SelectTrigger id="thickness" className="w-full">
              <SelectValue placeholder="— Válassz —" />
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
          <Label className="mb-1.5 block">Szín</Label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="color_hex"
              defaultValue={yarn?.colorHex ?? "#cccccc"}
              className="h-11 w-13 cursor-pointer rounded-lg border"
            />
            <Input
              name="color_name"
              placeholder="Szín neve (pl. Tengerkék, Mályva…)"
              defaultValue={yarn?.colorName ?? ""}
              className="flex-1"
            />
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <Label htmlFor="quantity" className="mb-1.5">
                Darabszám
              </Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min={1}
                defaultValue={yarn?.quantity ?? 1}
              />
            </div>
            <div>
              <Label htmlFor="weight_grams" className="mb-1.5">
                Súly (g)
              </Label>
              <Input
                id="weight_grams"
                name="weight_grams"
                type="number"
                min={0}
                placeholder="pl. 50"
                defaultValue={yarn?.weightGrams ?? ""}
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="notes" className="mb-1.5">
                Megjegyzés
              </Label>
              <Textarea
                id="notes"
                name="notes"
                rows={1}
                placeholder="pl. tű méret…"
                defaultValue={yarn?.notes ?? ""}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Beszerzés
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="barcode" className="mb-1.5">
                Vonalkód
              </Label>
              <Input
                id="barcode"
                name="barcode"
                placeholder="pl. 5901234123457"
                defaultValue={yarn?.barcode ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="webshop" className="mb-1.5">
                Webshop
              </Label>
              <Input
                id="webshop"
                name="webshop"
                placeholder="pl. woolshop.hu"
                defaultValue={yarn?.webshop ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="cost_price" className="mb-1.5">
                Bekerülési ár
              </Label>
              <Input
                id="cost_price"
                name="cost_price"
                placeholder="pl. 1 200 Ft"
                defaultValue={yarn?.costPrice ?? ""}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 pb-6">
          <Button type="submit" className="px-6">
            <Check /> Mentés
          </Button>
          <Button
            variant="outline"
            render={<Link href={yarn ? `/yarns/${yarn.id}` : "/yarns"} />}
          >
            Mégse
          </Button>
        </div>
      </form>
    </div>
  );
}
