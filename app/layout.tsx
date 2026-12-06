import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Nav } from "@/components/nav";
import { LiveTimerBanner } from "@/components/live-timer-banner";
import { prisma } from "@/lib/prisma";
import { CLOSED_PROJECT_STATUSES } from "@/lib/constants";
import { getT } from "@/lib/i18n/lang";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getT();
  return {
    title: "Horgoltkák",
    description:
      lang === "en"
        ? "Craft studio inventory, work timer & quote calculator"
        : "Kézműves műhely, fonalkészlet és árkalkulátor",
  };
}

async function getShellState() {
  try {
    const [openProjects, archivedProjects, lowStockYarns, activeTimer] =
      await Promise.all([
        prisma.project.count({
          where: {
            OR: [
              { status: null },
              { status: { notIn: [...CLOSED_PROJECT_STATUSES] } },
            ],
          },
        }),
        prisma.project.count({
          where: { status: { in: [...CLOSED_PROJECT_STATUSES] } },
        }),
        prisma.yarn.count({
          where: { quantity: { lte: 1 } },
        }),
        prisma.projectTimeEntry.findFirst({
          where: { stoppedAt: null, startedAt: { not: null } },
          include: {
            project: {
              include: { timeEntries: true },
            },
          },
          orderBy: { startedAt: "desc" },
        }),
      ]);

    let runningBanner: {
      projectId: number | null;
      projectTitle: string;
      runningSinceMs: number;
      baseSeconds: number;
    } | null = null;

    if (activeTimer?.startedAt) {
      if (activeTimer.project) {
        const baseSeconds = activeTimer.project.timeEntries.reduce((sum, e) => {
          if (!e.startedAt || !e.stoppedAt) return sum;
          return (
            sum + Math.floor((e.stoppedAt.getTime() - e.startedAt.getTime()) / 1000)
          );
        }, 0);
        runningBanner = {
          projectId: activeTimer.project.id,
          projectTitle: activeTimer.project.title || `#${activeTimer.project.id}`,
          runningSinceMs: activeTimer.startedAt.getTime(),
          baseSeconds,
        };
      } else {
        runningBanner = {
          projectId: null,
          projectTitle: "Szabad stopper",
          runningSinceMs: activeTimer.startedAt.getTime(),
          baseSeconds: 0,
        };
      }
    }

    return {
      counts: { openProjects, archivedProjects, lowStockYarns },
      runningBanner,
    };
  } catch {
    return {
      counts: { openProjects: 0, archivedProjects: 0, lowStockYarns: 0 },
      runningBanner: null,
    };
  }
}

const themeInitScript = `
(function() {
  try {
    var s = localStorage.getItem('horgoltkak-theme');
    if (s === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [{ lang, t }, shell] = await Promise.all([getT(), getShellState()]);

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Nav lang={lang} t={t} counts={shell.counts} />
          <div className="flex min-w-0 flex-1 flex-col">
            {shell.runningBanner && (
              <LiveTimerBanner
                projectId={shell.runningBanner.projectId}
                projectTitle={shell.runningBanner.projectTitle}
                runningSinceMs={shell.runningBanner.runningSinceMs}
                baseSeconds={shell.runningBanner.baseSeconds}
                runningLabel={t.nav.runningTimer}
                openLabel={t.nav.openProject}
                stopLabel={t.timer.stop}
              />
            )}
            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-7">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}

