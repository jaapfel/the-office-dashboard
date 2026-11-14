import React, { useState } from 'react';
import { Search, Compass } from 'lucide-react';
import { searchQuotes } from './theOfficeApi';

export default function QuoteSearchPanel({ onSelectEpisode }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    setSearching(true);

    const data = await searchQuotes(query);
    setResults(data?.results || []);
    setSearching(false);
  };

  const parseEpisodeString = (epStr) => {
    if (!epStr) return { season: 1, episode: 1 };
    const clean = epStr.replace('S', '');
    const parts = clean.split('E');
    return {
      season: parseInt(parts[0]) || 1,
      episode: parseInt(parts[1]) || 1
    };
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-600" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search scene concepts (e.g., 'fire safety panic' or 'party planning')..."
          className="w-full bg-white border border-slate-700 rounded-xl pl-12 pr-32 py-3 text-slate-900 focus:outline-none focus:border-[#17459D]"
        />
        <button
          type="submit"
          disabled={searching}
          className="absolute right-2 top-2 bg-[#17459D] hover:bg-[#17459D] text-white font-medium px-4 py-1.5 rounded-lg text-sm transition"
        >
          {searching ? 'Searching...' : 'AI Search'}
        </button>
      </form>

      <div className="space-y-4">
        <p className="text-xs text-slate-600 italic">Click any result row to instantly jump to its Episode Sentiment Analysis.</p>
        {results.map((res, i) => {
          const { season, episode } = parseEpisodeString(res.episode);
          return (
            <div
              key={i}
              onClick={() => onSelectEpisode(season, episode)}
              className="bg-white border border-slate-700/50 hover:border-[#17459D]/60 rounded-xl p-5 flex items-center justify-between cursor-pointer transition group"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-[#17459D]">{res.character}</span>
                  <span className="text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded">Episode {res.episode}</span>
                  <span className="text-xs bg-[#134074] text-sky-100 px-2 py-0.5 rounded font-medium">
                    {res.viewers_millions}M Viewers
                  </span>
                </div>
                <p className="text-slate-600 italic">"{res.line}"</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="flex items-center space-x-1 text-emerald-400 font-semibold text-sm justify-end">
                    <Compass className="h-4 w-4" />
                    <span>{res.score}% Match</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}