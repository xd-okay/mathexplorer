import React, { useState } from 'react';
import { Send, KeyRound, RotateCcw, Bot } from 'lucide-react';
import { askSocraticMentor, ChatTurn, getStoredApiKey, setStoredApiKey } from '../services/ai';
import { RichMathText } from './MathTex';

interface SocraticMentorPanelProps {
  labTitle: string;
  labStateSummary: string;
  initialMentorQuestion: string;
}

export const SocraticMentorPanel: React.FC<SocraticMentorPanelProps> = ({
  labTitle,
  labStateSummary,
  initialMentorQuestion,
}) => {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [modelBadge, setModelBadge] = useState<string>('Gemini AI');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyDraft, setKeyDraft] = useState(getStoredApiKey());

  React.useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: initialMentorQuestion,
      },
    ]);
  }, [labTitle, initialMentorQuestion]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextHistory: ChatTurn[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await askSocraticMentor({
        labTitle,
        labStateSummary,
        history: messages,
        userMessage: trimmed,
      });
      setMessages([...nextHistory, { role: 'assistant', content: res.reply }]);
      setModelBadge(res.isFallback ? 'Локальный режим' : res.modelUsed);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Задай вопрос по графику',
    'Что проверить в Python?',
    'Почему это не доказательство?',
  ];

  const handleSaveKey = () => {
    setStoredApiKey(keyDraft);
    setShowKeyModal(false);
  };

  return (
    <div className="surface-nested rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        {/* Clean Mentor Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-600 dark:bg-sky-500 flex items-center justify-center text-white dark:text-slate-950 shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs sm:text-sm font-bold text-main truncate">
                  Сократический ИИ-научрук
                </h4>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              </div>
              <p className="text-[11px] text-dim truncate">
                Учит ставить вопросы ({modelBadge})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMessages([{ role: 'assistant', content: initialMentorQuestion }])}
              title="Сбросить диалог"
              className="p-2 rounded-lg text-dim hover:text-main surface-solid transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyDraft(getStoredApiKey());
                setShowKeyModal((v) => !v);
              }}
              title="Ключ Gemini API"
              className="p-2 rounded-lg text-dim hover:text-main surface-solid transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showKeyModal && (
          <div className="mt-3 p-3 rounded-xl surface-solid text-xs space-y-2">
            <div className="font-semibold text-main">Ключ Gemini API:</div>
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Вставьте Gemini API ключ..."
              className="w-full px-2.5 py-2 rounded-lg surface-nested text-main font-mono text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-2.5 py-1 rounded-lg text-dim hover:text-main cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleSaveKey}
                className="px-3 py-1 rounded-lg bg-sky-600 text-white font-semibold cursor-pointer"
              >
                Сохранить
              </button>
            </div>
          </div>
        )}

        {/* Active Context Line */}
        <div className="mt-2.5 px-2.5 py-1.5 rounded-lg surface-solid text-[11px] font-mono text-dim truncate" title={labStateSummary}>
          Данные: {labStateSummary}
        </div>

        {/* Messages Feed */}
        <div className="mt-3 space-y-2.5 max-h-[310px] overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-3.5 py-2.5 text-xs ${
                m.role === 'assistant'
                  ? 'surface-solid text-main'
                  : 'bg-sky-600/12 dark:bg-sky-400/15 text-main ml-5 border border-sky-500/25'
              }`}
            >
              <div className="text-[10px] font-medium text-dim mb-1">
                {m.role === 'assistant' ? 'Научный наставник' : 'Твой ответ / вопрос'}
              </div>
              <RichMathText text={m.content} />
            </div>
          ))}
          {loading && (
            <div className="rounded-xl px-3.5 py-2.5 text-xs surface-solid text-dim animate-pulse">
              Формулирую вопрос по параметрам графика...
            </div>
          )}
        </div>
      </div>

      {/* Quick Prompts & Input */}
      <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(qp)}
              className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium surface-solid hover:border-sky-500/50 text-sub hover:text-main transition cursor-pointer disabled:opacity-50"
            >
              {qp}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Выдвини гипотезу или спроси..."
            className="flex-1 min-h-[42px] px-3 py-2 rounded-xl surface-solid text-xs text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 flex items-center justify-center transition disabled:opacity-40 cursor-pointer"
            aria-label="Отправить"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
