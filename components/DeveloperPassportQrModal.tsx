import React, { useState } from 'react';
import { 
  X, 
  QrCode, 
  Copy, 
  Check, 
  Share2, 
  ShieldCheck, 
  Smartphone, 
  Download,
  Fingerprint
} from 'lucide-react';

interface DeveloperPassportQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  passportId: string;
  rankTitle: string;
  level: number;
}

export const DeveloperPassportQrModal: React.FC<DeveloperPassportQrModalProps> = ({
  isOpen,
  onClose,
  userName,
  passportId,
  rankTitle,
  level
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const userHandle = userName.toLowerCase().replace(/\s+/g, '_');
  const passportUrl = `https://jincx.io/passport/@${userHandle}`;
  // Scannable high-res QR code generated via public API or fallback
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(passportUrl)}&color=0f172a&bgcolor=ffffff&margin=1`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(passportUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose} />

      <div 
        className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl p-6 shadow-2xl z-10 text-slate-900 dark:text-white space-y-4 text-center font-mono"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-cyan-400 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="text-left">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Mobile Passport QR
              </h3>
              <p className="text-[10px] text-slate-400">Scannable Developer Pass</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Code Container with High-Tech Frame */}
        <div className="p-4 bg-white rounded-2xl border-2 border-indigo-500/40 shadow-inner inline-block mx-auto relative group">
          <img
            src={qrCodeUrl}
            alt={`Passport QR Code for ${userName}`}
            className="w-48 h-48 rounded-xl object-contain mx-auto"
          />
          <div className="mt-2 text-[9px] text-slate-600 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
            <Fingerprint className="w-3 h-3 text-indigo-600" />
            <span>{passportId}</span>
          </div>
        </div>

        {/* Identity Info */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-xs space-y-1">
          <div className="font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
            <span>{userName}</span>
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-600 dark:text-cyan-400 text-[10px]">
              LVL {level}
            </span>
          </div>
          <p className="text-[10px] text-slate-400">{rankTitle}</p>
        </div>

        {/* Link Copy Bar */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={passportUrl}
            className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-400 leading-relaxed">
          Scan this QR code with any smartphone camera to open and verify this developer's official JINCX Passport credentials.
        </p>
      </div>
    </div>
  );
};

export default DeveloperPassportQrModal;
