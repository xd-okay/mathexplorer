import React, { useState, useMemo } from 'react';
import { Sparkles, Copy, Check, CheckSquare, Square } from 'lucide-react';
import { IT_SKILLS, SCIENCE_TRACKS, ScienceTrackRecommendation } from '../data/scienceData';
import { generateSupervisorPitch } from '../services/ai';

export const RoadmapPitchSection: React.FC = () => {
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['python', 'crypto']);
  const [studentName, setStudentName] = useState<string>('');
  const [university, setUniversity] = useState<string>('КБТУ (KBTU)');
  const [courseYear, setCourseYear] = useState<string>('2 курс бакалавриата');
  const [completedLab, setCompletedLab] = useState<string>(
    'Вычислительная проверка диагоналей простых чисел и гипотезы Коллатца на Python'
  );
  const [pitchEmail, setPitchEmail] = useState<string>('');
  const [loadingPitch, setLoadingPitch] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((s) => s !== id)
          : prev
        : [...prev, id]
    );
  };

  const rankedTracks = useMemo(() => {
    const scores: Record<ScienceTrackRecommendation['id'], number> = {
      number_theory: 0,
      alg_geom: 0,
      nonassoc: 0,
      math_phys: 0,
    };
    for (const skId of selectedSkills) {
      const found = IT_SKILLS.find((s) => s.id === skId);
      if (found) {
        for (const t of found.tracks) {
          scores[t] += 1;
        }
      }
    }
    return (Object.keys(SCIENCE_TRACKS) as Array<ScienceTrackRecommendation['id']>)
      .map((id) => ({ track: SCIENCE_TRACKS[id], score: scores[id] }))
      .sort((a, b) => b.score - a.score);
  }, [selectedSkills]);

  const topTrack = rankedTracks[0].track;

  const handleGenerateEmail = async () => {
    setLoadingPitch(true);
    try {
      const skillLabels = IT_SKILLS.filter((s) => selectedSkills.includes(s.id)).map(
        (s) => s.label
      );
      const res = await generateSupervisorPitch({
        studentName,
        university,
        courseYear,
        skills: skillLabels,
        targetDirection: topTrack.title,
        completedLab,
      });
      setPitchEmail(res.emailText);
    } finally {
      setLoadingPitch(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!pitchEmail) return;
    try {
      await navigator.clipboard.writeText(pitchEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id="roadmap" className="section-block p-4 sm:p-8 space-y-5">
      <div className="space-y-1 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
          <span>БЛОК 06</span>
          <span>•</span>
          <span>ДОРОЖНАЯ КАРТА И ПЕРВОЕ ПИСЬМО НАУЧНОМУ РУКОВОДИТЕЛЮ</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
          От твоего IT-стека — к научному руководителю в Алматы
        </h2>
        <p className="text-xs sm:text-sm text-sub max-w-3xl">
          Отметь свои навыки, получи подходящее математическое направление и сгенерируй корректное академическое письмо учёному ИМММ / КазНУ / КБТУ.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Skill Matcher */}
        <div className="lg:col-span-6 space-y-4">
          <div className="surface-nested rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="text-xs font-semibold text-main">
              1. Отметь свои навыки в IT
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {IT_SKILLS.map((sk) => {
                const checked = selectedSkills.includes(sk.id);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => toggleSkill(sk.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center gap-2.5 transition cursor-pointer ${
                      checked
                        ? 'surface-solid border-sky-500 text-main font-semibold'
                        : 'surface-solid border-transparent text-sub hover:text-main'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-dim shrink-0" />
                    )}
                    <span>{sk.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-nested rounded-2xl p-4 sm:p-5 border-l-3 border-l-emerald-500 space-y-2.5 text-xs">
            <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Рекомендуемый трек • {topTrack.badge}
            </div>
            <h3 className="text-base font-bold text-main">{topTrack.title}</h3>
            <p className="text-sub leading-relaxed">{topTrack.whyYouFit}</p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {topTrack.toolsToLearn.map((tool) => (
                <span
                  key={tool}
                  className="px-2.5 py-1 rounded-lg surface-solid font-mono text-[11px] text-main"
                >
                  {tool}
                </span>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-sub">
              <strong className="text-main">Первый шаг в Алматы: </strong>
              {topTrack.firstStepInAlmaty}
            </div>
          </div>
        </div>

        {/* Right: Supervisor Email Generator */}
        <div className="lg:col-span-6 surface-nested rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="text-xs font-semibold text-main">
            2. Конструктор первого письма научному руководителю
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-dim mb-1">Имя</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Алдияр / Дәурен"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl surface-solid text-main focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
            <div>
              <label className="block text-dim mb-1">Университет</label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl surface-solid text-main focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
            <div>
              <label className="block text-dim mb-1">Курс</label>
              <input
                type="text"
                value={courseYear}
                onChange={(e) => setCourseYear(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl surface-solid text-main focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
            <div>
              <label className="block text-dim mb-1">Проведённый эксперимент</label>
              <select
                value={completedLab}
                onChange={(e) => setCompletedLab(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl surface-solid text-main focus:outline-none"
              >
                <option value="Вычислительная проверка диагоналей простых чисел и гипотезы Коллатца на Python">
                  Спираль Улама и Коллатц
                </option>
                <option value="Подсчёт рациональных точек эллиптических кривых над конечными полями F_p">
                  Эллиптические кривые над F_p
                </option>
                <option value="Верификация тождеств в двумерных неассоциативных алгебрах Новикова">
                  Неассоциативные алгебры Новикова
                </option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateEmail}
            disabled={loadingPitch}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {loadingPitch ? 'Составляю письмо...' : 'Сгенерировать академическое письмо'}
            </span>
          </button>

          {pitchEmail ? (
            <div className="p-3.5 rounded-xl surface-solid space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Готовый черновик
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg surface-nested text-xs font-medium text-main inline-flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs whitespace-pre-wrap font-sans text-main leading-relaxed">
                {pitchEmail}
              </pre>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl surface-solid text-xs text-dim">
              Нажми кнопку выше — сервис соберёт вежливое обращение к научному руководителю с опорой на выбранный трек и твои навыки.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
