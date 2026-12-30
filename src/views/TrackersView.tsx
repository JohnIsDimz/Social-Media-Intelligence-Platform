import { ButtonLike, Empty } from "../components/Kit";
import { channelLabel, shortDate, cn } from "../lib/ui";
import type { Tracker } from "../types";
import { Plus, Trash2 } from "lucide-react";

interface TrackersViewProps {
  trackers: Tracker[];
  activeTrackerId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onAddTracker: () => void;
}

export function TrackersView({ trackers, activeTrackerId, onSelect, onDelete, onAddTracker }: TrackersViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight">Trackers</h1>
          <p className="mt-0.5 text-[13px] text-ink-3">
            {trackers.length} tracker{trackers.length === 1 ? "" : "s"}. Open one to monitor its mentions.
          </p>
        </div>
        <ButtonLike variant="solid" onClick={onAddTracker}>
          <Plus size={14} aria-hidden="true" />
          New tracker
        </ButtonLike>
      </div>

      {trackers.length === 0 ? (
        <Empty>No trackers yet. Create one for a brand, product, hashtag or URL.</Empty>
      ) : (
        <ul className="card divide-y divide-hair overflow-hidden">
          {trackers.map((t) => {
            const active = t.id === activeTrackerId;
            return (
              <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <button onClick={() => onSelect(t.id)} className="min-w-0 flex-1 text-left">
                  <p className={cn("truncate text-[14px] font-medium", active ? "text-teal" : "text-ink")}>{t.query}</p>
                  <p className="mt-0.5 text-[12px] text-ink-3">
                    <span className="capitalize">{t.type}</span>
                    {" · "}
                    {t.platforms.length ? t.platforms.map((p) => channelLabel(p)).join(", ") : "no channels"}
                    {t.createdAt ? ` · created ${shortDate(t.createdAt)}` : ""}
                  </p>
                </button>
                {active && <span className="rounded-full bg-teal-soft px-2 py-0.5 text-[11px] font-medium text-teal">active</span>}
                <button
                  onClick={() => {
                    if (window.confirm(`Delete tracker “${t.query}” and its collected mentions?`)) onDelete(t.id);
                  }}
                  className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-brick/10 hover:text-brick"
                  aria-label={`Delete ${t.query}`}
                  title="Delete tracker"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
