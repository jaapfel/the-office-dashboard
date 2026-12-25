import React, { useState, useEffect } from 'react';
import { Shuffle, ArrowRight, Sparkles, Eye, EyeOff } from 'lucide-react';
import { fetchRandomQuote } from './theOfficeApi'

export default function TriviaCard({ onSelectEpisode }) {
  const [trivia, setTrivia] = useState({
    quote: "Loading random Scranton wisdom...",
    speaker: "Dunder Mifflin AI",
    season: 5,
    episode: 13
  });
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    getTrivia();
  }, []);

  const getTrivia = async () => {
    setLoading(true);
    setRevealed(false);
    try{
      const data = await fetchRandomQuote();
      if (data) {
        setTrivia(data);
      }
    } catch(err) {
      console.error("Failed to fetch random quote:", err);
    }
    setLoading(false);
  }

  return (
    <div className="bg-gradient-to-br from-white to-sky-50/50 border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-[#0b2545] text-white p-2.5 rounded-xl">
              <Sparkles className="h-5 w-5 text-sky-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Database Quote Roulette</h3>
              <p className="text-xs text-slate-500">Guess who said it, then reveal to explore</p>
            </div>
          </div>
          <button
            onClick={getTrivia}
            disabled={loading}
            className="shrink-0 flex items-center space-x-1.5 bg-white hover:bg-slate-100 text-[#0b2545] border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <Shuffle className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Shuffle</span>
          </button>
        </div>

        <div className="bg-white border border-sky-100 rounded-xl p-4 sm:p-6 shadow-inner my-4 space-y-6 min-h-[140px] flex flex-col justify-center text-center">
          <p className="text-base italic font-semibold text-slate-800">
            "{trivia.quote}"
          </p>

          {revealed ? (
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs border-t border-slate-100 pt-3 animate-fadeIn">
              <span className="bg-sky-100 text-[#0b2545] px-3 py-1 rounded-md font-semibold">
                Season {trivia.season}, Episode {trivia.episode}
              </span>
              <span className="font-bold text-[#0b2545] text-sm">— {trivia.speaker}</span>
            </div>
          ) : (
            <button
              onClick={() => setRevealed(true)}
              className="mx-auto flex items-center space-x-2 text-xs font-semibold text-[#0b2545] bg-sky-50 hover:bg-sky-100 border border-sky-200 px-4 py-2 rounded-xl transition shadow-sm"
            >
              <Eye className="h-4 w-4" />
              <span>Reveal Speaker & Episode</span>
            </button>
          )}
        </div>
      </div>

      <button
        onClick={() => onSelectEpisode(trivia.season, trivia.episode)}
        className="w-full bg-[#0b2545] hover:bg-[#134074] text-white py-3 px-4 rounded-xl font-semibold text-sm transition flex items-center justify-center space-x-2 shadow"
      >
        <span>Explore This Episode's Analysis</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}