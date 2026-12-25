import React from 'react';
import { fullCharacterName } from './characterNames';

function Stat({ label, value, detail }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <p className="text-xs text-slate-600">{label}</p>
      <p className="text-lg font-bold text-slate-900">{value}</p>
      {detail && <p className="text-xs text-slate-600">{detail}</p>}
    </div>
  );
}

// Facts from the data, shown whether or not the AI analysis works
export default function EpisodeFacts({ facts, onSelectSeason }) {
  const difference = facts.viewers_millions - facts.season_average_millions;
  const comparison = Math.abs(difference) < 0.005
    ? 'Same as the season average'
    : `${Math.abs(difference).toFixed(2)}M ${difference > 0 ? 'above' : 'below'} the season average of ${facts.season_average_millions}M`;
  const most = facts.top_speakers[0]?.lines ?? 1;

  return (
    <section className="border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <div>
        <span className="text-xs text-[#17459D] font-semibold uppercase tracking-wider">
          Season {facts.season}, Episode {facts.episode}
        </span>
        <h2 className="text-xl font-bold text-slate-900">{facts.title}</h2>
        <button type="button" onClick={onSelectSeason} className="text-sm font-semibold text-[#17459D] hover:underline">
          See all of season {facts.season}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Stat label="U.S. viewers" value={`${facts.viewers_millions}M`} detail={comparison} />
        <Stat label="Rank in season by viewers" value={`${facts.season_rank} of ${facts.season_titles.length}`} />
        <Stat label="Script lines" value={facts.total_lines.toLocaleString()} />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800">Who spoke most</h3>
        {facts.top_speakers.map((speaker) => (
          <div key={speaker.name} className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0 truncate text-slate-800">{fullCharacterName(speaker.name)}</span>
            <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-[#0b2545] h-full rounded-full" style={{ width: `${(speaker.lines / most) * 100}%` }} />
            </div>
            <span className="w-16 shrink-0 text-right text-xs text-slate-500">{speaker.lines} lines</span>
          </div>
        ))}
      </div>
    </section>
  );
}
