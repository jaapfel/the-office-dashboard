import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Smile, User, FileText } from 'lucide-react';
import { analyzeEpisode } from './theOfficeApi';

// Episodes per season as the scripts number them, where an hour-long episode is one
const EPISODE_COUNTS = [6, 22, 23, 14, 26, 24, 24, 24, 23];

export default function AnalysisPanel({ initialSeason = 1, initialEpisode = 1 }) {
  const [season, setSeason] = useState(initialSeason);
  const [episodeNumber, setEpisodeNumber] = useState(initialEpisode);
  // The result along with the episode it is for, which the selectors may have moved off since
  const [analysis, setAnalysis] = useState(null);
  const latestRequest = useRef(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSeason(initialSeason);
    setEpisodeNumber(initialEpisode);
    handleAnalyze(initialSeason, initialEpisode);
  }, [initialSeason, initialEpisode]);

  const handleAnalyze = async (forSeason, forEpisode) => {
    const request = ++latestRequest.current;
    setLoading(true);
    setAnalysis(null);
    const result = await analyzeEpisode(Number(forSeason), Number(forEpisode));
    // A newer analysis has started since, so this answer is out of date
    if (request !== latestRequest.current) return;
    setAnalysis({ ...result, season: Number(forSeason), episode: Number(forEpisode) });
    setLoading(false);
  };

  const episodeCount = EPISODE_COUNTS[season - 1];

  const handleSeasonChange = (value) => {
    setSeason(value);
    if (episodeNumber > EPISODE_COUNTS[value - 1]) setEpisodeNumber(EPISODE_COUNTS[value - 1]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Controls */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-4 sm:p-6 space-y-6 lg:col-span-1">
        <h2 className="text-lg font-semibold text-slate-900">Episode Analysis Selector</h2>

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
              value={episodeNumber}
              onChange={(e) => setEpisodeNumber(Number(e.target.value))}
              className="w-full h-12 bg-white border border-slate-700 rounded-lg px-3 text-base sm:text-sm text-slate-900 cursor-pointer focus:outline-none focus:border-[#17459D]"
            >
              {Array.from({ length: episodeCount }, (_, i) => (
                <option key={i + 1} value={i + 1}>Episode {i + 1}</option>
              ))}
            </select>
          </label>
        </div>

        <button
          onClick={() => handleAnalyze(season, episodeNumber)}
          disabled={loading}
          className="w-full bg-[#17459D] hover:bg-[#17459D] text-white font-medium py-2.5 rounded-lg transition flex items-center justify-center space-x-2"
        >
          <Sparkles className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Evaluating Scripts...' : 'Run Analysis'}</span>
        </button>
      </div>

      {/* Output Panel */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-4 sm:p-6 lg:col-span-2 flex flex-col justify-center min-w-0">
        {analysis?.error ? (
          <div role="alert" className="text-center space-y-1">
            <p className="text-slate-900 font-semibold">Season {analysis.season}, Episode {analysis.episode}</p>
            <p className="text-sm text-red-700">{analysis.error}</p>
          </div>
        ) : analysis ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <span className="text-xs text-[#17459D] font-semibold uppercase tracking-wider">Analysis</span>
                <p className="text-xl font-bold text-slate-900">Season {analysis.season}, Episode {analysis.episode}</p>
                {analysis.lines_analyzed && (
                  <p className="text-xs text-slate-500">Based on all {analysis.lines_analyzed} script lines</p>
                )}
              </div>
            </div>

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
                  <p className="text-xs text-slate-600">Episode Sentiment</p>
                  <p className="text-base font-semibold text-slate-900 mt-0.5">{analysis.sentiment}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/60 p-5 rounded-xl border border-slate-700/60 space-y-2">
              <div className="flex items-center space-x-2 text-[#17459D] font-medium text-sm">
                <FileText className="h-4 w-4" />
                <span>General Episode Summary</span>
              </div>
              <p className="text-slate-700 text-sm leading-relaxed">{analysis.summary}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-center text-sm">
            {loading ? 'Reading the whole script...' : 'Select a season and episode, then run the sentiment analysis.'}
          </p>
        )}
      </div>
    </div>
  );
}