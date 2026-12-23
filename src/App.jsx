import React, { useState } from 'react';
import { BarChart3, Search, Sparkles, MessagesSquare, Building2 } from 'lucide-react';
import OverviewPanel from './OverviewPanel';
import AnalysisPanel from './AnalysisPanel';
import QuoteSearchPanel from './QuoteSearchPanel';
import ChatPanel from './ChatPanel';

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
      <header className="bg-[#0b2545] border-b-4 border-[#134074] px-8 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-4">
          {/* Logo Badge */}
          <div className="bg-white p-2.5 rounded-lg shadow-inner border border-slate-300 flex items-center space-x-2">
            <Building2 className="h-6 w-6 text-[#0b2545]" />
            <span className="font-black tracking-wider text-[#0b2545] text-lg uppercase">Dunder Mifflin</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-2 bg-[#134074] p-1.5 rounded-xl shadow-inner border border-sky-900">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center space-x-2 ${activeTab === 'overview' ? 'bg-white text-[#0b2545] shadow' : 'text-sky-100 hover:text-slate-900 hover:bg-[#1f568f]'}`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center space-x-2 ${activeTab === 'analysis' ? 'bg-white text-[#0b2545] shadow' : 'text-sky-100 hover:text-slate-900 hover:bg-[#1f568f]'}`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Episode Analysis</span>
          </button>
          <button
            onClick={() => handleSelectCharacter(null)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center space-x-2 ${activeTab === 'search' ? 'bg-white text-[#0b2545] shadow' : 'text-sky-100 hover:text-slate-900 hover:bg-[#1f568f]'}`}
          >
            <Search className="h-4 w-4" />
            <span>Quote Search</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center space-x-2 ${activeTab === 'chat' ? 'bg-white text-[#0b2545] shadow' : 'text-sky-100 hover:text-slate-900 hover:bg-[#1f568f]'}`}
          >
            <MessagesSquare className="h-4 w-4" />
            <span>AI Assistant</span>
          </button>
        </nav>
      </header>

      {/* Main Content Body with Paper Texture Feel */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          {activeTab === 'overview' && <OverviewPanel onSelectEpisode={handleSelectEpisode} onSelectCharacter={handleSelectCharacter} />}
          {activeTab === 'analysis' && <AnalysisPanel initialSeason={selectedEpisode.season} initialEpisode={selectedEpisode.episode} />}
          {activeTab === 'search' && <QuoteSearchPanel onSelectEpisode={handleSelectEpisode} initialCharacter={searchCharacter} />}
          {activeTab === 'chat' && <ChatPanel />}
        </div>
      </main>
    </div>
  );
}