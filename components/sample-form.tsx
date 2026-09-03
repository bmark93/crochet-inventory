"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createSample } from "@/app/actions/samples";
import type { getDictionary } from "@/lib/i18n/dictionaries";

export function SampleForm({ t }: { t: ReturnType<typeof getDictionary> }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const f = t.samples.form;

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (fileInputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInputRef.current.files = dt.files;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/samples" />}>
          ←
        </Button>
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          {f.title}
        </h1>
      </div>

      <form action={createSample} className="flex flex-col gap-4">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt={t.projects.form.preview}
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
            <div className="text-sm font-semibold">{f.dropzone}</div>
            <div className="text-xs text-muted-foreground">{f.dropzoneHint}</div>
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
          <Label htmlFor="title" className="mb-1.5">{f.titleField}</Label>
          <Input id="title" name="title" placeholder={f.titlePlaceholder} className="mb-4" />
          <Label htmlFor="notes" className="mb-1.5">{f.notes}</Label>
          <Textarea id="notes" name="notes" rows={3} placeholder={f.notesPlaceholder} />
        </div>

        <div className="flex gap-2 pb-6">
          <Button type="submit" className="px-6">
            <Check /> {t.common.save}
          </Button>
          <Button variant="outline" render={<Link href="/samples" />}>
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </div>
  );
}
