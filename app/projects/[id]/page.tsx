import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calculator,
  CalendarPlus,
  Download,
  FileText,
  Pencil,
  Sparkles,
  Truck,
  Tv,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { DeadlineBadge } from "@/components/deadline-badge";
import { TimerWidget } from "@/components/timer-widget";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { StatusPill } from "@/components/status-pill";
import { CopyBadge } from "@/components/copy-badge";
import {
  PaymentTogglePill,
  ProjectStatusActionButton,
} from "@/components/project-detail-actions";
import { deleteProject } from "@/app/actions/projects";
import { isClosedStatus, statusLabels } from "@/lib/constants";
import { cleanLegacyNone, parseMoney } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";
import { episodesLabel } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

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
      yarnsUsed: {
        include: { yarn: { select: { id: true, colorHex: true } } },
      },
      calculations: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) notFound();

  const closed = isClosedStatus(project.status);
  const backHref = closed ? "/projects/archive" : "/projects";

  const timeEntries = project.timeEntries.filter(
    (e): e is typeof e & { startedAt: Date } => e.startedAt !== null
  );
  const running = timeEntries.find((e) => e.stoppedAt === null) ?? null;
  const baseSeconds = timeEntries.reduce((sum, e) => {
    if (!e.stoppedAt) return sum;
    return (
      sum + Math.floor((e.stoppedAt.getTime() - e.startedAt.getTime()) / 1000)
    );
  }, 0);
  const sessions = timeEntries.map((e) => ({
    id: e.id,
    startedAt: e.startedAt.toISOString(),
    stoppedAt: e.stoppedAt ? e.stoppedAt.toISOString() : null,
    seconds: Math.max(
      0,
      Math.floor(
        ((e.stoppedAt ?? new Date()).getTime() - e.startedAt.getTime()) / 1000
      )
    ),
    note: e.note ?? null,
  }));

  const priceNum = parseMoney(project.price);
  const matNum = parseMoney(project.materialCost);
  const advanceNum = parseMoney(project.advanceAmount) ?? 0;
  const remaining = priceNum !== null ? Math.max(0, priceNum - advanceNum) : null;
  const profit =
    priceNum !== null && matNum !== null ? priceNum - matNum : null;

  const advanceInvoiceSerial =
    cleanLegacyNone(project.advanceInvoiceNumber) ||
    cleanLegacyNone(project.advanceInvoiceOriginal);
  const finalInvoiceSerial =
    cleanLegacyNone(project.finalInvoiceNumber) ||
    cleanLegacyNone(project.finalInvoiceOriginal);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-4 shadow-2xs sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            className="mt-0.5 shrink-0 rounded-xl"
            render={<Link href={backHref} />}
          >
            ←
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill
                status={project.status}
                label={
                  STATUS_LABELS[project.status ?? "active"] ??
                  project.status ??
                  ""
                }
              />
              {project.deadline && (
                <DeadlineBadge
                  deadline={project.deadline}
                  lang={lang}
                  t={t}
                  isClosed={closed}
                />
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {cleanLegacyNone(project.title) || t.projects.unnamedProject}
            </h1>
            {cleanLegacyNone(project.customerName) && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <User className="size-4 text-berry" />
                  {project.customerName}
                </span>
                {cleanLegacyNone(project.contactPlatform) && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
                    {project.contactPlatform}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ProjectStatusActionButton
            projectId={project.id}
            isClosed={closed}
            closeLabel={t.projects.markCompleted}
            reopenLabel={t.projects.reopenProject}
          />
          <Button
            variant="outline"
            size="sm"
            className="min-h-9 rounded-xl"
            render={<Link href={`/projects/${project.id}/calendar.ics`} />}
          >
            <CalendarPlus className="size-4" />
            <span>{t.projects.calendarAdd}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-9 rounded-xl"
            render={<Link href={`/projects/${project.id}/edit`} />}
          >
            <Pencil className="size-4" />
            <span>{t.common.edit}</span>
          </Button>
          <DeleteButton
            action={deleteProject.bind(null, project.id)}
            confirmText={t.projects.confirmDelete}
          />
        </div>
      </div>

      {/* MOBILE-FIRST GRID: Timer sits right at top on mobile via order */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* RIGHT COLUMN ON DESKTOP / TOP PRIORITY ON MOBILE FOR TIMER */}
        <div className="order-1 flex flex-col gap-5 lg:order-2 lg:col-span-5">
          <TimerWidget
            projectId={project.id}
            baseSeconds={baseSeconds}
            runningSinceMs={running ? running.startedAt.getTime() : null}
            sessions={sessions}
            lang={lang}
            t={t}
          />

          {/* PAYMENT & INVOICE SERIAL NUMBERS */}
          <div className="rounded-3xl border bg-card p-5 shadow-2xs">
            <div className="mb-3.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
              {t.projects.payment}
            </div>

            <div className="flex flex-col gap-3">
              {/* Advance / Deposit */}
              <div className="rounded-2xl border bg-muted/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{t.projects.advance}</span>
                  <PaymentTogglePill
                    projectId={project.id}
                    kind="advance"
                    paid={Boolean(project.isAdvancePaid)}
                    paidLabel={t.projects.paid}
                    unpaidLabel={t.projects.notPaid}
                    toggleHint={
                      project.isAdvancePaid
                        ? t.projects.markUnpaid
                        : t.projects.markPaid
                    }
                  />
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-base font-bold">
                    {cleanLegacyNone(project.advanceAmount) || "0 Ft"}
                  </span>
                  {cleanLegacyNone(project.advancePaymentMethod) && (
                    <span className="text-xs font-medium text-muted-foreground">
                      {project.advancePaymentMethod}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 border-t border-border/70 pt-2.5">
                  <div className="mb-1 text-[0.68rem] font-semibold text-muted-foreground">
                    {t.projects.advanceInvoiceNumber}
                  </div>
                  {advanceInvoiceSerial ? (
                    <CopyBadge
                      value={advanceInvoiceSerial}
                      copyLabel={t.common.copy}
                      copiedLabel={t.common.copied}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {t.projects.noInvoiceNumber}
                    </span>
                  )}
                </div>
              </div>

              {/* Remaining / Final Invoice */}
              <div className="rounded-2xl border bg-muted/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">
                    {t.projects.remainingAmount}
                  </span>
                  <PaymentTogglePill
                    projectId={project.id}
                    kind="remaining"
                    paid={Boolean(project.isRemainingPaid)}
                    paidLabel={t.projects.paid}
                    unpaidLabel={t.projects.notPaid}
                    toggleHint={
                      project.isRemainingPaid
                        ? t.projects.markUnpaid
                        : t.projects.markPaid
                    }
                  />
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-base font-bold">
                    {remaining !== null
                      ? `${remaining.toLocaleString(dateLocale)} Ft`
                      : t.common.notSet}
                  </span>
                  {cleanLegacyNone(project.remainingPaymentMethod) && (
                    <span className="text-xs font-medium text-muted-foreground">
                      {project.remainingPaymentMethod}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 border-t border-border/70 pt-2.5">
                  <div className="mb-1 text-[0.68rem] font-semibold text-muted-foreground">
                    {t.projects.finalInvoiceNumber}
                  </div>
                  {finalInvoiceSerial ? (
                    <CopyBadge
                      value={finalInvoiceSerial}
                      copyLabel={t.common.copy}
                      copiedLabel={t.common.copied}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {t.projects.noInvoiceNumber}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ORDER DETAILS & FINANCIAL SUMMARY */}
          <div className="rounded-3xl border bg-card p-5 shadow-2xs">
            <div className="mb-3.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
              {t.projects.details}
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {cleanLegacyNone(project.price) && (
                <div className="rounded-2xl bg-muted/45 p-3">
                  <div className="text-[0.68rem] font-semibold text-muted-foreground">
                    {t.projects.salePrice}
                  </div>
                  <div className="mt-0.5 font-mono text-base font-extrabold text-berry">
                    {project.price}
                  </div>
                </div>
              )}

              {cleanLegacyNone(project.materialCost) && (
                <div className="rounded-2xl bg-muted/45 p-3">
                  <div className="text-[0.68rem] font-semibold text-muted-foreground">
                    {t.projects.materialCost}
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold">
                    {project.materialCost}
                  </div>
                </div>
              )}

              {profit !== null && (
                <div className="col-span-2 flex items-center justify-between rounded-2xl border border-emerald-500/20 bg-emerald-500/8 px-3.5 py-2.5">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    {t.projects.netProfit}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    {profit.toLocaleString(dateLocale)} Ft
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t pt-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t.projects.deadline}</span>
                <span className="font-semibold">
                  {project.deadline
                    ? project.deadline.toLocaleDateString(dateLocale)
                    : t.common.notSet}
                </span>
              </div>

              {cleanLegacyNone(project.shippingMethod) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">{t.projects.shipping}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Truck className="size-4 text-teal" />
                    {project.shippingMethod}
                  </span>
                </div>
              )}

              {project.familyGuyEpisodes !== null && (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Tv className="size-4 text-berry" />
                    {t.projects.familyGuy}
                  </span>
                  <span className="font-semibold">
                    {episodesLabel(project.familyGuyEpisodes, lang)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{t.projects.createdAt}</span>
                <span>
                  {project.createdAt
                    ? project.createdAt.toLocaleDateString(dateLocale)
                    : t.common.notSet}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT COLUMN ON DESKTOP: PHOTOS, NOTES, YARNS, ATTACHMENTS, QUOTES */}
        <div className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-7">
          {project.photos.length > 0 && (
            <div className="rounded-3xl border bg-card p-5 shadow-2xs">
              <div className="mb-3.5 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
                  {t.projects.photos} ({project.photos.length})
                </span>
              </div>
              <PhotoLightbox
                photos={project.photos
                  .filter((p): p is typeof p & { filename: string } => Boolean(p.filename))
                  .map((p) => ({
                    id: p.id,
                    src: `/uploads/${p.filename}`,
                    alt: project.title ?? "",
                  }))}
              />
            </div>
          )}

          {cleanLegacyNone(project.notes) && (
            <div className="rounded-3xl border bg-card p-5 shadow-2xs">
              <div className="mb-2.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
                {t.projects.notes}
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-line text-foreground">
                {project.notes}
              </div>
            </div>
          )}

          {project.yarnsUsed.length > 0 && (
            <div className="rounded-3xl border bg-card p-5 shadow-2xs">
              <div className="mb-3.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
                {t.projects.form.yarnsUsed}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {project.yarnsUsed.map((y) => {
                  const swatch = y.colorHex ?? y.yarn?.colorHex ?? "#d6cfc7";
                  const inner = (
                    <div className="flex items-center gap-3 rounded-2xl border bg-muted/35 px-3.5 py-2.5 transition-colors hover:bg-accent/50">
                      <span
                        className="size-8 shrink-0 rounded-full border-2 border-white shadow-xs"
                        style={{ background: swatch }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">
                          {y.brand || "—"}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          {y.color && <span>{y.color}</span>}
                          {y.weightGrams != null && <span>· {y.weightGrams} g</span>}
                        </div>
                      </div>
                      {y.amount && (
                        <span className="shrink-0 rounded-full bg-berry/12 px-2.5 py-0.5 text-xs font-bold text-berry">
                          {y.amount}
                        </span>
                      )}
                    </div>
                  );
                  return y.yarn?.id ? (
                    <Link key={y.id} href={`/yarns/${y.yarn.id}`}>
                      {inner}
                    </Link>
                  ) : (
                    <div key={y.id}>{inner}</div>
                  );
                })}
              </div>
            </div>
          )}

          {project.attachments.length > 0 && (
            <div className="rounded-3xl border bg-card p-5 shadow-2xs">
              <div className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
                {t.projects.attachments}
              </div>
              <div className="flex flex-col gap-2">
                {project.attachments.map((att) => (
                  <a
                    key={att.id}
                    href={`/attachments/${att.filename}`}
                    download
                    className="flex min-h-11 items-center gap-3 rounded-2xl border bg-muted/40 px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    <FileText className="size-4.5 shrink-0 text-teal" />
                    <span className="flex-1 truncate">{att.originalName}</span>
                    <Download className="size-4 shrink-0 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-3xl border bg-card p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
                {t.projects.quotes}
              </div>
              <Link
                href={`/projects/${project.id}/edit`}
                className="text-xs font-bold text-berry hover:underline"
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
                    className="flex min-h-11 items-center justify-between gap-2 rounded-2xl border bg-muted/40 px-3.5 py-2.5 text-sm transition-colors hover:bg-accent"
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <Calculator className="size-4 text-teal" />
                      {c.title || t.calculator.unnamed}
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {(c.total ?? 0).toLocaleString(dateLocale)} Ft
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                <span>{t.projects.noLinkedQuotes}</span>
                <Sparkles className="size-4 text-muted-foreground/50" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

