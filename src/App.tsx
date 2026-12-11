import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  Zap,
  PlayCircle,
  FlaskConical,
  ArrowRight,
  QrCode,
  Compass,
  FileText,
  Layers,
  Building2,
  Map,
  ChevronDown,
} from 'lucide-react';
import { ResearchLabsSection, LabId } from './components/ResearchLabsSection';
import { ExpeditionQuestSection } from './components/ExpeditionQuestSection';
import { PaperDecoderSection } from './components/PaperDecoderSection';
import { MicroChallengesSection } from './components/MicroChallengesSection';
import { ImmmFieldStudySection } from './components/ImmmFieldStudySection';
import { RoadmapPitchSection } from './components/RoadmapPitchSection';
import { AudienceChallengeModal } from './components/AudienceChallengeModal';
import { ShareQrModal } from './components/ShareQrModal';
import { MathTex } from './components/MathTex';

export function App() {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [activeLab, setActiveLab] = useState<LabId>('collatz');
  const [challengeOpen, setChallengeOpen] = useState<boolean>(false);
  const [qrOpen, setQrOpen] = useState<boolean>(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('expedition');

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (window.location.hash === '#challenge') {
      setChallengeOpen(true);
    } else if (window.location.hash === '#expedition') {
      setTimeout(() => {
        document.getElementById('expedition')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  // Track active section while scrolling so navigation highlights cleanly
  useEffect(() => {
    const ids = ['expedition', 'labs', 'decoder', 'challenges', 'immm', 'roadmap'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scientificCycle = [
    {
      num: '01',
      title: 'Любопытство и направление',
      subtitle: 'Теория чисел, алгебраическая геометрия, неассоциативные алгебры',
      detail:
        '«Математика всегда начинается с любопытства: просто интересна эта задача, как её решить» (К. М. Туленбаев, ИМММ). Выбери область, где сегодня не хватает молодых исследователей.',
      actionLabel: 'Смотреть микро-задачи',
      targetId: 'challenges',
    },
    {
      num: '02',
      title: 'Чтение и формулировка гипотезы',
      subtitle: 'Декодирование сложных статей на язык структур данных',
      detail:
        'С помощью ИИ-декодера разбери академическую формулировку на пререквизиты и выдвини проверяемое предположение о поведении последовательности, кривой или алгебры.',
      actionLabel: 'Открыть декодер статей',
      targetId: 'decoder',
    },
    {
      num: '03',
      title: 'Вычислительный эксперимент в Python',
      subtitle: 'Визуализация паттернов и поиск инвариантов кодом',
      detail:
        'Запусти интерактивный симулятор и реальный Python-скрипт прямо в браузере: найди простые диагонали Улама, точки эллиптической кривой над F_p или ассоциатор алгебры Новикова.',
      actionLabel: 'Открыть лаборатории',
      targetId: 'labs',
    },
    {
      num: '04',
      title: 'Эксперимент vs Доказательство',
      subtitle: 'Сократический ИИ-научрук и охота за контрпримерами',
      detail:
        'Миллион успешных тестов не доказывает теорему на бесконечности, но один контрпример мгновенно разрушает ложную гипотезу. Проверь это в 5-минутной экспедиции.',
      actionLabel: 'Пройти экспедицию',
      targetId: 'expedition',
    },
    {
      num: '05',
      title: 'Выход на научного руководителя',
      subtitle: 'Институт математики и математического моделирования (Алматы)',
      detail:
        '«Брать задачу у своего научного руководителя и работать». Собери персональный трек по своим IT-навыкам и отправь готовое письмо учёному ИМММ / КазНУ / КБТУ.',
      actionLabel: 'Построить маршрут в ИМММ',
      targetId: 'roadmap',
    },
  ];

  const navItems = [
    { id: 'expedition', href: '#expedition', label: '01 Квест', desktopLabel: '01 Экспедиция', icon: Compass },
    { id: 'labs', href: '#labs', label: '02 Лабы', desktopLabel: '02 Лаборатории', icon: FlaskConical },
    { id: 'decoder', href: '#decoder', label: '03 Декодер', desktopLabel: '03 Декодер статей', icon: FileText },
    { id: 'challenges', href: '#challenges', label: '04 Задачи', desktopLabel: '04 Микро-задачи', icon: Layers },
    { id: 'immm', href: '#immm', label: '05 ИМММ', desktopLabel: '05 Кейс ИМММ', icon: Building2 },
    { id: 'roadmap', href: '#roadmap', label: '06 Путь', desktopLabel: '06 К научруку', icon: Map },
  ];

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      {/* CLEAN STICKY HEADER */}
      <header className="sticky top-0 z-40 surface-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Minimalist Brand */}
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-sky-600 dark:bg-sky-500 flex items-center justify-center text-white dark:text-slate-950 font-mono font-bold text-sm">
              ∑
            </div>
            <div className="leading-tight">
              <div className="text-sm sm:text-base font-bold tracking-tight text-main">
                MathExplorer
              </div>
              <div className="text-[10px] text-dim hidden sm:block">
                КБТУ • Кейс ИМММ Алматы
              </div>
            </div>
          </a>

          {/* Desktop Clean Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-xl surface-nested">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                    active
                      ? 'surface-solid text-main font-semibold shadow-2xs'
                      : 'text-sub hover:text-main'
                  }`}
                >
                  {item.desktopLabel}
                </a>
              );
            })}
          </nav>

          {/* Top Utility Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setChallengeOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg surface-nested hover:border-sky-500/50 text-xs font-semibold text-main transition cursor-pointer"
              title="Быстрый 60-секундный блиц"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Блиц</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              title="Показать QR-код для телефонов"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg surface-nested hover:border-sky-500/50 text-xs font-semibold text-main transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">QR</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              title={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
              className="p-2 rounded-lg surface-nested text-sub hover:text-main transition cursor-pointer"
              aria-label="Переключить тему"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER — CLEAR ARCHITECTURAL BLOCKS */}
      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 sm:pt-8 space-y-6 sm:space-y-8">
        {/* ================================================================= */}
        {/* INTRO BLOCK: CLEAN MINIMAL HERO + COLLAPSIBLE/CLEAN 5-STEP CYCLE  */}
        {/* ================================================================= */}
        <section className="section-block p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Intro */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-dim">
                <span className="px-2.5 py-0.5 rounded-md surface-nested text-main font-semibold">
                  СРСП 2 «Огни большого города»
                </span>
                <span>•</span>
                <span>ИМММ КН МНВО РК (Алматы)</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-main leading-tight">
                От кода на Python — к математическим исследованиям
              </h1>

              <p className="text-sm sm:text-base text-sub leading-relaxed">
                Веб-платформа по итогам визита в{' '}
                <strong className="text-main font-semibold">
                  Институт математики и математического моделирования
                </strong>{' '}
                и интервью с в.н.с.{' '}
                <strong className="text-main font-semibold">К. М. Туленбаевым</strong>. Показывает IT-студентам, как проверять гипотезы кодом, разбирать научные статьи и начать работу с научным руководителем.
              </p>

              {/* Clean Primary Actions (Thumb-friendly on mobile) */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 pt-1">
                <a
                  href="#expedition"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <Compass className="w-4 h-4" />
                  <span>Пройти 5-мин квест</span>
                </a>

                <a
                  href="#labs"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl surface-nested hover:border-sky-500/50 text-main font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <FlaskConical className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>4 лаборатории & Python</span>
                </a>

                <a
                  href="#immm"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl surface-nested hover:border-sky-500/50 text-sub hover:text-main font-medium text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <PlayCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Видеоинтервью</span>
                </a>
              </div>

              {/* Minimal Metrics Row */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
                <div>
                  <div className="text-sm sm:text-lg font-bold font-mono text-main">5 миссий</div>
                  <div className="text-[11px] text-dim">Квест для смартфона</div>
                </div>
                <div>
                  <div className="text-sm sm:text-lg font-bold font-mono text-main">4 лабы</div>
                  <div className="text-[11px] text-dim">Графики + Python 3</div>
                </div>
                <div>
                  <div className="text-sm sm:text-lg font-bold font-mono text-main">Сократ-ИИ</div>
                  <div className="text-[11px] text-dim">Вопросы и декодер</div>
                </div>
              </div>
            </div>

            {/* Right: Clean Minimal 5-Step Scientific Route */}
            <div className="lg:col-span-5 surface-nested rounded-2xl p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-semibold text-main">
                  Маршрут знакомства с наукой (5 шагов)
                </span>
                <MathTex tex="\forall n \in \mathbb{N}" className="text-xs text-dim" />
              </div>

              <div className="space-y-1.5">
                {scientificCycle.map((st, idx) => {
                  const active = activeStepIdx === idx;
                  return (
                    <div
                      key={st.num}
                      className={`rounded-xl border transition ${
                        active ? 'surface-solid' : 'border-transparent hover:bg-black/3 dark:hover:bg-white/3'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveStepIdx(active ? -1 : idx)}
                        className="w-full text-left px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950'
                                : 'surface-solid text-dim'
                            }`}
                          >
                            {st.num}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-main truncate">
                              {st.title}
                            </div>
                            <div className="text-[11px] text-dim truncate">{st.subtitle}</div>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-dim shrink-0 transition-transform ${
                            active ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {active && (
                        <div className="px-3 pb-3 pt-1 text-xs text-sub space-y-2">
                          <p className="leading-relaxed">{st.detail}</p>
                          <a
                            href={`#${st.targetId}`}
                            className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            <span>{st.actionLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 text-[11px] text-dim">
                Главный принцип: код помогает открыть закономерность или контрпример, но не заменяет доказательство.
              </div>
            </div>
          </div>
        </section>

        {/* BLOCK 01: 5-MINUTE INTERACTIVE EXPEDITION */}
        <ExpeditionQuestSection onOpenLab={setActiveLab} />

        {/* BLOCK 02: 4 INTERACTIVE RESEARCH LABS + PYTHON + SOCRATIC AI */}
        <ResearchLabsSection
          activeLab={activeLab}
          onSelectLab={setActiveLab}
          isDark={isDark}
        />

        {/* BLOCK 03: AI ACADEMIC PAPER DECODER */}
        <PaperDecoderSection />

        {/* BLOCK 04: IT x MATH MICRO-CHALLENGES */}
        <MicroChallengesSection onOpenLab={setActiveLab} />

        {/* BLOCK 05: IMMM FIELD STUDY & VIDEO INTERVIEW */}
        <ImmmFieldStudySection />

        {/* BLOCK 06: PERSONALIZED ROADMAP & SUPERVISOR EMAIL */}
        <RoadmapPitchSection />
      </main>

      {/* CLEAN MINIMAL FOOTER */}
      <footer className="mt-10 border-t border-slate-200 dark:border-slate-800/80 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-dim">
          <div className="space-y-1">
            <div className="font-semibold text-main">
              MathExplorer — Вовлечение студентов IT-специальностей в математическую науку
            </div>
            <div>
              КБТУ • СРСП 2 «Огни большого города» (Русский язык) • Джумадил Алдияр, Бурабай Дәурен • Преподаватель: Аманов А. Ш.
            </div>
          </div>
          <div className="sm:text-right space-y-1">
            <div>
              Учреждение:{' '}
              <a
                href="https://math.kz/"
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 dark:text-sky-400 hover:underline"
              >
                ИМММ КН МНВО РК (math.kz)
              </a>
            </div>
            <div>Эксперт: в.н.с. ИМММ, к.ф.-м.н. Туленбаев К. М.</div>
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM APP NAVIGATION BAR (Thumb-friendly 1-tap section switching!) */}
      <nav
        aria-label="Мобильная навигация"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 surface-header border-t border-b-0 px-1.5 py-1.5"
      >
        <div className="grid grid-cols-6 gap-1 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-medium transition ${
                  active
                    ? 'bg-sky-600/12 dark:bg-sky-400/15 text-sky-600 dark:text-sky-300 font-semibold'
                    : 'text-dim hover:text-main'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-full">{item.label.slice(3)}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* MODALS */}
      <AudienceChallengeModal
        isOpen={challengeOpen}
        onClose={() => setChallengeOpen(false)}
        onJumpToLab={(lab) => setActiveLab(lab)}
      />
      <ShareQrModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

export default App;
