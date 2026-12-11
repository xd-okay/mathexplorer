import React, { useRef, useState } from 'react';
import { Play, ExternalLink, MapPin } from 'lucide-react';
import { INTERVIEW_CHAPTERS } from '../data/scienceData';

export const ImmmFieldStudySection: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<number>(1);

  const jumpToTime = (id: number, sec: number) => {
    setActiveChapterId(id);
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = sec;
      vid.play().catch(() => {
        // user gesture fallback
      });
    }
  };

  return (
    <section id="immm" className="section-block p-4 sm:p-8 space-y-6">
      {/* Clean Block Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
            <span>БЛОК 05</span>
            <span>•</span>
            <span>ПОЛЕВОЕ ИССЛЕДОВАНИЕ В АЛМАТЫ (27 НОЯБРЯ 2026)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
            Институт математики и математического моделирования (ИМММ)
          </h2>
          <p className="text-xs sm:text-sm text-sub max-w-2xl">
            Визит в ведущий математический НИИ Казахстана и интервью с в.н.с. ИМММ, преподавателем мехмата КазНУ им. аль-Фараби <strong className="text-main font-semibold">К. М. Туленбаевым</strong>.
          </p>
        </div>

        <a
          href="https://math.kz/"
          target="_blank"
          rel="noreferrer"
          className="min-h-[38px] px-3.5 py-2 rounded-xl surface-nested text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
        >
          <span>Сайт института math.kz</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Video Player + Mobile Horizontal Timecodes / Desktop Side List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="overflow-hidden rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 aspect-video">
            <video
              ref={videoRef}
              src="./media/interview.mp4"
              poster="./media/immm_building.png"
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Mobile Horizontal Timecode Strip (Seek video without scrolling away!) */}
          <div className="lg:hidden space-y-1.5">
            <div className="text-[11px] font-medium text-dim">
              Быстрый переход по темам видео:
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {INTERVIEW_CHAPTERS.map((ch) => {
                const active = activeChapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToTime(ch.id, ch.timeSec)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                      active
                        ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 font-semibold'
                        : 'surface-nested text-sub'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span className="font-mono">{ch.timeLabel}</span>
                    <span>{ch.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Desktop Timecodes List */}
        <div className="hidden lg:flex lg:col-span-5 surface-nested rounded-2xl p-4 flex-col">
          <div className="text-xs font-semibold text-main mb-2.5">
            Таймкоды видеоинтервью
          </div>
          <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
            {INTERVIEW_CHAPTERS.map((ch) => {
              const active = activeChapterId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToTime(ch.id, ch.timeSec)}
                  className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-start gap-2.5 ${
                    active
                      ? 'surface-solid border-sky-500'
                      : 'border-transparent hover:bg-black/3 dark:hover:bg-white/3'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 font-mono text-[11px] font-bold shrink-0 mt-0.5">
                    <Play className="w-2.5 h-2.5 fill-current" />
                    {ch.timeLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-main truncate">{ch.title}</div>
                    <p className="text-[11px] text-dim line-clamp-2 mt-0.5">{ch.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Institution Facts + Research Pivot + Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Institution Photo & Info */}
        <div className="lg:col-span-5 surface-nested rounded-2xl overflow-hidden flex flex-col">
          <div className="h-44 sm:h-48 overflow-hidden relative">
            <img
              src="./media/immm_building.png"
              alt="Здание ИМММ в Алматы"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 text-white text-[11px] font-medium flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-sky-400" />
              Алматы, ул. Пушкина, 125 / Шевченко, 28
            </div>
          </div>
          <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between text-xs">
            <p className="text-sub leading-relaxed">
              В ИМММ (история с 1945/1965 г.) работают сильные школы по дифференциальным уравнениям, функциональному анализу, матфизике и алгебре (школы академиков <strong className="text-main">А. С. Джумадильдаева</strong> и <strong className="text-main">У. У. Умирбаева</strong>). Бакалавры и магистранты включаются в грантовые проекты.
            </p>
            <div className="p-3 rounded-xl surface-solid text-[11px] text-dim">
              <strong className="text-main">Границы исследования:</strong> выводы опираются на интервью с одним профильным экспертом; массовый опрос студентов — следующий этап проекта.
            </div>
          </div>
        </div>

        {/* Before / After Pivot + 3 Verbatim Quotes */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl surface-nested border-l-3 border-l-rose-500 space-y-1">
              <div className="font-semibold text-rose-600 dark:text-rose-400">
                До визита (опровергнуто)
              </div>
              <p className="text-sub leading-relaxed">
                Предполагали общий дефицит молодых кадров в математике РК. Эксперт показал, что преемственность есть и молодёжь уже участвует в проектах.
              </p>
            </div>

            <div className="p-4 rounded-2xl surface-nested border-l-3 border-l-emerald-500 space-y-1">
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                После визита (цель сайта)
              </div>
              <p className="text-sub leading-relaxed">
                Развивать новые направления (<strong className="text-main">теория чисел, алгебраическая геометрия</strong>) и привлекать <strong className="text-main">IT-студентов</strong> через Python и эксперименты.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                tag: 'О направлениях роста',
                quote:
                  '«Единственное, чего нам не хватает, — развития других разделов: теории чисел, алгебраической геометрии».',
              },
              {
                tag: 'О роли программистов',
                quote:
                  '«Очень нужны специалисты на Python, нейронные сети, TensorFlow. Студенты-айтишники нужны в математике».',
              },
              {
                tag: 'О любопытстве и ИИ',
                quote:
                  '«Математика начинается с любопытства... Когда ставят правильные вопросы, студент может обучаться с помощью ИИ».',
              },
            ].map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl surface-nested space-y-1.5 text-xs">
                <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                  {item.tag}
                </div>
                <p className="text-main italic leading-relaxed">{item.quote}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
