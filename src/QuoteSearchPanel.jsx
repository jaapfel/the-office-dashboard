import React, { useState, useEffect, useRef } from 'react';
import { Search, Compass } from 'lucide-react';
import { fetchCharacters, searchQuotes } from './theOfficeApi';

const PAGE_SIZE = 5;
const MAX_LIMIT = 100;

const parseEpisodeString = (epStr) => {
  if (!epStr) return { season: 1, episode: 1 };
  const clean = epStr.replace('S', '');
  const parts = clean.split('E');
  return {
    season: parseInt(parts[0]) || 1,
    episode: parseInt(parts[1]) || 1
  };
};

function QuoteCard({ quote, onSelectEpisode }) {
  const { season, episode } = parseEpisodeString(quote.episode);
  return (
    <div
      onClick={() => onSelectEpisode(season, episode, quote)}
      className="bg-white border border-slate-700/50 hover:border-[#17459D]/60 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 cursor-pointer transition group"
    >
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-[#17459D]">{quote.character}</span>
          <span className="text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded">Episode {quote.episode}</span>
          <span className="text-xs bg-[#134074] text-sky-100 px-2 py-0.5 rounded font-medium">
            {quote.viewers_millions}M Viewers
          </span>
        </div>
        <p className="text-slate-600 italic break-words">"{quote.line}"</p>
      </div>
      {/* Lines found by name alone have no score */}
      {quote.score != null && (
        <div className="flex items-center space-x-1 text-emerald-400 font-semibold text-sm shrink-0">
          <Compass className="h-4 w-4" />
          <span>Similarity {quote.score}</span>
        </div>
      )}
    </div>
  );
}

export default function QuoteSearchPanel({ onSelectEpisode, characterRequest = null, onSpeakerChange }) {
  const [query, setQuery] = useState('');
  const [speaker, setSpeaker] = useState(characterRequest?.name ?? '');
  const [characters, setCharacters] = useState([]);
  // The response along with the text and character it is for
  const [search, setSearch] = useState(null);
  const [searching, setSearching] = useState(false);
  const latestRequest = useRef(0);

  const runSearch = async (text, who, limit = PAGE_SIZE) => {
    const request = ++latestRequest.current;
    // With no text and no character there is nothing to look for
    if (!text && !who) {
      setSearch(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    const response = await searchQuotes(text, who, limit);
    // A newer search has started since, so this answer is out of date
    if (request !== latestRequest.current) return;
    setSearch({ ...response, text, speaker: who, limit });
    setSearching(false);
  };

  useEffect(() => {
    onSpeakerChange(speaker);
  }, [speaker]);

  useEffect(() => {
    fetchCharacters().then(setCharacters);
  }, []);

  useEffect(() => {
    if (!characterRequest) return;
    setQuery('');
    setSpeaker(characterRequest.name);
    runSearch('', characterRequest.name);
  }, [characterRequest]);

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(query.trim(), speaker);
  };

  const handleSpeakerChange = (who) => {
    setSpeaker(who);
    runSearch(query.trim(), who);
  };

  const names = characters.map((c) => c.name);
  // Keep the chosen character selectable while the list is loading
  if (speaker && !names.includes(speaker)) names.unshift(speaker);

  const results = search?.results || [];
  const hasMore = search && search.limit < MAX_LIMIT && search.total > search.limit;

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row md:items-end gap-3">
        <label className="block md:w-52">
          <span className="block text-sm font-medium text-slate-800 mb-1">Said by</span>
          <select
            value={speaker}
            onChange={(e) => handleSpeakerChange(e.target.value)}
            className="w-full h-12 bg-white border border-slate-700 rounded-xl px-3 text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#17459D]"
          >
            <option value="">All characters</option>
            {names.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="block flex-1 min-w-0">
          <span className="block text-sm font-medium text-slate-800 mb-1">Search for</span>
          <span className="relative block">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-600" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. party planning"
              className="w-full h-12 bg-white border border-slate-700 rounded-xl pl-12 pr-3 text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#17459D]"
            />
          </span>
        </label>
        <button
          type="submit"
          disabled={searching}
          className="h-12 bg-[#17459D] hover:bg-[#134074] text-white font-medium px-6 rounded-xl text-sm transition"
        >
          {searching ? 'Searching...' : 'AI Search'}
        </button>
      </form>

      <div className="space-y-4">
        <p className="text-xs text-slate-600 italic">Click any result to jump to its Episode Sentiment Analysis.</p>
        {results.some((quote) => quote.score != null) && (
          <p className="text-xs text-slate-500">Similarity shows how close a line's meaning is to your search. Higher is closer. It is not a percentage or a probability.</p>
        )}

        {search?.error && <p role="alert" className="text-sm text-red-700">{search.error}</p>}

        {search && !search.error && (
          <h3 className="text-base font-bold text-slate-800">
            {search.speaker ? `Said by ${search.speaker}` : 'All characters'}
            {search.text && ` matching "${search.text}"`}
          </h3>
        )}

        {results.map((quote, i) => (
          <QuoteCard key={i} quote={quote} onSelectEpisode={onSelectEpisode} />
        ))}

        {search && !search.error && results.length === 0 && (
          <p className="text-sm text-slate-500">No quotes found.</p>
        )}

        {hasMore && (
          <div className="text-center">
            <button
              type="button"
              disabled={searching}
              onClick={() => runSearch(search.text, search.speaker, Math.min(search.limit + PAGE_SIZE, MAX_LIMIT))}
              className="border border-[#17459D] text-[#17459D] hover:bg-sky-50 font-medium px-4 py-2 rounded-lg text-sm transition"
            >
              {searching ? 'Loading...' : 'Show more quotes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
