import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Smile, User, FileText, AlertTriangle } from 'lucide-react';
import { analyzeEpisode, fetchEpisode, fetchSeason } from './theOfficeApi';
import SeasonFacts from './SeasonFacts';
import WhyPanel from './WhyPanel';
import EpisodeFacts from './EpisodeFacts';

// Episodes per season as the scripts number them, where an hour-long episode is one
const EPISODE_COUNTS = [6, 22, 23, 14, 26, 24, 24, 24, 23];

const nameOf = ({ season, episode }) => (episode ? `Season ${season}, Episode ${episode}` : `Season ${season}, all episodes`);

export default function AnalysisPanel({ season: shownSeason, episode: shownEpisode, sourceQuote, onChooseEpisode }) {
  // What the selectors say, which may not have been run yet
  const [season, setSeason] = useState(shownSeason);
  const [episodeNumber, setEpisodeNumber] = useState(shownEpisode);
  // The result along with the episode it is for
  const [analysis, setAnalysis] = useState(null);
  const [facts, setFacts] = useState(null);
  const [loading, setLoading] = useState(false);
  const latestRequest = useRef(0);
  // Kept so that going back to an episode does not ask the AI again
  const cache = useRef(new Map());

  const handleAnalyze = async (forSeason, forEpisode, { fresh = false } = {}) => {
    const request = ++latestRequest.current;
    const key = `${forSeason}-${forEpisode ?? 'all'}`;
    if (fresh || !cache.current.has(key)) cache.current.set(key, analyzeEpisode(forSeason, forEpisode));
    setLoading(true);
    setAnalysis(null);
    const result = await cache.current.get(key);
    if (result.error) cache.current.delete(key);
    // A newer analysis has started since, so this answer is out of date
    if (request !== latestRequest.current) return;
    setAnalysis({ ...result, season: forSeason, episode: forEpisode });
    setLoading(false);
  };

  useEffect(() => {
    let current = true;
    setSeason(shownSeason);
    setEpisodeNumber(shownEpisode);
    setFacts(null);
    const load = shownEpisode ? fetchEpisode(shownSeason, shownEpisode) : fetchSeason(shownSeason);
    load.then((result) => {
      if (current) setFacts(result);
    });
    handleAnalyze(shownSeason, shownEpisode);
    return () => { current = false; };
  }, [shownSeason, shownEpisode]);

  // Running a different episode changes the address, which loads it
  const handleRun = () => {
    if (season === shownSeason && episodeNumber === shownEpisode) {
      handleAnalyze(season, episodeNumber, { fresh: true });
    } else {
      onChooseEpisode(season, episodeNumber);
    }
  };

  const episodeCount = EPISODE_COUNTS[season - 1] ?? 0;
  const titles = facts?.season === season ? facts.season_titles : [];
  // Facts for what is shown now, not for what was shown a moment ago
  const shownFacts = facts && facts.season === shownSeason && (facts.episode ?? null) === shownEpisode ? facts : null;
  const quote = sourceQuote?.episode === `S${shownSeason}E${shownEpisode}` ? sourceQuote : null;

  const handleSeasonChange = (value) => {
    setSeason(value);
    if (episodeNumber && episodeNumber > EPISODE_COUNTS[value - 1]) setEpisodeNumber(EPISODE_COUNTS[value - 1]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Controls */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-4 sm:p-6 space-y-6 lg:col-span-1 lg:self-start">
        <h2 className="text-lg font-semibold text-slate-900">What to analyze</h2>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <label className="block">
            <span className="block text-sm font-medium text-slate-800 mb-1">Season</span>
            <select
              value={season}
              onChange={(e) => handleSeasonChange(Number(e.target.value))}
              className="w-full h-12 bg-white border border-slate-700 rounded-lg px-3 text-base sm:text-sm text-slate-900 cursor-pointer focus:outline-none focus:border-[#17459D]"
            >
              {Array.from({ length: EPISODE_COUNTS.length }, (_, i) => (
                <option key={i + 1} value={i + 1}>Season {i + 1}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-sm font-medium text-slate-800 mb-1">Episode</span>
            <select
              value={episodeNumber ?? ''}
              onChange={(e) => setEpisodeNumber(Number(e.target.value) || null)}
              className="w-full h-12 bg-white border border-slate-700 rounded-lg px-3 text-base sm:text-sm text-slate-900 cursor-pointer focus:outline-none focus:border-[#17459D]"
            >
              <option value="">All episodes</option>
              {Array.from({ length: episodeCount }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {titles[i] ? `${i + 1}. ${titles[i]}` : `Episode ${i + 1}`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          onClick={handleRun}
          disabled={loading}
          className="w-full bg-[#17459D] hover:bg-[#17459D] text-white font-medium py-2.5 rounded-lg transition flex items-center justify-center space-x-2"
        >
          <Sparkles className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Evaluating Scripts...' : 'Run Analysis'}</span>
        </button>
      </div>

      <div className="space-y-6 lg:col-span-2 min-w-0">
      {quote && (
        <div className="bg-sky-50 border border-sky-200 rounded-xl p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">The line you came from</p>
            <button type="button" onClick={() => { window.location.hash = '/search'; }} className="text-sm font-semibold text-[#17459D] hover:underline shrink-0">
              Back to results
            </button>
          </div>
          <p className="text-sm text-slate-800 mt-2 break-words"><span className="font-semibold">{quote.character}:</span> "{quote.line}"</p>
        </div>
      )}

      {shownFacts && (shownEpisode
        ? <EpisodeFacts facts={shownFacts} onSelectSeason={() => onChooseEpisode(shownSeason, null)} />
        : <SeasonFacts facts={shownFacts} onSelectEpisode={onChooseEpisode} />)}

      {!shownEpisode && shownSeason > 1 && <WhyPanel season={shownSeason} onSelectEpisode={onChooseEpisode} />}

      {/* Output Panel */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-4 sm:p-6 flex flex-col justify-center min-w-0 min-h-[12rem]">
        {analysis?.error ? (
          <div role="alert" className="text-center space-y-1">
            <p className="text-slate-900 font-semibold">{nameOf(analysis)}</p>
            <p className="text-sm text-red-700">{analysis.error}</p>
          </div>
        ) : analysis ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <span className="text-xs text-[#17459D] font-semibold uppercase tracking-wider">Analysis</span>
                <p className="text-xl font-bold text-slate-900">{nameOf(analysis)}</p>
                {analysis.lines_analyzed && (
                  <p className="text-xs text-slate-500">Based on all {analysis.lines_analyzed} script lines</p>
                )}
              </div>
            </div>

            {analysis.unusual && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-1">
                <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Unusual episode: {analysis.unusual.percent}% {analysis.unusual.direction} the season's median audience
                </p>
                <p className="text-sm text-slate-700">
                  {analysis.unusual.viewers_millions}M viewers, against a season median of {analysis.unusual.typical_millions}M.
                </p>
                {analysis.unusual.reason && (
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold">Likely reason (AI's suggestion, not from the data):</span> {analysis.unusual.reason}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/60 p-4 rounded-xl border border-slate-700/60 flex items-center space-x-3">
                <div className="bg-[#17459D]/20 p-3 rounded-lg text-[#17459D]">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Main Lead Characters</p>
                  <p className="text-base font-semibold text-slate-900 mt-0.5">{analysis.main_characters}</p>
                </div>
              </div>

              <div className="bg-white/60 p-4 rounded-xl border border-slate-700/60 flex items-center space-x-3">
                <div className="bg-emerald-600/20 p-3 rounded-lg text-emerald-400">
                  <Smile className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">{analysis.episode ? 'Episode' : 'Season'} Sentiment</p>
                  <p className="text-base font-semibold text-slate-900 mt-0.5">{analysis.sentiment}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/60 p-5 rounded-xl border border-slate-700/60 space-y-2">
              <div className="flex items-center space-x-2 text-[#17459D] font-medium text-sm">
                <FileText className="h-4 w-4" />
                <span>{analysis.episode ? 'Episode Summary' : 'Season Summary'}</span>
              </div>
              <p className="text-slate-700 text-sm leading-relaxed">{analysis.summary}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-center text-sm">
            {loading
              ? (shownEpisode ? 'Reading the whole script...' : "Reading every script in the season. This takes longer than one episode...")
              : 'Choose what to analyze, then run the analysis.'}
          </p>
        )}
      </div>
      </div>
    </div>
  );
}
