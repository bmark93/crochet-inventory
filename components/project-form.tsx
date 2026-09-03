"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Paperclip, Check, X, FileText } from "lucide-react";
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
import {
  ProjectYarnsEditor,
  emptyYarnRow,
  type YarnRowData,
} from "@/components/project-yarns-editor";
import {
  STATUS_LABELS,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  CONTACT_PLATFORMS,
} from "@/lib/constants";
import type {
  Project,
  ProjectPhoto,
  ProjectAttachment,
  PriceCalculation,
} from "@/lib/generated/prisma/client";

type FullProject = Project & {
  photos: ProjectPhoto[];
  attachments: ProjectAttachment[];
};

export function ProjectForm({
  project,
  yarnRows,
  allCalculations,
  action,
}: {
  project: FullProject | null;
  yarnRows: YarnRowData[];
  allCalculations: PriceCalculation[];
  action: (formData: FormData) => void;
}) {
  const backHref = project ? `/projects/${project.id}` : "/projects";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href={backHref} />}>
          ←
        </Button>
        <h1
          className="text-2xl font-bold"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {project ? "Projekt szerkesztése" : "Új projekt"}
        </h1>
      </div>

      <form action={action} className="flex flex-col gap-4">
        {/* Alapadatok */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Alapadatok
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="title" className="mb-1.5">Projekt neve</Label>
              <Input id="title" name="title" placeholder="pl. Babatakaró, Nyári pulóver…" defaultValue={project?.title ?? ""} />
            </div>
            <div>
              <Label htmlFor="customer_name" className="mb-1.5">Megrendelő neve</Label>
              <Input id="customer_name" name="customer_name" placeholder="pl. Kovács Anna" defaultValue={project?.customerName ?? ""} />
            </div>
            <div>
              <Label htmlFor="contact_platform" className="mb-1.5">Kapcsolattartás platformja</Label>
              <Select
                name="contact_platform"
                items={{ __none__: "— Válassz —", ...Object.fromEntries(CONTACT_PLATFORMS.map((m) => [m, m])) }}
                defaultValue={project?.contactPlatform || "__none__"}
              >
                <SelectTrigger id="contact_platform" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Válassz —</SelectItem>
                  {CONTACT_PLATFORMS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="price" className="mb-1.5">Eladási ár</Label>
              <Input id="price" name="price" placeholder="pl. 8 500 Ft" defaultValue={project?.price ?? ""} />
            </div>
            <div>
              <Label htmlFor="material_cost" className="mb-1.5">Anyag ár</Label>
              <Input id="material_cost" name="material_cost" placeholder="pl. 3 000 Ft" defaultValue={project?.materialCost ?? ""} />
            </div>
            <div>
              <Label htmlFor="deadline" className="mb-1.5">Határidő</Label>
              <Input
                id="deadline"
                name="deadline"
                type="date"
                defaultValue={
                  project?.deadline
                    ? new Date(project.deadline).toISOString().slice(0, 10)
                    : ""
                }
              />
            </div>
            <div>
              <Label htmlFor="status" className="mb-1.5">Státusz</Label>
              <Select name="status" items={STATUS_LABELS} defaultValue={project?.status ?? "active"}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes" className="mb-1.5">Megjegyzés</Label>
              <Textarea id="notes" name="notes" rows={3} placeholder="Mintalink, méretek, különleges kérések…" defaultValue={project?.notes ?? ""} />
            </div>
          </div>
        </div>

        {/* Fizetés */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Fizetés
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-muted p-4">
              <div className="mb-3 text-sm font-bold">Előleg</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="advance_amount" className="mb-1.5">Előleg összege</Label>
                  <Input id="advance_amount" name="advance_amount" placeholder="pl. 2 000 Ft" defaultValue={project?.advanceAmount ?? ""} />
                </div>
                <div>
                  <Label htmlFor="advance_payment_method" className="mb-1.5">Előleg fizetési módja</Label>
                  <Select
                    name="advance_payment_method"
                    items={{ __none__: "— Válassz —", ...Object.fromEntries(PAYMENT_METHODS.map((m) => [m, m])) }}
                    defaultValue={project?.advancePaymentMethod || "__none__"}
                  >
                    <SelectTrigger id="advance_payment_method" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— Válassz —</SelectItem>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="is_advance_paid"
                    name="is_advance_paid"
                    value="1"
                    defaultChecked={project?.isAdvancePaid ?? false}
                  />
                  <Label htmlFor="is_advance_paid" className="cursor-pointer">Előleg kifizetve</Label>
                </div>
                <InvoiceField
                  label="Előlegszámla"
                  fileFieldName="advance_invoice"
                  deleteFieldName="delete_advance_invoice"
                  existingFilename={project?.advanceInvoiceFilename ?? null}
                  existingOriginal={project?.advanceInvoiceOriginal ?? null}
                />
              </div>
            </div>

            <div className="rounded-xl bg-muted p-4">
              <div className="mb-3 text-sm font-bold">Fennmaradó összeg</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="remaining_payment_method" className="mb-1.5">Fennmaradó fizetési módja</Label>
                  <Select
                    name="remaining_payment_method"
                    items={{ __none__: "— Válassz —", ...Object.fromEntries(PAYMENT_METHODS.map((m) => [m, m])) }}
                    defaultValue={project?.remainingPaymentMethod || "__none__"}
                  >
                    <SelectTrigger id="remaining_payment_method" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— Válassz —</SelectItem>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="is_remaining_paid"
                    name="is_remaining_paid"
                    value="1"
                    defaultChecked={project?.isRemainingPaid ?? false}
                  />
                  <Label htmlFor="is_remaining_paid" className="cursor-pointer">Fennmaradó kifizetve</Label>
                </div>
                <InvoiceField
                  label="Végszámla"
                  fileFieldName="final_invoice"
                  deleteFieldName="delete_final_invoice"
                  existingFilename={project?.finalInvoiceFilename ?? null}
                  existingOriginal={project?.finalInvoiceOriginal ?? null}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Szállítás */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Szállítás
          </div>
          <Label htmlFor="shipping_method" className="mb-1.5">Csomagküldés módja</Label>
          <Select
            name="shipping_method"
            items={{ __none__: "— Válassz —", ...Object.fromEntries(SHIPPING_METHODS.map((m) => [m, m])) }}
            defaultValue={project?.shippingMethod || "__none__"}
          >
            <SelectTrigger id="shipping_method" className="w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">— Válassz —</SelectItem>
              {SHIPPING_METHODS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Képek */}
        <PhotosField existingPhotos={project?.photos ?? []} />

        {/* Csatolmányok */}
        <AttachmentsField existingAttachments={project?.attachments ?? []} />

        {/* Felhasznált fonalak */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Felhasznált fonalak
          </div>
          <ProjectYarnsEditor initialRows={yarnRows} />
        </div>

        {/* Ajánlat linkelése */}
        <CalculationsField
          allCalculations={allCalculations}
          currentProjectId={project?.id ?? null}
        />

        {/* Bónusz */}
        <div className="from-amber-50 to-berry/5 rounded-2xl border bg-gradient-to-br p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            🎬 Bónusz <span className="font-normal text-muted-foreground normal-case tracking-normal">(nem kötelező)</span>
          </div>
          <Label htmlFor="family_guy_episodes" className="mb-1.5">
            Hány Family Guy részt néztél eközben?
          </Label>
          <Input
            id="family_guy_episodes"
            name="family_guy_episodes"
            type="number"
            min={0}
            placeholder="0"
            defaultValue={project?.familyGuyEpisodes ?? ""}
            className="max-w-[160px]"
          />
        </div>

        <div className="flex gap-2 pb-6">
          <Button type="submit" className="px-6">
            <Check /> Mentés
          </Button>
          <Button variant="outline" render={<Link href={backHref} />}>
            Mégse
          </Button>
        </div>
      </form>
    </div>
  );
}

function InvoiceField({
  label,
  fileFieldName,
  deleteFieldName,
  existingFilename,
  existingOriginal,
}: {
  label: string;
  fileFieldName: string;
  deleteFieldName: string;
  existingFilename: string | null;
  existingOriginal: string | null;
}) {
  const [deleted, setDeleted] = useState(false);

  return (
    <div>
      <Label className="mb-1.5">{label}</Label>
      {existingFilename && !deleted && (
        <div className="mb-2 flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm">
          <FileText className="size-4 shrink-0 text-berry" />
          <a
            href={`/invoices/${existingFilename}`}
            target="_blank"
            className="flex-1 truncate underline"
          >
            {existingOriginal || existingFilename}
          </a>
          <button
            type="button"
            onClick={() => setDeleted(true)}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
      {deleted && <input type="hidden" name={deleteFieldName} value="1" />}
      <Input type="file" name={fileFieldName} className="text-sm" />
    </div>
  );
}

function PhotosField({ existingPhotos }: { existingPhotos: ProjectPhoto[] }) {
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const dt = new DataTransfer();
    Array.from(inputRef.current?.files ?? []).forEach((f) => dt.items.add(f));
    Array.from(files).forEach((f) => {
      if (f.type.startsWith("image/")) dt.items.add(f);
    });
    if (inputRef.current) inputRef.current.files = dt.files;
    setPreviews(Array.from(dt.files).map((f) => URL.createObjectURL(f)));
  }

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
        Képek
      </div>

      {existingPhotos.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {existingPhotos.map((photo) => {
            const removed = removedIds.includes(photo.id);
            return (
              <div key={photo.id} className="relative">
                {removed && (
                  <input type="hidden" name="delete_photo_ids" value={photo.id} />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/uploads/${photo.filename}`}
                  alt=""
                  className={`size-22 rounded-lg border object-cover ${removed ? "opacity-30 grayscale" : ""}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setRemovedIds((ids) =>
                      removed ? ids.filter((id) => id !== photo.id) : [...ids, photo.id]
                    )
                  }
                  className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-berry text-white"
                >
                  <X className="size-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {previews.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {previews.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="size-22 rounded-lg border object-cover" />
          ))}
        </div>
      )}

      <label
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragOver ? "border-berry bg-berry/5" : "border-berry/30 bg-berry/5"}`}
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
        <UploadCloud className="mx-auto mb-1 size-7 text-berry" />
        <div className="text-sm font-semibold">Kattints vagy húzd ide a képeket</div>
        <div className="text-xs text-muted-foreground">JPG, PNG, WebP – több kép egyszerre is</div>
        <input
          ref={inputRef}
          type="file"
          name="new_photos"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
    </div>
  );
}

function AttachmentsField({
  existingAttachments,
}: {
  existingAttachments: ProjectAttachment[];
}) {
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [newFiles, setNewFiles] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const dt = new DataTransfer();
    Array.from(inputRef.current?.files ?? []).forEach((f) => dt.items.add(f));
    Array.from(files).forEach((f) => dt.items.add(f));
    if (inputRef.current) inputRef.current.files = dt.files;
    setNewFiles(Array.from(dt.files).map((f) => f.name));
  }

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
        Csatolmányok <span className="font-normal text-muted-foreground normal-case tracking-normal">(minták, PDF-ek, bármi)</span>
      </div>

      {existingAttachments.length > 0 && (
        <div className="mb-3 flex flex-col gap-2">
          {existingAttachments.map((att) => {
            const removed = removedIds.includes(att.id);
            return (
              <div
                key={att.id}
                className={`flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm ${removed ? "text-muted-foreground line-through" : ""}`}
              >
                {removed && (
                  <input type="hidden" name="delete_attachment_ids" value={att.id} />
                )}
                <Paperclip className="size-4 shrink-0 text-berry" />
                <span className="flex-1 truncate">{att.originalName}</span>
                <button
                  type="button"
                  onClick={() =>
                    setRemovedIds((ids) =>
                      removed ? ids.filter((id) => id !== att.id) : [...ids, att.id]
                    )
                  }
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {newFiles.length > 0 && (
        <div className="mb-3 flex flex-col gap-1">
          {newFiles.map((name, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm">
              <FileText className="size-4 shrink-0 text-berry" />
              {name}
            </div>
          ))}
        </div>
      )}

      <label
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragOver ? "border-berry bg-berry/5" : "border-berry/30 bg-berry/5"}`}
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
        <Paperclip className="mx-auto mb-1 size-7 text-berry" />
        <div className="text-sm font-semibold">Kattints vagy húzd ide a fájlokat</div>
        <div className="text-xs text-muted-foreground">PDF, Word, kép – bármilyen formátum</div>
        <input
          ref={inputRef}
          type="file"
          name="new_attachments"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
    </div>
  );
}

function CalculationsField({
  allCalculations,
  currentProjectId,
}: {
  allCalculations: PriceCalculation[];
  currentProjectId: number | null;
}) {
  const [selectedIds, setSelectedIds] = useState<number[]>(
    allCalculations
      .filter((c) => c.projectId !== null && c.projectId === currentProjectId)
      .map((c) => c.id)
  );

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-extrabold tracking-wider text-berry uppercase">
          Ajánlat linkelése
        </div>
        <Link
          href="/calculator/add"
          target="_blank"
          className="text-xs font-semibold text-berry underline"
        >
          + Új ajánlat
        </Link>
      </div>

      {allCalculations.length > 0 ? (
        <div className="flex flex-col gap-2">
          {allCalculations.map((c) => {
            const checked = selectedIds.includes(c.id);
            const linkedElsewhere =
              c.projectId !== null && c.projectId !== currentProjectId;
            return (
              <label
                key={c.id}
                htmlFor={`calculation_ids_${c.id}`}
                className="flex cursor-pointer items-center gap-3 rounded-lg border bg-muted px-3 py-2 text-sm"
              >
                <Checkbox
                  id={`calculation_ids_${c.id}`}
                  name="calculation_ids"
                  value={String(c.id)}
                  checked={checked}
                  onCheckedChange={(value) =>
                    setSelectedIds((ids) =>
                      value ? [...ids, c.id] : ids.filter((id) => id !== c.id)
                    )
                  }
                />
                <span className="flex-1">
                  {c.title || `#${c.id} névtelen ajánlat`}
                  {linkedElsewhere && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      (másik projekthez rendelve)
                    </span>
                  )}
                </span>
                <span className="font-bold text-berry">
                  {(c.total ?? 0).toLocaleString("hu-HU")} Ft
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Még nincs elkészített ajánlat. Hozz létre egyet az Árkalkulátorban, majd
          rendeld hozzá ehhez a projekthez.
        </p>
      )}
    </div>
  );
}

export { emptyYarnRow };
