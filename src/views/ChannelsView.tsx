import { useMemo, useState } from "react";
import { ButtonLike, Chip, Empty } from "../components/Kit";
import { fmt, channelLabel, relativeTime, cn } from "../lib/ui";
import type { MonitorResult, Tracker } from "../types";
import { Download, RefreshCw, Search, ExternalLink, Plus } from "lucide-react";

interface ChannelsViewProps {
  tracker: Tracker | undefined;
  results: MonitorResult[];
  isScanning: boolean;
  onScan: () => void;
  onExport: () => void;
  onAddTracker: () => void;
}

type SentimentFilter = "all" | "positive" | "neutral" | "negative";
type SortKey = "newest" | "engagement";

const SENTIMENT_TONE: Record<string, string> = {
  positive: "bg-jade/10 text-jade",
  neutral: "bg-paper-2 text-ink-2",
  negative: "bg-brick/10 text-brick",
};

export function ChannelsView({ tracker, results, isScanning, onScan, onExport, onAddTracker }: ChannelsViewProps) {
  const [sentiment, setSentiment] = useState<SentimentFilter>("all");
  const [platform, setPlatform] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  const counts = useMemo(() => {
    const c = { positive: 0, neutral: 0, negative: 0 };
    for (const r of results) if (r.sentiment in c) c[r.sentiment as keyof typeof c]++;
    return c;
  }, [results]);

  const platforms = useMemo(() => {
    const set = new Set(results.map((r) => r.platform));
    return Array.from(set).sort();
  }, [results]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = results.filter(
      (r) =>
        (sentiment === "all" || r.sentiment === sentiment) &&
        (platform === "all" || r.platform === platform) &&
        (!q ||
          (r.title ?? "").toLowerCase().includes(q) ||
          (r.content ?? "").toLowerCase().includes(q) ||
          (r.author ?? "").toLowerCase().includes(q))
    );
    return filtered.sort((a, b) =>
      sort === "engagement"
        ? (b.engagementScore ?? -1) - (a.engagementScore ?? -1)
        : String(b.date ?? "").localeCompare(String(a.date ?? ""))
    );
  }, [results, sentiment, platform, query, sort]);

  if (!tracker) {
    return (
      <div className="card flex flex-col items-start gap-3 p-6">
        <h1 className="text-[20px] font-semibold tracking-tight">Monitor</h1>
        <p className="text-[13px] text-ink-3">Add a brand, product or hashtag to start collecting mentions.</p>
        <ButtonLike variant="solid" onClick={onAddTracker}>
          <Plus size={14} aria-hidden="true" />
          New tracker
        </ButtonLike>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-[20px] font-semibold tracking-tight">{tracker.query}</h1>
          <p className="mt-0.5 text-[13px] text-ink-3">
            {fmt(results.length)} mention{results.length === 1 ? "" : "s"} ·{" "}
            {tracker.platforms.length} channel{tracker.platforms.length === 1 ? "" : "s"} ·{" "}
            <span className="capitalize">{tracker.type}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <ButtonLike variant="outline" onClick={onExport} disabled={results.length === 0}>
            <Download size={14} aria-hidden="true" />
            Export CSV
          </ButtonLike>
          <ButtonLike variant="solid" onClick={onScan} disabled={isScanning}>
            <RefreshCw size={14} aria-hidden="true" className={cn(isScanning && "animate-spin")} />
            {isScanning ? "Scanning…" : "Scan now"}
          </ButtonLike>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(["positive", "neutral", "negative"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSentiment(sentiment === s ? "all" : s)}
            aria-pressed={sentiment === s}
            className={cn(
              "card px-4 py-3 text-left transition-colors",
              sentiment === s && "ring-2 ring-teal/40"
            )}
          >
            <p className="text-[12px] capitalize text-ink-3">{s}</p>
            <p className="mt-0.5 text-[20px] font-semibold tnum">{fmt(counts[s])}</p>
          </button>
        ))}
      </div>

      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={14} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <label className="sr-only" htmlFor="mention-search">
            Search mentions
          </label>
          <input
            id="mention-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, text or author"
            className="w-full rounded-md border border-hair bg-surface py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-teal"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="platform-filter">
            Platform
          </label>
          <select
            id="platform-filter"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-md border border-hair bg-surface px-2.5 py-1.5 text-[13px]"
          >
            <option value="all">All platforms</option>
            {platforms.map((p) => (
              <option key={p} value={p}>
                {channelLabel(p)}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="sort-select">
            Sort
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-md border border-hair bg-surface px-2.5 py-1.5 text-[13px]"
          >
            <option value="newest">Newest</option>
            <option value="engagement">Most engaged</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Chip active={sentiment === "all"} onClick={() => setSentiment("all")}>
          All sentiment
        </Chip>
        {(["positive", "neutral", "negative"] as const).map((s) => (
          <Chip key={s} active={sentiment === s} onClick={() => setSentiment(s)}>
            {s}
          </Chip>
        ))}
        <span className="ml-auto self-center text-[12px] text-ink-3 tnum">
          showing {fmt(rows.length)} of {fmt(results.length)}
        </span>
      </div>

      {results.length === 0 ? (
        <Empty>
          {isScanning
            ? "Scanning the enabled channels…"
            : "No mentions yet. Press “Scan now” to collect from the channels this tracker uses."}
        </Empty>
      ) : rows.length === 0 ? (
        <Empty>No mention matches these filters.</Empty>
      ) : (
        <ul className="card divide-y divide-hair overflow-hidden">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-1.5 px-4 py-3 hover:bg-paper/60">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                <span className="font-medium capitalize text-ink-2">{channelLabel(r.platform)}</span>
                {r.author && <span className="truncate">{r.author}</span>}
                <span aria-hidden="true">·</span>
                <span>{r.date ? relativeTime(r.date) : "date unknown"}</span>
                <span
                  className={cn(
                    "ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
                    SENTIMENT_TONE[r.sentiment] ?? SENTIMENT_TONE.neutral
                  )}
                >
                  {r.sentiment}
                </span>
              </div>
              {r.title && <p className="text-[14px] font-medium leading-snug text-ink">{r.title}</p>}
              {r.content && <p className="line-clamp-2 text-[13px] leading-relaxed text-ink-2">{r.content}</p>}
              <div className="flex flex-wrap items-center gap-3 text-[12px] text-ink-3">
                {r.emotion && <span className="capitalize">{r.emotion}</span>}
                {r.engagement && <span>engagement: {r.engagement}</span>}
                {typeof r.engagementScore === "number" && <span className="tnum">{fmt(r.engagementScore)} interactions</span>}
                {r.url && (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-teal hover:underline"
                  >
                    Open
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
