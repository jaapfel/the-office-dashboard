import React, { useState, useEffect, useRef } from 'react';
import { Search, Compass, MessageSquareQuote, AtSign } from 'lucide-react';
import { searchQuotes } from './theOfficeApi';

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
      onClick={() => onSelectEpisode(season, episode)}
      className="bg-white border border-slate-700/50 hover:border-[#17459D]/60 rounded-xl p-5 flex items-center justify-between gap-4 cursor-pointer transition group"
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
      {/* Lines found by name alone have no match score */}
      {quote.score != null && (
        <div className="flex items-center space-x-1 text-emerald-400 font-semibold text-sm shrink-0">
          <Compass className="h-4 w-4" />
          <span>{quote.score}% Match</span>
        </div>
      )}
    </div>
  );
}

function QuoteColumn({ icon: Icon, title, quotes, emptyText, onSelectEpisode }) {
  return (
    <section className="space-y-4 min-w-0">
      <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
        <Icon className="h-5 w-5 text-[#0b2545]" />
        <span>{title}</span>
      </h3>
      {quotes.length === 0 && <p className="text-sm text-slate-500">{emptyText}</p>}
      {quotes.map((quote, i) => (
        <QuoteCard key={i} quote={quote} onSelectEpisode={onSelectEpisode} />
      ))}
    </section>
  );
}

export default function QuoteSearchPanel({ onSelectEpisode, initialCharacter = null }) {
  const [query, setQuery] = useState(initialCharacter ?? '');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [data, setData] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [showEveryone, setShowEveryone] = useState(false);
  const [searching, setSearching] = useState(false);
  const latestRequest = useRef(0);

  const runSearch = async (text, newLimit = PAGE_SIZE) => {
    const request = ++latestRequest.current;
    setSearching(true);
    const response = await searchQuotes(text, newLimit);
    // A newer search has started since, so this answer is out of date
    if (request !== latestRequest.current) return;
    setData(response);
    setSearchedQuery(text);
    setLimit(newLimit);
    setSearching(false);
  };

  useEffect(() => {
    if (!initialCharacter) return;
    setQuery(initialCharacter);
    setShowEveryone(false);
    runSearch(initialCharacter);
  }, [initialCharacter]);

  const handleSearch = (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    setShowEveryone(false);
    runSearch(text);
  };

  const results = data?.results || [];
  const character = data?.character;
  const showCharacter = character && !showEveryone;
  const topicText = character?.topic ? ` on "${character.topic}"` : '';
  const hasMore = character && limit < MAX_LIMIT
    && Math.max(character.said_by.total, character.mentions.total) > limit;

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-600" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a character, a scene or both (e.g., 'Dwight', 'party planning' or 'Dwight beets')..."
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-600 italic">Click any result row to instantly jump to its Episode Sentiment Analysis.</p>
          {character && (
            <button
              type="button"
              onClick={() => setShowEveryone(!showEveryone)}
              className="text-sm font-semibold text-[#17459D] hover:underline"
            >
              {showEveryone ? `Show quotes by and about ${character.name}` : 'Show best matches from everyone'}
            </button>
          )}
        </div>

        {showCharacter ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <QuoteColumn
                icon={MessageSquareQuote}
                title={`Said by ${character.name}${topicText}`}
                quotes={character.said_by.results}
                emptyText={`No quotes by ${character.name}.`}
                onSelectEpisode={onSelectEpisode}
              />
              <QuoteColumn
                icon={AtSign}
                title={`Others mentioning ${character.name}${topicText}`}
                quotes={character.mentions.results}
                emptyText={`Nobody else mentions ${character.name}.`}
                onSelectEpisode={onSelectEpisode}
              />
            </div>
            {hasMore && (
              <div className="text-center">
                <button
                  type="button"
                  disabled={searching}
                  onClick={() => runSearch(searchedQuery, Math.min(limit + PAGE_SIZE, MAX_LIMIT))}
                  className="border border-[#17459D] text-[#17459D] hover:bg-sky-50 font-medium px-4 py-1.5 rounded-lg text-sm transition"
                >
                  {searching ? 'Loading...' : 'Show more quotes'}
                </button>
              </div>
            )}
          </>
        ) : (
          results.map((quote, i) => (
            <QuoteCard key={i} quote={quote} onSelectEpisode={onSelectEpisode} />
          ))
        )}

        {data && !showCharacter && results.length === 0 && (
          <p className="text-sm text-slate-500">No quotes found.</p>
        )}
      </div>
    </div>
  );
}
