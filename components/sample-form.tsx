"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createSample } from "@/app/actions/samples";
import type { Sample } from "@/lib/generated/prisma/client";
import type { getDictionary } from "@/lib/i18n/dictionaries";

export function SampleForm({
  sample = null,
  action = createSample,
  t,
}: {
  sample?: Sample | null;
  action?: (formData: FormData) => void;
  t: ReturnType<typeof getDictionary>;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const f = t.samples.form;
  const backHref = sample ? `/samples/${sample.id}` : "/samples";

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
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href={backHref} />}
        >
          ←
        </Button>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {sample ? f.titleEdit : f.title}
        </h1>
      </div>

      <form action={action} className="flex flex-col gap-5 pb-6">
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          {(preview || sample?.filename) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview || `/uploads/${sample?.filename}`}
              alt={t.projects.form.preview}
              className="mx-auto mb-3 block max-h-72 rounded-2xl object-contain"
            />
          )}
          <label
            className={`block cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-colors ${
              dragOver
                ? "border-berry bg-berry/8"
                : "border-border bg-muted/35 hover:border-berry/40"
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
            <UploadCloud className="mx-auto mb-1.5 size-8 text-berry" />
            <div className="text-sm font-semibold">{f.dropzone}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{f.dropzoneHint}</div>
            <input
              ref={fileInputRef}
              type="file"
              name="photo"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
              required={!sample}
            />
          </label>
        </div>

        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <Label htmlFor="title" className="mb-1.5">
            {f.titleField}
          </Label>
          <Input
            id="title"
            name="title"
            defaultValue={sample?.title ?? ""}
            placeholder={f.titlePlaceholder}
            className="mb-4"
          />
          <Label htmlFor="notes" className="mb-1.5">
            {f.notes}
          </Label>
          <Textarea
            id="notes"
            name="notes"
            rows={3}
            defaultValue={sample?.notes ?? ""}
            placeholder={f.notesPlaceholder}
          />
        </div>

        <div className="sticky bottom-18 z-10 flex items-center gap-2.5 rounded-2xl border bg-card/92 p-3 shadow-lg backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <Button type="submit" className="min-h-11 flex-1 rounded-xl px-6 font-bold sm:flex-none">
            <Check className="size-4" /> {t.common.save}
          </Button>
          <Button
            variant="outline"
            className="min-h-11 rounded-xl px-5"
            render={<Link href={backHref} />}
          >
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </div>
  );
}

