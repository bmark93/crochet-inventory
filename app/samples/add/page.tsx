"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createSample } from "@/app/actions/samples";

export default function AddSamplePage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    if (fileInputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(f);
      fileInputRef.current.files = dt.files;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/samples" />}>
          ←
        </Button>
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          Új minta
        </h1>
      </div>

      <form action={createSample} className="flex flex-col gap-4">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="előnézet"
              className="mx-auto mb-3 block max-h-72 rounded-xl object-contain"
            />
          )}
          <label
            className={`block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${dragOver ? "border-berry bg-berry/5" : "border-berry/30 bg-berry/5"}`}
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
            <div className="text-sm font-semibold">Kattints vagy húzd ide a képet</div>
            <div className="text-xs text-muted-foreground">JPG, PNG, WebP</div>
            <input
              ref={fileInputRef}
              type="file"
              name="photo"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
              required
            />
          </label>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <Label htmlFor="title" className="mb-1.5">Cím</Label>
          <Input id="title" name="title" placeholder="pl. Nyári kendő minta" className="mb-4" />
          <Label htmlFor="notes" className="mb-1.5">Megjegyzés</Label>
          <Textarea id="notes" name="notes" rows={3} placeholder="Leírás, méret, technika…" />
        </div>

        <div className="flex gap-2 pb-6">
          <Button type="submit" className="px-6">
            <Check /> Mentés
          </Button>
          <Button variant="outline" render={<Link href="/samples" />}>
            Mégse
          </Button>
        </div>
      </form>
    </div>
  );
}
