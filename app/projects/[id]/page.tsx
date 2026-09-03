import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Pencil,
  CalendarPlus,
  User,
  FileText,
  Download,
  BadgeCheck,
  Truck,
  Calculator,
  ImageOff,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { DeadlineBadge } from "@/components/deadline-badge";
import { TimerWidget } from "@/components/timer-widget";
import { SafeImage } from "@/components/safe-image";
import { deleteProject, startTimer, stopTimer } from "@/app/actions/projects";
import { statusLabels } from "@/lib/constants";
import { parseMoney } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";
import { episodesLabel } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

function attachmentIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return <FileText className="size-5 text-berry" />;
  return <FileText className="size-5 text-berry" />;
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const projectId = Number(id);
  const { lang, t } = await getT();
  const STATUS_LABELS = statusLabels(lang);
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      photos: true,
      attachments: true,
      timeEntries: { orderBy: { startedAt: "desc" } },
      yarnsUsed: true,
      calculations: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) notFound();

  const timeEntries = project.timeEntries.filter(
    (e): e is typeof e & { startedAt: Date } => e.startedAt !== null
  );
  const running = timeEntries.find((e) => e.stoppedAt === null) ?? null;
  const baseSeconds = timeEntries.reduce((sum, e) => {
    if (!e.stoppedAt) return sum;
    return sum + Math.floor((e.stoppedAt.getTime() - e.startedAt.getTime()) / 1000);
  }, 0);
  const sessions = timeEntries.map((e) => ({
    startedAt: e.startedAt.toISOString(),
    stoppedAt: e.stoppedAt ? e.stoppedAt.toISOString() : null,
    seconds: Math.floor(
      ((e.stoppedAt ?? new Date()).getTime() - e.startedAt.getTime()) / 1000
    ),
  }));

  const priceNum = parseMoney(project.price);
  const advanceNum = parseMoney(project.advanceAmount) ?? 0;
  const remaining = priceNum !== null ? priceNum - advanceNum : null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start gap-3">
        <Button
          variant="outline"
          size="icon"
          className="mt-0.5"
          render={<Link href="/projects" />}
        >
          ←
        </Button>
        <div className="flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
              {project.title || t.projects.unnamedProject}
            </h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
              {STATUS_LABELS[project.status ?? ""] ?? project.status}
            </span>
          </div>
          {project.customerName && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <User className="size-4" /> {project.customerName}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            className="bg-blue-600 text-white hover:bg-blue-700"
            render={<Link href={`/projects/${project.id}/calendar.ics`} />}
          >
            <CalendarPlus /> {t.projects.calendarAdd}
          </Button>
          <Button variant="outline" size="sm" render={<Link href={`/projects/${project.id}/edit`} />}>
            <Pencil /> {t.common.edit}
          </Button>
          <DeleteButton
            action={deleteProject.bind(null, project.id)}
            confirmText={t.projects.confirmDelete}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* BAL OSZLOP */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {project.photos.length > 0 && (
            <div className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
                {t.projects.photos}
              </div>
              <div className="flex flex-wrap gap-2">
                {project.photos.map((photo) => (
                  <a key={photo.id} href={`/uploads/${photo.filename}`} target="_blank">
                    <SafeImage
                      src={`/uploads/${photo.filename}`}
                      alt=""
                      className="size-22 rounded-lg border object-cover transition-transform hover:scale-105"
                      fallback={
                        <div className="flex size-22 items-center justify-center rounded-lg border bg-muted">
                          <ImageOff className="size-5 text-muted-foreground/50" />
                        </div>
                      }
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {project.attachments.length > 0 && (
            <div className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
                {t.projects.attachments}
              </div>
              <div className="flex flex-col gap-2">
                {project.attachments.map((att) => (
                  <a
                    key={att.id}
                    href={`/attachments/${att.filename}`}
                    download
                    className="flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm hover:bg-accent"
                  >
                    {attachmentIcon(att.originalName ?? "")}
                    <span className="flex-1 truncate">{att.originalName}</span>
                    <Download className="size-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {project.notes && (
            <div className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="mb-2 text-xs font-extrabold tracking-wider text-berry uppercase">
                {t.projects.notes}
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-line">
                {project.notes}
              </div>
            </div>
          )}
        </div>

        {/* JOBB OSZLOP */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
              {t.projects.details}
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                  {t.projects.deadline}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-medium">
                    {project.deadline
                      ? project.deadline.toLocaleDateString(dateLocale)
                      : t.common.notSet}
                  </span>
                  {project.deadline && <DeadlineBadge deadline={project.deadline} />}
                </div>
              </div>

              {project.contactPlatform && (
                <Field label={t.projects.contactPlatform} value={project.contactPlatform} />
              )}

              {project.price && (
                <div>
                  <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    {t.projects.salePrice}
                  </div>
                  <div className="text-lg font-bold text-berry">{project.price}</div>
                </div>
              )}

              {project.materialCost && (
                <Field label={t.projects.materialCost} value={project.materialCost} />
              )}

              {project.shippingMethod && (
                <div>
                  <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    {t.projects.shipping}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Truck className="size-4 text-berry" /> {project.shippingMethod}
                  </div>
                </div>
              )}

              {project.familyGuyEpisodes !== null && (
                <Field
                  label={t.projects.familyGuy}
                  value={episodesLabel(project.familyGuyEpisodes, lang)}
                />
              )}

              <div>
                <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                  {t.projects.createdAt}
                </div>
                <div className="text-sm text-muted-foreground">
                  {project.createdAt
                    ? project.createdAt.toLocaleDateString(dateLocale)
                    : t.common.notSet}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
              {t.projects.payment}
            </div>
            <div className="flex flex-col gap-3">
              <div className="rounded-xl bg-muted p-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-bold">{t.projects.advance}</span>
                  {project.isAdvancePaid ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-bold text-green-700">
                      <BadgeCheck className="size-3.5" /> {t.projects.paid}
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-500">
                      {t.projects.notPaid}
                    </span>
                  )}
                </div>
                {project.advanceAmount && (
                  <div className="text-sm text-muted-foreground">{project.advanceAmount}</div>
                )}
                {project.advancePaymentMethod && (
                  <div className="text-xs text-muted-foreground">{project.advancePaymentMethod}</div>
                )}
                {project.advanceInvoiceFilename && (
                  <a
                    href={`/invoices/${project.advanceInvoiceFilename}`}
                    target="_blank"
                    className="mt-1 flex items-center gap-1.5 text-xs underline"
                  >
                    <FileText className="size-3.5 text-berry" /> {t.projects.advanceInvoice}
                  </a>
                )}
              </div>

              <div className="rounded-xl bg-muted p-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-bold">{t.projects.remainingAmount}</span>
                  {project.isRemainingPaid ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-bold text-green-700">
                      <BadgeCheck className="size-3.5" /> {t.projects.paid}
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                      {t.projects.notPaid}
                    </span>
                  )}
                </div>
                {remaining !== null && (
                  <div className="text-sm text-muted-foreground">
                    {remaining.toLocaleString(dateLocale)} Ft
                  </div>
                )}
                {project.remainingPaymentMethod && (
                  <div className="text-xs text-muted-foreground">{project.remainingPaymentMethod}</div>
                )}
                {project.finalInvoiceFilename && (
                  <a
                    href={`/invoices/${project.finalInvoiceFilename}`}
                    target="_blank"
                    className="mt-1 flex items-center gap-1.5 text-xs underline"
                  >
                    <FileText className="size-3.5 text-berry" /> {t.projects.finalInvoice}
                  </a>
                )}
              </div>
            </div>
          </div>

          <TimerWidget
            baseSeconds={baseSeconds}
            runningSinceMs={running ? running.startedAt.getTime() : null}
            startAction={startTimer.bind(null, project.id)}
            stopAction={stopTimer.bind(null, project.id)}
            sessions={sessions}
            lang={lang}
            t={t}
          />

          {project.yarnsUsed.length > 0 && (
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
                {t.projects.form.yarnsUsed}
              </div>
              <div className="flex flex-col gap-2">
                {project.yarnsUsed.map((y) => (
                  <div key={y.id} className="rounded-lg border bg-muted px-3 py-2">
                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                      {y.brand || "—"}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {y.color && <span>{y.color}</span>}
                      {y.weightGrams != null && <span>{y.weightGrams} g</span>}
                      {y.amount && (
                        <span className="rounded-md bg-gradient-to-br from-berry to-plum px-1.5 py-0.5 font-bold text-white">
                          {y.amount}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-extrabold tracking-wider text-berry uppercase">
                {t.projects.quotes}
              </div>
              <Link
                href={`/projects/${project.id}/edit`}
                className="text-xs font-semibold text-berry underline"
              >
                {t.projects.linkQuote}
              </Link>
            </div>
            {project.calculations.length > 0 ? (
              <div className="flex flex-col gap-2">
                {project.calculations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/calculator/${c.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg border bg-muted px-3 py-2 text-sm hover:bg-accent"
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Calculator className="size-4 text-berry" />
                      {c.title || t.calculator.unnamed}
                    </span>
                    <span className="font-bold text-berry">
                      {(c.total ?? 0).toLocaleString(dateLocale)} Ft
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t.projects.noLinkedQuotes}
              </p>
            )}
          </div>

          <div className="from-blue-50 rounded-2xl border border-blue-100 bg-gradient-to-br to-indigo-50 p-5 text-center shadow-sm">
            <div className="mb-2 text-2xl">📅</div>
            <div className="mb-1 font-semibold">{t.projects.calendarExport}</div>
            <div className="mb-3 text-xs text-muted-foreground">
              {t.projects.calendarExportHint}
            </div>
            <Button
              className="w-full bg-blue-600 text-white hover:bg-blue-700"
              render={<Link href={`/projects/${project.id}/calendar.ics`} />}
            >
              <CalendarPlus /> {t.projects.calendarExportCta}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
        {label}
      </div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
