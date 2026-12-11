import React, { useState, useEffect } from 'react';
import { X, QrCode, Copy, Check, Smartphone } from 'lucide-react';
import QRCode from 'qrcode';

interface ShareQrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareQrModal: React.FC<ShareQrModalProps> = ({ isOpen, onClose }) => {
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && !targetUrl) {
      const base = window.location.href.split('#')[0];
      setTargetUrl(`${base}#expedition`);
    }
  }, [isOpen, targetUrl]);

  useEffect(() => {
    if (!isOpen || !targetUrl.trim()) return;
    QRCode.toDataURL(
      targetUrl.trim(),
      {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      },
      (err, url) => {
        if (!err && url) setQrDataUrl(url);
      }
    );
  }, [isOpen, targetUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md surface-solid rounded-3xl p-6 shadow-2xl border border-sky-500/35 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-500 text-slate-950">
              <QrCode className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-main">
                QR-доступ для одногруппников
              </h3>
              <p className="text-[11px] text-dim">
                Отсканируйте камерой телефона, чтобы открыть 5-минутную экспедицию
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-nested text-dim hover:text-main cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-200">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="QR-код для входа на сайт MathExplorer"
              className="w-64 h-64 object-contain"
            />
          ) : (
            <div className="w-64 h-64 flex items-center justify-center text-xs text-slate-500">
              Генерация QR-кода...
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold text-dim flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-sky-500" />
            Ссылка для QR-кода (можно вставить свой публичный домен):
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl surface-nested text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Ок' : 'Копия'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
