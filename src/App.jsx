import React, { useState } from 'react';
import { BarChart3, Search, Sparkles, MessagesSquare, Building2 } from 'lucide-react';
import OverviewPanel from './OverviewPanel';
import AnalysisPanel from './AnalysisPanel';
import QuoteSearchPanel from './QuoteSearchPanel';
import ChatPanel from './ChatPanel';

const TABS = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: BarChart3 },
  { id: 'analysis', label: 'Episode Analysis', shortLabel: 'Analysis', icon: Sparkles },
  { id: 'search', label: 'Quote Search', shortLabel: 'Quotes', icon: Search },
  { id: 'chat', label: 'AI Assistant', shortLabel: 'Assistant', icon: MessagesSquare },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEpisode, setSelectedEpisode] = useState({ season: 1, episode: 1 });
  const [searchCharacter, setSearchCharacter] = useState(null);

  const handleSelectEpisode = (season, episode) => {
    setSelectedEpisode({ season: Number(season), episode: Number(episode) });
    setActiveTab('analysis');
  };

  // Opens Quote Search on one character's quotes, or empty when name is null
  const handleSelectCharacter = (name) => {
    setSearchCharacter(name);
    setActiveTab('search');
  };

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

        {/* Navigation Tabs: four equal columns on a phone, a row on wider screens */}
        <nav className="w-full md:w-auto grid grid-cols-4 sm:flex sm:justify-center gap-1 sm:gap-2 bg-[#134074] p-1.5 rounded-xl shadow-inner border border-sky-900">
          {TABS.map(({ id, label, shortLabel, icon: Icon }) => (
            <button
              key={id}
              onClick={() => (id === 'search' ? handleSelectCharacter(null) : setActiveTab(id))}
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
      <main className="flex-1 p-3 sm:p-8 max-w-7xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-8 shadow-sm">
          {activeTab === 'overview' && <OverviewPanel onSelectEpisode={handleSelectEpisode} onSelectCharacter={handleSelectCharacter} />}
          {activeTab === 'analysis' && <AnalysisPanel initialSeason={selectedEpisode.season} initialEpisode={selectedEpisode.episode} />}
          {activeTab === 'search' && <QuoteSearchPanel onSelectEpisode={handleSelectEpisode} initialCharacter={searchCharacter} />}
          {activeTab === 'chat' && <ChatPanel />}
        </div>
      </main>
    </div>
  );
}