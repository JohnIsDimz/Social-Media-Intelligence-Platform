import { fmt, signed, sentimentText, relativeTime, channelLabel, cn } from "../lib/ui";
import type { DashboardStats, AIPredictionReport } from "../types";
import type { ChannelRow } from "../components/ChannelTable";
import { TrendForecast } from "../components/TrendForecast";
import { Section, Stat, Bar, Empty, ButtonLike } from "../components/Kit";
import { Download, Activity, AlertTriangle } from "lucide-react";

interface OverviewViewProps {
  stats: DashboardStats | null;
  channels: ChannelRow[];
  predictions: AIPredictionReport | null;
  predictionsLive: boolean;
  forecastError: string | null;
  isLoadingPredictions: boolean;
  onRefreshPredictions: () => void;
  onExport: () => void;
  activeQuery: string;
  activePlatforms: number;
  platformCount: number;
  onOpenSources: () => void;
}

export function OverviewView({
  stats,
  channels,
  predictions,
  predictionsLive,
  forecastError,
  isLoadingPredictions,
  onRefreshPredictions,
  onExport,
  activeQuery,
  onOpenSources,
}: OverviewViewProps) {
  const total = stats?.totalAnalyzed ?? 0;
  const hasData = total > 0;
  const overall = stats?.overallSentiment ?? "neutral";

  // Shares come from the daily counts, so they match what the trend chart shows.
  const trend = stats?.sentimentTrend ?? [];
  const pos = trend.reduce((a, d) => a + d.positive, 0);
  const neu = trend.reduce((a, d) => a + d.neutral, 0);
  const neg = trend.reduce((a, d) => a + d.negative, 0);
  const counted = pos + neu + neg;
  const posPct = counted ? (pos / counted) * 100 : 0;
  const negPct = counted ? (neg / counted) * 100 : 0;

  const platforms = stats?.platformDistribution ?? [];
  const platformTotal = platforms.reduce((a, p) => a + p.value, 0);
  const emotions = (stats?.emotionDistribution ?? []).slice(0, 6);
  const emotionTotal = emotions.reduce((a, e) => a + e.value, 0);
  const maxDay = Math.max(1, ...trend.map((d) => d.positive + d.neutral + d.negative));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[20px] font-semibold tracking-tight">Overview</h1>
          <p className="mt-0.5 truncate text-[13px] text-ink-3">
            {activeQuery ? <>Tracking “{activeQuery}”</> : "Select or create a tracker to begin"}
          </p>
        </div>
        <div className="flex gap-2">
          <ButtonLike variant="outline" onClick={onOpenSources}>
            <Activity size={14} aria-hidden="true" />
            Sources
          </ButtonLike>
          <ButtonLike variant="outline" onClick={onExport} disabled={!hasData}>
            <Download size={14} aria-hidden="true" />
            Export
          </ButtonLike>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Mentions" value={fmt(total)} hint={hasData ? `${trend.length} day(s)` : "nothing collected"} />
        <Stat
          label="Positive"
          value={hasData ? `${posPct.toFixed(0)}%` : "—"}
          tone={hasData ? "jade" : "muted"}
          hint={hasData ? `${fmt(pos)} mentions` : undefined}
        />
        <Stat
          label="Negative"
          value={hasData ? `${negPct.toFixed(0)}%` : "—"}
          tone={hasData ? "brick" : "muted"}
          hint={hasData ? `${fmt(neg)} mentions` : undefined}
        />
        <Stat
          label="Avg. score"
          value={hasData ? signed(stats!.averageScore) : "—"}
          hint={hasData ? `${sentimentText(overall)} overall` : "−1 to +1"}
          tone={hasData ? (overall === "positive" ? "jade" : overall === "negative" ? "brick" : "ink") : "muted"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section title="Sentiment over time" className="lg:col-span-2">
          {trend.length === 0 ? (
            <Empty>No dated mentions yet.</Empty>
          ) : (
            <>
              <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Daily mentions by sentiment">
                {trend.map((d) => {
                  const sum = d.positive + d.neutral + d.negative;
                  const h = (sum / maxDay) * 100;
                  const seg = (n: number) => (sum ? (n / sum) * 100 : 0);
                  return (
                    <div key={d.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                      <div
                        className="flex w-full flex-col-reverse overflow-hidden rounded-t-[4px]"
                        style={{ height: `${Math.max(h, 2)}%` }}
                        title={`${d.date}: ${d.positive} positive, ${d.neutral} neutral, ${d.negative} negative`}
                      >
                        <div className="bg-jade" style={{ height: `${seg(d.positive)}%` }} />
                        <div className="bg-hair" style={{ height: `${seg(d.neutral)}%` }} />
                        <div className="bg-brick" style={{ height: `${seg(d.negative)}%` }} />
                      </div>
                      <span className="truncate text-[11px] text-ink-3">{d.date}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-4 text-[12px] text-ink-3">
                <Legend color="bg-jade" label="Positive" />
                <Legend color="bg-hair" label="Neutral" />
                <Legend color="bg-brick" label="Negative" />
              </div>
            </>
          )}
        </Section>

        <Section title="Platforms">
          {platforms.length === 0 ? (
            <Empty>No platform data yet.</Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {platforms.map((p) => {
                const share = platformTotal ? (p.value / platformTotal) * 100 : 0;
                return (
                  <li key={p.name}>
                    <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                      <span className="capitalize text-ink">{channelLabel(p.name)}</span>
                      <span className="tnum text-ink-3">
                        {fmt(p.value)} · {share.toFixed(0)}%
                      </span>
                    </div>
                    <Bar pct={share} />
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section title="Emotions">
          {emotions.length === 0 ? (
            <Empty>No emotion data yet.</Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {emotions.map((e) => {
                const share = emotionTotal ? (e.value / emotionTotal) * 100 : 0;
                return (
                  <li key={e.name}>
                    <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                      <span className="capitalize text-ink">{e.name}</span>
                      <span className="tnum text-ink-3">{share.toFixed(0)}%</span>
                    </div>
                    <Bar pct={share} />
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section title="Top hashtags">
          {(stats?.topHashtags ?? []).length === 0 ? (
            <Empty>No hashtags found yet.</Empty>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {stats!.topHashtags.slice(0, 15).map((h) => (
                <span key={h.text} className="rounded-full bg-paper-2 px-2.5 py-1 text-[12px] text-ink-2 tnum">
                  #{h.text.replace(/^#/, "")} <span className="text-ink-3">{fmt(h.value)}</span>
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section title="Channel signals" className="lg:col-span-2">
          {channels.length === 0 ? (
            <Empty>No channel has reported yet.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="text-[12px] text-ink-3">
                    <th className="pb-2 font-medium">Channel</th>
                    <th className="pb-2 text-right font-medium">Mentions</th>
                    <th className="pb-2 text-right font-medium">Score</th>
                    <th className="pb-2 text-right font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {channels.map((c) => (
                    <tr key={c.platform} className="border-t border-hair">
                      <td className="py-2 capitalize text-ink">{channelLabel(c.platform)}</td>
                      <td className="py-2 text-right tnum text-ink-2">{fmt(c.buzzVolume)}</td>
                      <td
                        className={cn(
                          "py-2 text-right tnum",
                          c.buzzVolume === 0 ? "text-ink-3" : c.sentimentScore < 0 ? "text-brick" : "text-jade"
                        )}
                      >
                        {c.buzzVolume === 0 ? "—" : signed(c.sentimentScore)}
                      </td>
                      <td className="py-2 text-right tnum text-ink-3">
                        {c.velocity == null ? "—" : `${c.velocity > 0 ? "▲" : c.velocity < 0 ? "▼" : "•"} ${Math.abs(c.velocity).toFixed(0)}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <Section title="Recent alerts">
          {(stats?.recentAlerts ?? []).length === 0 ? (
            <Empty>No alerts. Alerts appear when real mentions trigger one.</Empty>
          ) : (
            <ul className="flex flex-col divide-y divide-hair">
              {stats!.recentAlerts.slice(0, 6).map((a) => (
                <li key={a.id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <AlertTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-amber" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] text-ink">{a.title}</p>
                    <p className="text-[12px] text-ink-3">{relativeTime(a.timestamp)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <div className="lg:col-span-3">
          <div className="card p-4 sm:p-5">
            <TrendForecast
              predictions={predictions}
              isLive={predictionsLive}
              loading={isLoadingPredictions}
              unavailableReason={forecastError}
              onRefresh={onRefreshPredictions}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", color)} aria-hidden="true" />
      {label}
    </span>
  );
}
