import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Users, Tv, Award, ArrowRight } from 'lucide-react';
import { fetchOverviewData } from './theOfficeApi';
import CharacterLineCountCard from './CharacterLineCountCard';
import TriviaCard from './TriviaCard'
import { fullCharacterName } from './characterNames';

export default function OverviewPanel({ visible, onSelectSeason, onSelectEpisode, onSelectCharacter }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const topCharacter = data?.top_characters?.[0];

  const highlights = [
    {
      title: "Highest Broadcast Viewership",
      metric: "22.9 Million",
      subtitle: "Stress Relief (Season 5, Episode 13)",
      season: 5,
      episode: 13,
      icon: TrendingUp,
      color: "bg-sky-50 text-[#17459D] border-sky-200"
    },
    {
      title: "Most Talkative Character",
      metric: topCharacter ? fullCharacterName(topCharacter.name) : "Michael Scott",
      subtitle: topCharacter
        ? `${topCharacter.lines.toLocaleString()} Total Dialogue Lines`
        : "Most lines across all 9 seasons",
      // Speaker name as the scripts label it, which is what quote search expects.
      character: topCharacter?.name ?? "Michael",
      icon: Users,
      color: "bg-slate-100 text-slate-500 border-slate-400"
    },
    {
      title: "Season 2 Finale",
      metric: "Casino Night",
      subtitle: "Season 2, Episode 22",
      season: 2,
      episode: 22,
      icon: Award,
      color: "bg-[#17459D] text-white border-[#17459D]"
    }
  ];

  // Tries again on the next visit if the data did not load
  useEffect(() => {
    if (!visible || data) return;
    fetchOverviewData().then((res) => {
      if (res) setData(res);
      setLoading(false);
    });
  }, [visible]);

  return (
    <div className="space-y-8">
      <div className="bg-white text-[#0b2545] pb-8 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h2 className="text-2xl font-black tracking-tight mt-2">The Office Analytics Dashboard</h2>
          <p className="text-sm text-slate-700 mt-1 max-w-3xl">
            Explore 9 seasons of script sentiment, character interactions, vector-indexed quotes, and broadcast viewership ratings.
          </p>
        </div>
        <div className="bg-white/10 border border-white/20 md:p-4 rounded-xl md:text-right">
          <p className="text-xs text-sky-800">Total Script Dataset</p>
          <p className="text-xl font-bold text-[#17459D]">186 Episodes Analyzed</p>
        </div>
      </div>

      <div>
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center space-x-2">
          <Tv className="h-5 w-5 text-[#0b2545]" />
          <span>Key Milestones & Episode Spotlight</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                onClick={() => item.character
                  ? onSelectCharacter(item.character)
                  : onSelectEpisode(item.season, item.episode)}
                className="bg-white border border-slate-200 hover:border-[#0b2545] rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md cursor-pointer transition flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-xl border ${item.color}`}>
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">
                      {item.character ? 'All Seasons' : `S${item.season} E${item.episode}`}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.title}</p>
                    <p className="text-2xl font-black text-slate-900 mt-1">{item.metric}</p>
                    <p className="text-xs text-slate-600 mt-1 font-medium">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#0b2545] group-hover:text-sky-700 transition">
                  <span>{item.character ? `View Quotes by ${item.metric}` : 'View AI Sentiment Analysis'}</span>
                  <div className="bg-sky-50 group-hover:bg-[#0b2545] group-hover:text-white p-2 rounded-lg transition">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Historical Chart */}
      <div className="bg-white border border-slate-700/50 rounded-xl p-3 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">U.S. Viewership Trajectory Across Seasons</h2>
        <p className="text-sm text-slate-600 mb-4">Select a season on the chart to analyze it.</p>
        <div className="h-64 sm:h-80 w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center text-slate-600">Loading chart data from FastAPI...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data?.chart_data || []}
                style={{ cursor: 'pointer' }}
                onClick={(point) => point?.activeLabel && onSelectSeason(Number(point.activeLabel.slice(1)))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="season" stroke="#94a3b8" />
                  <YAxis stroke="#17459D" label={{ value: 'Viewers (M)', angle: -90, position: 'insideLeft', fill: '#17459D' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#334155', color: '#000' }} />
                  <Line type="monotone" dataKey="viewership" stroke="#17459D" strokeWidth={3} name="Avg Viewership (M)" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <CharacterLineCountCard characters={data?.top_characters} loading={loading} />
        <TriviaCard onSelectEpisode={onSelectEpisode} />
      </div>

      {/* Series Overview Summary Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-slate-900 text-base mb-2">About the Dataset</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every script line from the US version of <em>The Office</em>, with U.S. viewer figures for each episode from Wikipedia. Quote Search compares meaning rather than exact words, so you can describe what you are looking for.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-slate-900 text-base mb-2">Powered by Gemini AI</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            The Analysis page and AI Assistant use the official Gemini SDK to synthesize script dynamics, score emotional tone, and evaluate audience engagement trends in real time.
          </p>
        </div>
      </div>
    </div>
  );
}