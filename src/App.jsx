import React, { useState, useEffect, useRef } from 'react';
import { BarChart3, Search, Sparkles, Building2 } from 'lucide-react';
import OverviewPanel from './OverviewPanel';
import AnalysisPanel from './AnalysisPanel';
import QuoteSearchPanel from './QuoteSearchPanel';
import ChatWidget from './ChatWidget';

const TABS = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: BarChart3 },
  { id: 'analysis', label: 'Analysis', shortLabel: 'Analysis', icon: Sparkles },
  { id: 'search', label: 'Quote Search', shortLabel: 'Quotes', icon: Search },
];

// The page lives in the address, so the browser's Back and Forward buttons work
function readRoute() {
  const [, tab, season, episode] = window.location.hash.split('/');
  if (!TABS.some(({ id }) => id === tab)) return { tab: 'overview' };
  // /analysis/5 is a whole season, /analysis/5/13 one episode
  return { tab, season: Number(season) || null, episode: Number(episode) || null };
}

const goTo = (hash) => { window.location.hash = hash; };

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const activeTab = route.tab;
  // Pages stay mounted once visited, so searches are still there on return
  const [visited, setVisited] = useState(() => new Set([activeTab]));
  const [selectedEpisode, setSelectedEpisode] = useState(
    // Until one is picked: season 8, the biggest drop in viewers
    () => (route.season ? { season: route.season, episode: route.episode } : { season: 8, episode: null })
  );
  const [characterRequest, setCharacterRequest] = useState(null);
  // The quote that was clicked to open an episode
  const [sourceQuote, setSourceQuote] = useState(null);
  // Lifted from the search page so the assistant knows what is on screen
  const [searchSpeaker, setSearchSpeaker] = useState('');
  const scrollPositions = useRef({});
  const currentTab = useRef(activeTab);

  useEffect(() => {
    const handleHashChange = () => {
      const next = readRoute();
      scrollPositions.current[currentTab.current] = window.scrollY;
      currentTab.current = next.tab;
      setRoute(next);
      setVisited((tabs) => new Set(tabs).add(next.tab));
      if (next.season) {
        setSelectedEpisode({ season: next.season, episode: next.episode });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo(0, scrollPositions.current[activeTab] ?? 0);
  }, [activeTab]);

  const analysisPath = (season, episode) => `/analysis/${season}${episode ? `/${episode}` : ''}`;

  const openTab = (tab) => goTo(
    tab === 'analysis' ? analysisPath(selectedEpisode.season, selectedEpisode.episode) : `/${tab}`
  );

  const handleSelectEpisode = (season, episode, quote = null) => {
    setSourceQuote(quote);
    // A newly opened episode starts at the top
    scrollPositions.current.analysis = 0;
    goTo(analysisPath(season, episode));
  };

  const handleSelectSeason = (season) => handleSelectEpisode(season, null);

  // Opens Quote Search on one character's quotes
  const handleSelectCharacter = (name) => {
    setCharacterRequest({ name });
    scrollPositions.current.search = 0;
    goTo('/search');
  };

  const screen = {
    overview: { page: 'overview' },
    analysis: { page: 'analysis', ...selectedEpisode },
    search: { page: 'search', speaker: searchSpeaker },
  }[activeTab];

  const page = (tab, content) => visited.has(tab) && (
    <div hidden={activeTab !== tab}>{content}</div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans">
      {/* Dunder Mifflin Sitcom Header */}
      <header className="bg-[#0b2545] border-b-4 border-[#134074] px-3 sm:px-8 py-3 sm:py-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-md">
        <div className="flex items-center space-x-4">
          {/* Logo Badge */}
          <div className="bg-white p-2 sm:p-2.5 rounded-lg shadow-inner border border-slate-300 flex items-center space-x-2">
            <Building2 className="h-6 w-6 text-[#0b2545]" />
            <span className="font-black tracking-wider text-[#0b2545] text-lg uppercase">Dunder Mifflin</span>
          </div>
        </div>

        {/* Navigation Tabs: three equal columns on a phone, a row on wider screens */}
        <nav className="w-full md:w-auto grid grid-cols-3 sm:flex sm:justify-center gap-1 sm:gap-2 bg-[#134074] p-1.5 rounded-xl shadow-inner border border-sky-900">
          {TABS.map(({ id, label, shortLabel, icon: Icon }) => (
            <button
              key={id}
              onClick={() => openTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`px-1 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${activeTab === id ? 'bg-white text-[#0b2545] shadow' : 'text-sky-100 hover:text-slate-900 hover:bg-[#1f568f]'}`}
            >
              <Icon className="h-4 w-4" />
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Body with Paper Texture Feel */}
      <main className="flex-1 p-3 pb-24 sm:p-8 sm:pb-24 max-w-7xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-8 shadow-sm">
          {page('overview', <OverviewPanel visible={activeTab === 'overview'} onSelectSeason={handleSelectSeason} onSelectEpisode={handleSelectEpisode} onSelectCharacter={handleSelectCharacter} />)}
          {page('analysis', (
            <AnalysisPanel
              season={selectedEpisode.season}
              episode={selectedEpisode.episode}
              sourceQuote={sourceQuote}
              onChooseEpisode={handleSelectEpisode}
            />
          ))}
          {page('search', <QuoteSearchPanel onSelectEpisode={handleSelectEpisode} characterRequest={characterRequest} onSpeakerChange={setSearchSpeaker} />)}
        </div>
      </main>

      <ChatWidget screen={screen} />
    </div>
  );
}