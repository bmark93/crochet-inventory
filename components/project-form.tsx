"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UploadCloud, Paperclip, Check, X, FileText, Receipt } from "lucide-react";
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
  type StockYarnOption,
  type YarnRowData,
} from "@/components/project-yarns-editor";
import {
  statusLabels,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  CONTACT_PLATFORMS,
} from "@/lib/constants";
import { cleanLegacyNone } from "@/lib/money";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";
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

type Dict = ReturnType<typeof getDictionary>;

export type ProjectPrefill = {
  title?: string;
  price?: string;
  materialCost?: string;
  linkedCalculationId?: number;
};

export function ProjectForm({
  project,
  yarnRows,
  stockYarns = [],
  allCalculations,
  prefill,
  action,
  lang,
  t,
}: {
  project: FullProject | null;
  yarnRows: YarnRowData[];
  stockYarns?: StockYarnOption[];
  allCalculations: PriceCalculation[];
  prefill?: ProjectPrefill;
  action: (formData: FormData) => void;
  lang: Lang;
  t: Dict;
}) {
  const backHref = project ? `/projects/${project.id}` : "/projects";
  const f = t.projects.form;
  const STATUS_LABELS = statusLabels(lang);
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  const initialAdvanceInvoice =
    cleanLegacyNone(project?.advanceInvoiceNumber) ||
    cleanLegacyNone(project?.advanceInvoiceOriginal);
  const initialFinalInvoice =
    cleanLegacyNone(project?.finalInvoiceNumber) ||
    cleanLegacyNone(project?.finalInvoiceOriginal);

  return (
    <div className="mx-auto max-w-3xl">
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
          {project ? f.titleEdit : f.titleAdd}
        </h1>
      </div>

      <form action={action} className="flex flex-col gap-5 pb-6">
        {/* Alapadatok */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-4 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {f.basics}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="title" className="mb-1.5">
                {f.name}
              </Label>
              <Input
                id="title"
                name="title"
                placeholder={f.namePlaceholder}
                defaultValue={cleanLegacyNone(project?.title) || prefill?.title || ""}
              />
            </div>
            <div>
              <Label htmlFor="customer_name" className="mb-1.5">
                {f.customerName}
              </Label>
              <Input
                id="customer_name"
                name="customer_name"
                placeholder={f.customerNamePlaceholder}
                defaultValue={cleanLegacyNone(project?.customerName)}
              />
            </div>
            <div>
              <Label htmlFor="contact_platform" className="mb-1.5">
                {f.contactPlatform}
              </Label>
              <Select
                name="contact_platform"
                items={{
                  __none__: f.choose,
                  ...Object.fromEntries(CONTACT_PLATFORMS.map((m) => [m, m])),
                }}
                defaultValue={cleanLegacyNone(project?.contactPlatform) || "__none__"}
              >
                <SelectTrigger id="contact_platform" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">{f.choose}</SelectItem>
                  {CONTACT_PLATFORMS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="price" className="mb-1.5">
                {f.salePrice}
              </Label>
              <Input
                id="price"
                name="price"
                placeholder={f.salePricePlaceholder}
                defaultValue={cleanLegacyNone(project?.price) || prefill?.price || ""}
              />
            </div>
            <div>
              <Label htmlFor="material_cost" className="mb-1.5">
                {f.materialCost}
              </Label>
              <Input
                id="material_cost"
                name="material_cost"
                placeholder={f.materialCostPlaceholder}
                defaultValue={
                  cleanLegacyNone(project?.materialCost) ||
                  prefill?.materialCost ||
                  ""
                }
              />
            </div>
            <div>
              <Label htmlFor="deadline" className="mb-1.5">
                {f.deadline}
              </Label>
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
              <Label htmlFor="status" className="mb-1.5">
                {f.status}
              </Label>
              <Select
                name="status"
                items={STATUS_LABELS}
                defaultValue={project?.status ?? "active"}
              >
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
              <Label htmlFor="notes" className="mb-1.5">
                {f.notes}
              </Label>
              <Textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder={f.notesPlaceholder}
                defaultValue={cleanLegacyNone(project?.notes)}
              />
            </div>
          </div>
        </div>

        {/* Payment & Invoice Serial Numbers (NO file upload!) */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-4 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {f.payment}
          </div>

          <div className="flex flex-col gap-4">
            {/* Advance / Deposit */}
            <div className="rounded-2xl border bg-muted/40 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold">{f.advance}</span>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                  <Checkbox
                    id="is_advance_paid"
                    name="is_advance_paid"
                    value="1"
                    defaultChecked={project?.isAdvancePaid ?? false}
                  />
                  <span>{f.advancePaid}</span>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <Label htmlFor="advance_amount" className="mb-1.5">
                    {f.advanceAmount}
                  </Label>
                  <Input
                    id="advance_amount"
                    name="advance_amount"
                    placeholder={f.advanceAmountPlaceholder}
                    defaultValue={cleanLegacyNone(project?.advanceAmount)}
                    className="bg-card"
                  />
                </div>
                <div>
                  <Label htmlFor="advance_payment_method" className="mb-1.5">
                    {f.advanceMethod}
                  </Label>
                  <Select
                    name="advance_payment_method"
                    items={{
                      __none__: f.choose,
                      ...Object.fromEntries(PAYMENT_METHODS.map((m) => [m, m])),
                    }}
                    defaultValue={
                      cleanLegacyNone(project?.advancePaymentMethod) || "__none__"
                    }
                  >
                    <SelectTrigger
                      id="advance_payment_method"
                      className="w-full bg-card"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">{f.choose}</SelectItem>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="advance_invoice_number" className="mb-1.5">
                    {f.advanceInvoice}
                  </Label>
                  <div className="relative">
                    <Receipt className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-teal" />
                    <Input
                      id="advance_invoice_number"
                      name="advance_invoice_number"
                      placeholder={f.invoicePlaceholder}
                      defaultValue={initialAdvanceInvoice}
                      className="bg-card pl-9 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining & Final Invoice Serial */}
            <div className="rounded-2xl border bg-muted/40 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold">{f.remaining}</span>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                  <Checkbox
                    id="is_remaining_paid"
                    name="is_remaining_paid"
                    value="1"
                    defaultChecked={project?.isRemainingPaid ?? false}
                  />
                  <span>{f.remainingPaid}</span>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="remaining_payment_method" className="mb-1.5">
                    {f.remainingMethod}
                  </Label>
                  <Select
                    name="remaining_payment_method"
                    items={{
                      __none__: f.choose,
                      ...Object.fromEntries(PAYMENT_METHODS.map((m) => [m, m])),
                    }}
                    defaultValue={
                      cleanLegacyNone(project?.remainingPaymentMethod) ||
                      "__none__"
                    }
                  >
                    <SelectTrigger
                      id="remaining_payment_method"
                      className="w-full bg-card"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">{f.choose}</SelectItem>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="final_invoice_number" className="mb-1.5">
                    {f.finalInvoice}
                  </Label>
                  <div className="relative">
                    <Receipt className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-teal" />
                    <Input
                      id="final_invoice_number"
                      name="final_invoice_number"
                      placeholder={f.finalInvoicePlaceholder}
                      defaultValue={initialFinalInvoice}
                      className="bg-card pl-9 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {f.shipping}
          </div>
          <Label htmlFor="shipping_method" className="mb-1.5">
            {f.shippingMethod}
          </Label>
          <Select
            name="shipping_method"
            items={{
              __none__: f.choose,
              ...Object.fromEntries(SHIPPING_METHODS.map((m) => [m, m])),
            }}
            defaultValue={cleanLegacyNone(project?.shippingMethod) || "__none__"}
          >
            <SelectTrigger id="shipping_method" className="w-full sm:w-72">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">{f.choose}</SelectItem>
              {SHIPPING_METHODS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Photos */}
        <PhotosField existingPhotos={project?.photos ?? []} f={f} />

        {/* Yarns used */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {f.yarnsUsed}
          </div>
          <ProjectYarnsEditor
            initialRows={yarnRows}
            stockYarns={stockYarns}
            t={t}
          />
        </div>

        {/* Attachments */}
        <AttachmentsField
          existingAttachments={project?.attachments ?? []}
          f={f}
        />

        {/* Link a quote */}
        <CalculationsField
          allCalculations={allCalculations}
          currentProjectId={project?.id ?? null}
          prefillCalculationId={prefill?.linkedCalculationId ?? null}
          f={f}
          dateLocale={dateLocale}
        />

        {/* Bonus */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {f.bonus}{" "}
            <span className="font-normal normal-case tracking-normal">
              {f.bonusOptional}
            </span>
          </div>
          <Label htmlFor="family_guy_episodes" className="mb-1.5">
            {f.bonusQuestion}
          </Label>
          <Input
            id="family_guy_episodes"
            name="family_guy_episodes"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="0"
            defaultValue={project?.familyGuyEpisodes ?? ""}
            className="max-w-[160px]"
          />
        </div>

        {/* STICKY SAVE BAR FOR THUMB ERGONOMICS */}
        <div className="sticky bottom-18 z-10 flex items-center gap-2.5 rounded-2xl border bg-card/92 p-3 shadow-lg backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <Button
            type="submit"
            className="min-h-11 flex-1 rounded-xl px-6 text-sm font-bold sm:flex-none"
          >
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

function PhotosField({
  existingPhotos,
  f,
}: {
  existingPhotos: ProjectPhoto[];
  f: Dict["projects"]["form"];
}) {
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
    <div className="rounded-3xl border bg-card p-5 shadow-2xs">
      <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
        {f.photos}
      </div>

      {existingPhotos.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2.5">
          {existingPhotos.map((photo) => {
            const removed = removedIds.includes(photo.id);
            return (
              <div key={photo.id} className="relative">
                {removed && (
                  <input
                    type="hidden"
                    name="delete_photo_ids"
                    value={photo.id}
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/uploads/${photo.filename}`}
                  alt=""
                  className={`size-22 rounded-xl border object-cover ${removed ? "opacity-30 grayscale" : ""}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setRemovedIds((ids) =>
                      removed
                        ? ids.filter((id) => id !== photo.id)
                        : [...ids, photo.id]
                    )
                  }
                  className="absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card bg-destructive text-white shadow-xs"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {previews.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2.5">
          {previews.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt=""
              className="size-22 rounded-xl border object-cover"
            />
          ))}
        </div>
      )}

      <label
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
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
        <UploadCloud className="mx-auto mb-1.5 size-7 text-berry" />
        <div className="text-sm font-semibold">{f.photosDropzone}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{f.photosHint}</div>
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
  f,
}: {
  existingAttachments: ProjectAttachment[];
  f: Dict["projects"]["form"];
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
    <div className="rounded-3xl border bg-card p-5 shadow-2xs">
      <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
        {f.attachments}{" "}
        <span className="font-normal normal-case tracking-normal">
          {f.attachmentsHint}
        </span>
      </div>

      {existingAttachments.length > 0 && (
        <div className="mb-3 flex flex-col gap-2">
          {existingAttachments.map((att) => {
            const removed = removedIds.includes(att.id);
            return (
              <div
                key={att.id}
                className={`flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2 text-sm ${
                  removed ? "text-muted-foreground line-through" : ""
                }`}
              >
                {removed && (
                  <input
                    type="hidden"
                    name="delete_attachment_ids"
                    value={att.id}
                  />
                )}
                <Paperclip className="size-4 shrink-0 text-teal" />
                <span className="flex-1 truncate">{att.originalName}</span>
                <button
                  type="button"
                  onClick={() =>
                    setRemovedIds((ids) =>
                      removed
                        ? ids.filter((id) => id !== att.id)
                        : [...ids, att.id]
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
        <div className="mb-3 flex flex-col gap-1.5">
          {newFiles.map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2 text-sm"
            >
              <FileText className="size-4 shrink-0 text-teal" />
              {name}
            </div>
          ))}
        </div>
      )}

      <label
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver
            ? "border-teal bg-teal/8"
            : "border-border bg-muted/35 hover:border-teal/40"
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
        <Paperclip className="mx-auto mb-1.5 size-7 text-teal" />
        <div className="text-sm font-semibold">{f.attachmentsDropzone}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {f.attachmentsHint2}
        </div>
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
  prefillCalculationId,
  f,
  dateLocale,
}: {
  allCalculations: PriceCalculation[];
  currentProjectId: number | null;
  prefillCalculationId: number | null;
  f: Dict["projects"]["form"];
  dateLocale: string;
}) {
  const [selectedIds, setSelectedIds] = useState<number[]>(() => {
    const linked = allCalculations
      .filter((c) => c.projectId !== null && c.projectId === currentProjectId)
      .map((c) => c.id);
    if (prefillCalculationId && !linked.includes(prefillCalculationId)) {
      linked.push(prefillCalculationId);
    }
    return linked;
  });

  return (
    <div className="rounded-3xl border bg-card p-5 shadow-2xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
          {f.linkQuote}
        </div>
        <Link
          href="/calculator/add"
          target="_blank"
          className="text-xs font-bold text-berry hover:underline"
        >
          {f.newQuote}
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
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border bg-muted/40 px-3.5 py-2.5 text-sm transition-colors hover:bg-accent"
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
                <span className="flex-1 font-medium">
                  {c.title || `#${c.id}`}
                  {linkedElsewhere && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {f.linkedElsewhere}
                    </span>
                  )}
                </span>
                <span className="font-mono font-bold">
                  {(c.total ?? 0).toLocaleString(dateLocale)} Ft
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{f.noQuotesYet}</p>
      )}
    </div>
  );
}

export { emptyYarnRow };
