import React from 'react';
import { Users, ArrowRight } from 'lucide-react';

export default function CharacterLineCountCard({ onSelectCharacter }) {
  // Enriched dataset dialogue statistics
  const characterStats = [
    { name: "Michael Scott", lines: 10582, percentage: 27, seasonSpotlight: 2 },
    { name: "Dwight Schrute", lines: 8450, percentage: 22, seasonSpotlight: 3 },
    { name: "Jim Halpert", lines: 6920, percentage: 18, seasonSpotlight: 2 },
    { name: "Pam Beesly", lines: 5100, percentage: 13, seasonSpotlight: 3 },
    { name: "Ryan Howard", lines: 2430, percentage: 6, seasonSpotlight: 4 },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-[#0b2545]/10 p-3 rounded-xl text-[#0b2545]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Character Dialogue Dominance</h3>
            <p className="text-xs text-slate-500">Total script line share across all 9 seasons</p>
          </div>
        </div>
        <span className="text-xs font-semibold bg-sky-50 text-[#0b2545] px-3 py-1 rounded-full border border-sky-200">
          Enriched Dataset
        </span>
      </div>

      <div className="space-y-4">
        {characterStats.map((char, index) => (
          <div key={index} className="space-y-1.5">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-800">{char.name}</span>
              <span className="text-xs font-medium text-slate-500">
                {char.lines.toLocaleString()} lines ({char.percentage}%)
              </span>
            </div>
            {/* Progress Bar with Dunder Mifflin Blue */}
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-[#0b2545] h-full rounded-full transition-all duration-500"
                style={{ width: `${char.percentage * 2.5}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Use the Quote Search tab to filter lines by specific speaker.</span>
      </div>
    </div>
  );
}