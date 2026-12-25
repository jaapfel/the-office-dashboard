import React from 'react';
import { Users } from 'lucide-react';
import { fullCharacterName } from './characterNames';

export default function CharacterLineCountCard({ characters = [], loading = false }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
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
        {characters.length === 0 && (
          <p className="text-sm text-slate-500">
            {loading ? 'Loading line counts...' : 'Line counts are unavailable right now.'}
          </p>
        )}
        {characters.map((char) => (
          <div key={char.name} className="space-y-1.5">
            <div className="flex justify-between items-center gap-2 text-sm">
              <span className="font-semibold text-slate-800">{fullCharacterName(char.name)}</span>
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