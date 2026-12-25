import React, { useState, useEffect } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { fetchTrend, fetchTrendExplanation } from './theOfficeApi';
import { fullCharacterName } from './characterNames';

// Seasons with an earlier season to compare against
const SEASONS = [2, 3, 4, 5, 6, 7, 8, 9];

function EpisodeLink({ episode, onSelectEpisode }) {
  return (
    <button
      type="button"
      onClick={() => onSelectEpisode(episode.season, episode.episode)}
      className="text-xs font-semibold text-[#17459D] bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-md px-2 py-1 text-left"
    >
      S{episode.season}E{episode.episode} {episode.title}
    </button>
  );
}

// The figures are worked out from the data; the AI only puts them into words
export default function WhyPanel({ season, onSeasonChange, onSelectEpisode }) {
  const [facts, setFacts] = useState(null);
  const [explanation, setExplanation] = useState(null);

  // Loads without being asked. With no season, the API picks the biggest drop.
  useEffect(() => {
    let current = true;
    setExplanation(null);
    fetchTrend(season).then((result) => {
      if (!current) return;
      setFacts(result);
      if (result.error) return;
      if (season == null) {
        onSeasonChange(result.season);
        return;
      }
      fetchTrendExplanation(result.season).then((text) => {
        if (current) setExplanation(text);
      });
    });
    return () => { current = false; };
  }, [season]);

  const ready = facts && !facts.error && facts.season === season;
  const fell = ready && facts.change_percent < 0;

  return (
    <section className="border border-sky-200 bg-sky-50/40 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#17459D]" />
          Why did it change?
        </h3>
        <label className="text-sm text-slate-700 flex items-center gap-2">
          Season
          <select
            value={season ?? ''}
            onChange={(e) => onSeasonChange(Number(e.target.value))}
            className="h-10 bg-white border border-slate-700 rounded-lg px-3 text-base sm:text-sm"
          >
            {season == null && <option value="">...</option>}
            {SEASONS.map((s) => <option key={s} value={s}>{s} compared with {s - 1}</option>)}
          </select>
        </label>
      </div>

      {facts?.error && <p role="alert" className="text-sm text-red-700">{facts.error}</p>}
      {!facts && <p className="text-sm text-slate-500">Loading...</p>}

      {ready && (
        <>
          <p className="text-sm text-slate-800">
            Average viewers {fell ? 'fell' : 'rose'} <strong>{Math.abs(facts.change_percent)}%</strong>, from{' '}
            {facts.previous_average_millions}M to {facts.average_millions}M.
          </p>

          <div className="flex flex-wrap gap-2">
            {facts.movers.map((mover) => (
              <div key={mover.name} className="bg-white border border-slate-200 rounded-xl px-3 py-2">
                <p className="text-xs text-slate-600">{fullCharacterName(mover.name)}'s share of lines</p>
                <p className="text-sm font-bold text-slate-900">{mover.previous_share}% to {mover.share}%</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            {!explanation && (
              <p className="text-sm text-slate-500 italic flex items-center gap-2">
                <Sparkles className="h-4 w-4 animate-spin text-[#17459D]" />
                Writing an explanation...
              </p>
            )}
            {explanation?.error && <p role="alert" className="text-sm text-red-700">{explanation.error}</p>}
            {explanation && !explanation.error && (
              <>
                <p className="font-semibold text-slate-900">{explanation.headline}</p>
                <ul className="space-y-3">
                  {explanation.reasons.map((reason, i) => (
                    <li key={i} className="text-sm text-slate-700 space-y-1.5">
                      <p>{reason.text}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {reason.episodes.map((episode) => (
                          <EpisodeLink key={`${episode.season}-${episode.episode}`} episode={episode} onSelectEpisode={onSelectEpisode} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="text-xs text-slate-500">
              Written by AI from the figures above. They show what changed at the same time, not what caused it.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
