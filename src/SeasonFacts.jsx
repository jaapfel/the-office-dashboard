import React from 'react';
import { fullCharacterName } from './characterNames';

// Facts from the data about a whole season, shown whether or not the AI analysis works
export default function SeasonFacts({ facts, onSelectEpisode }) {
  const highest = Math.max(...facts.episodes.map((e) => e.viewers_millions));

  return (
    <section className="border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <div>
        <span className="text-xs text-[#17459D] font-semibold uppercase tracking-wider">All episodes</span>
        <h2 className="text-xl font-bold text-slate-900">Season {facts.season}</h2>
        <p className="text-sm text-slate-600">
          {facts.average_millions}M average U.S. viewers, {facts.episodes.length} episodes,{' '}
          {facts.total_lines.toLocaleString()} script lines
        </p>
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-800">Viewers by episode</h3>
        <p className="text-xs text-slate-500">Amber marks an unusual episode. Select one to analyze it.</p>
        <div className="max-h-72 overflow-y-auto pr-1">
          {facts.episodes.map((item) => (
            <button
              key={item.episode}
              type="button"
              onClick={() => onSelectEpisode(facts.season, item.episode)}
              className="w-full flex items-center gap-2 text-left text-xs py-1 hover:bg-sky-50 rounded"
            >
              <span className="w-32 sm:w-48 shrink-0 truncate text-slate-800">{item.episode}. {item.title}</span>
              <span className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                <span
                  className={`block h-full rounded-full ${item.unusual ? 'bg-amber-500' : 'bg-[#0b2545]'}`}
                  style={{ width: `${(item.viewers_millions / highest) * 100}%` }}
                />
              </span>
              <span className="w-12 shrink-0 text-right text-slate-600">{item.viewers_millions}M</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-800 mb-1">Who spoke most</h3>
        <p className="text-sm text-slate-700">
          {facts.top_speakers.map((s) => `${fullCharacterName(s.name)} (${s.lines.toLocaleString()} lines)`).join(', ')}
        </p>
      </div>
    </section>
  );
}
