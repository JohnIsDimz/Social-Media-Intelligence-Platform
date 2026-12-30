import type { ReactNode } from "react";
import { LayoutDashboard, Radio, ScanSearch, Target, Plus, Bell, BellOff, Database } from "lucide-react";
import { cn } from "../lib/ui";
import type { Tracker } from "../types";

export type View = "overview" | "monitor" | "analyzer" | "trackers";

const NAV: { key: View; label: string; Icon: typeof Radio }[] = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "monitor", label: "Monitor", Icon: Radio },
  { key: "analyzer", label: "Analyzer", Icon: ScanSearch },
  { key: "trackers", label: "Trackers", Icon: Target },
];

export type Connection = "connected" | "connecting" | "disconnected" | "polling";

const CONNECTION: Record<Connection, { dot: string; label: string }> = {
  connected: { dot: "bg-jade", label: "Live" },
  polling: { dot: "bg-amber", label: "Syncing every 8s" },
  connecting: { dot: "bg-ink-3 animate-pulse", label: "Connecting" },
  disconnected: { dot: "bg-brick", label: "Offline" },
};

interface ShellProps {
  view: View;
  onView: (v: View) => void;
  trackers: Tracker[];
  activeTrackerId: string;
  onSelectTracker: (id: string) => void;
  onAddTracker: () => void;
  onOpenSources: () => void;
  connection: Connection;
  notificationsOn: boolean;
  onToggleNotifications: () => void;
  clock?: string;
  children: ReactNode;
}

export function Shell({
  view,
  onView,
  trackers,
  activeTrackerId,
  onSelectTracker,
  onAddTracker,
  onOpenSources,
  connection,
  notificationsOn,
  onToggleNotifications,
  clock,
  children,
}: ShellProps) {
  const conn = CONNECTION[connection];

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink" id="app-root">
      <header className="sticky top-0 z-30 border-b border-hair bg-surface/90 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-[12px] font-semibold text-white">
              S
            </span>
            <span className="hidden text-[14px] font-semibold tracking-tight sm:inline">SMIP</span>
          </div>

          <div className="mx-1 h-5 w-px bg-hair" aria-hidden="true" />

          <label className="sr-only" htmlFor="tracker-select">
            Active tracker
          </label>
          <select
            id="tracker-select"
            value={activeTrackerId}
            onChange={(e) => e.target.value && onSelectTracker(e.target.value)}
            className="min-w-0 max-w-[220px] flex-1 truncate rounded-md border border-hair bg-surface px-2.5 py-1.5 text-[13px] text-ink sm:flex-none"
          >
            <option value="">{trackers.length ? "Select a tracker" : "No trackers yet"}</option>
            {trackers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.query}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-1.5">
            {clock && (
              <span className="tnum hidden px-2 text-[12px] text-ink-3 xl:inline">{clock}</span>
            )}
            <span className="hidden items-center gap-1.5 rounded-md px-2 py-1 text-[12px] text-ink-2 md:flex" title={conn.label}>
              <span className={cn("h-2 w-2 rounded-full", conn.dot)} aria-hidden="true" />
              {conn.label}
            </span>
            <button
              onClick={onToggleNotifications}
              aria-pressed={notificationsOn}
              title={notificationsOn ? "Notifications on" : "Enable notifications"}
              className="grid h-8 w-8 place-items-center rounded-md text-ink-2 hover:bg-paper-2"
            >
              {notificationsOn ? <Bell size={16} aria-hidden="true" /> : <BellOff size={16} aria-hidden="true" />}
              <span className="sr-only">Toggle notifications</span>
            </button>
            <button
              onClick={onOpenSources}
              title="Data sources"
              className="grid h-8 w-8 place-items-center rounded-md text-ink-2 hover:bg-paper-2"
            >
              <Database size={16} aria-hidden="true" />
              <span className="sr-only">Data sources</span>
            </button>
            <button
              onClick={onAddTracker}
              className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-[13px] font-medium text-white hover:bg-ink-2"
            >
              <Plus size={14} aria-hidden="true" />
              <span className="hidden sm:inline">New tracker</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        <nav aria-label="Main" className="border-hair bg-surface md:w-[200px] md:shrink-0 md:border-r">
          <ul className="scrollbar-none flex gap-1 overflow-x-auto p-2 md:sticky md:top-[57px] md:flex-col md:p-3">
            {NAV.map(({ key, label, Icon }) => {
              const active = view === key;
              return (
                <li key={key} className="shrink-0">
                  <button
                    onClick={() => onView(key)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors",
                      active ? "bg-paper-2 text-ink" : "text-ink-2 hover:bg-paper-2/60 hover:text-ink"
                    )}
                  >
                    <Icon size={16} aria-hidden="true" className={active ? "text-teal" : "text-ink-3"} />
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="hidden px-6 pb-4 text-[11px] text-ink-3 md:block tnum">build {__APP_VERSION__}</p>
        </nav>

        <main className="min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
