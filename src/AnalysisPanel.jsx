import React, { useState, useEffect } from 'react';
import { Sparkles, Smile, User, FileText } from 'lucide-react';
import { analyzeEpisode } from './theOfficeApi';

export default function AnalysisPanel({ initialSeason = 1, initialEpisode = 1 }) {
  const [season, setSeason] = useState(initialSeason);
  const [episodeNumber, setEpisodeNumber] = useState(initialEpisode);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSeason(initialSeason);
    setEpisodeNumber(initialEpisode);
    handleAnalyze(initialSeason, initialEpisode);
  }, [initialSeason, initialEpisode]);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeEpisode(Number(season), Number(episodeNumber));
    if (result) {
      setAnalysis(result);
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Controls */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-6 space-y-6 lg:col-span-1">
        <h2 className="text-lg font-semibold text-slate-900">Episode Analysis Selector</h2>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Season: {season}</label>
          <input
            type="range"
            min="1"
            max="9"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="w-full accent-[#17459D] bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Episode: {episodeNumber}</label>
          <input
            type="range"
            min="1"
            max="26"
            value={episodeNumber}
            onChange={(e) => setEpisodeNumber(e.target.value)}
            className="w-full accent-[#17459D] bg-slate-700 rounded-lg cursor-pointer"
          />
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
      <div className="bg-white border border-slate-700/50 rounded-xl p-6 lg:col-span-2 flex flex-col justify-center">
        {analysis ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <span className="text-xs text-[#17459D] font-semibold uppercase tracking-wider">Analysis</span>
                <p className="text-xl font-bold text-slate-900">Season {season}, Episode {episodeNumber}</p>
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
          <p className="text-slate-500 text-center text-sm">Select a season and episode, then run the sentiment analysis.</p>
        )}
      </div>
    </div>
  );
}