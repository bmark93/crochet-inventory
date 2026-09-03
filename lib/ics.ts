import type { Project } from "@/lib/generated/prisma/client";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDateStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function formatDateOnly(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
}

function escapeIcs(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");
}

export function generateIcs(project: Project, lang: "hu" | "en" = "hu"): string {
  const deadline = project.deadline ?? new Date();
  const dtstart = formatDateOnly(deadline);
  const dtend = formatDateOnly(new Date(deadline.getTime() + 24 * 60 * 60 * 1000));
  const dtstamp = formatDateStamp(new Date());

  const untitled = lang === "en" ? "Project" : "Projekt";
  const reminder =
    lang === "en" ? "Reminder: deadline in 1 week" : "Emlékeztető: 1 hét múlva határidő";

  const summary = escapeIcs(
    `${project.title || untitled}${project.customerName ? ` – ${project.customerName}` : ""}`
  );
  const description = escapeIcs(project.notes ?? "");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Horgoltkák//Fonal Leltár//HU",
    "BEGIN:VEVENT",
    `UID:horgoltkak-${project.id}@horgoltkak`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${dtstart}`,
    `DTEND;VALUE=DATE:${dtend}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(`${reminder} – ${project.title || untitled}`)}`,
    "TRIGGER:-P7D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
