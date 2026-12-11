import React, { useState } from 'react';
import { Code, ArrowUpRight, ChevronDown } from 'lucide-react';
import { MICRO_CHALLENGES, MicroChallenge } from '../data/scienceData';
import { LabId } from './ResearchLabsSection';

interface MicroChallengesSectionProps {
  onOpenLab: (lab: LabId) => void;
}

export const MicroChallengesSection: React.FC<MicroChallengesSectionProps> = ({ onOpenLab }) => {
  const [filter, setFilter] = useState<'all' | MicroChallenge['itCategory']>('all');
  const [openCodeIds, setOpenCodeIds] = useState<Record<string, boolean>>({});

  const categories: Array<{ id: 'all' | MicroChallenge['itCategory']; label: string }> = [
    { id: 'all', label: 'Все (6)' },
    { id: 'python', label: 'Python & Алгоритмы' },
    { id: 'ml', label: 'ML / TensorFlow' },
    { id: 'symbolic', label: 'Символьная алгебра' },
    { id: 'crypto', label: 'Криптография' },
    { id: 'numeric', label: 'Численные методы' },
  ];

  const visible =
    filter === 'all'
      ? MICRO_CHALLENGES
      : MICRO_CHALLENGES.filter((c) => c.itCategory === filter);

  const toggleCode = (id: string) => {
    setOpenCodeIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="challenges" className="section-block p-4 sm:p-8 space-y-5">
      <div className="space-y-1 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
          <span>БЛОК 04</span>
          <span>•</span>
          <span>МИКРО-ЗАДАЧИ НА СТЫКЕ IT И МАТЕМАТИКИ</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
          Что именно программист делает в научном проекте?
        </h2>
        <p className="text-xs sm:text-sm text-sub max-w-3xl">
          Шесть практических вычислительных задач по мотивам интервью с К. М. Туленбаевым (<em>«очень нужны специалисты на Python, нейронные сети, TensorFlow»</em>).
        </p>
      </div>

      {/* Mobile Scrollable Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
              filter === cat.id
                ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 font-semibold'
                : 'surface-nested text-sub hover:text-main'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Clean Minimalist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((ch) => {
          const isCodeOpen = Boolean(openCodeIds[ch.id]);
          return (
            <div
              key={ch.id}
              className="surface-nested rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md surface-solid font-medium text-sky-600 dark:text-sky-400">
                    {ch.itCategoryLabel}
                  </span>
                  <span className="font-mono text-dim">{ch.level}</span>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-dim">{ch.mathField}</div>
                  <h3 className="text-sm sm:text-base font-bold text-main leading-snug mt-0.5">
                    {ch.title}
                  </h3>
                </div>

                <p className="text-xs text-sub leading-relaxed">{ch.problemStatement}</p>

                <div className="p-3 rounded-xl surface-solid text-xs">
                  <span className="font-semibold text-main">Что писать в коде: </span>
                  <span className="text-sub">{ch.whatCoderDoes}</span>
                </div>

                {/* Collapsible Starter Python (Keeps mobile cards clean & compact!) */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleCode(ch.id)}
                    className="w-full min-h-[36px] px-3 py-1.5 rounded-xl surface-solid text-xs font-medium text-sub hover:text-main flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Стартовый код Python</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        isCodeOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isCodeOpen && (
                    <pre className="mt-2 p-3 rounded-xl bg-slate-950 text-sky-200 border border-slate-800 text-[11px] font-mono overflow-x-auto leading-relaxed">
                      <code>{ch.starterPython}</code>
                    </pre>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <span className="text-[11px] text-dim truncate" title={ch.immmRelevance}>
                  {ch.immmRelevance}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onOpenLab(ch.linkedLab);
                    document.getElementById('labs')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
                >
                  <span>В лабу</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
