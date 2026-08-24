import React from 'react';
import { 
  Radio, 
  Award,
  Users
} from 'lucide-react';
import { Language } from '../utils/i18n';
import { AuthUser, OdooConnectionConfig } from '../types';

interface FooterProps {
  lang: Language;
  onOpenNusuk?: () => void;
  onOpenMinistryDR?: () => void;
  onOpenOdooSync?: () => void;
  odooConfig?: OdooConnectionConfig;
  totalPilgrimsCount: number;
  currentUser: AuthUser | null;
  isServerConnected?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onOpenNusuk,
  onOpenMinistryDR,
  onOpenOdooSync,
  odooConfig,
  totalPilgrimsCount,
  currentUser,
  isServerConnected = true,
}) => {
  const isRtl = lang === 'ar';

  return (
    <footer 
      className="bg-[#2d1b28] text-purple-100 border-t border-purple-900/40 px-4 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs shadow-inner select-none"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Left: Copyright Notice & Developer Tag */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-[#714B67] text-white flex items-center justify-center font-bold text-[10px] shadow-2xs">
            HJ
          </div>
          <span className="font-semibold text-white tracking-tight text-xs">
            {isRtl ? 'منصة حجاج الداخل والتفويج' : 'Domestic Hajj & Tafweej Hub'}
          </span>
        </div>

        <span className="text-purple-400 hidden sm:inline">•</span>

        {/* The Requested Copyright */}
        <div className="flex items-center gap-1.5 bg-black/30 px-2.5 py-0.5 rounded-md border border-white/10 text-[11px]">
          <Award className="w-3 h-3 text-amber-300 shrink-0" />
          <span className="text-amber-200 font-mono font-bold">
            Developed by Mostafa Hamed @TDM-Tech
          </span>
          <span className="text-purple-300 font-mono text-[10px]">© 2026</span>
        </div>
      </div>

      {/* Right: Live System Status, Pilgrim Counters & Security */}
      <div className="flex items-center gap-2.5 flex-wrap text-xs">
        
        {/* Central Database Live Multi-User Sync Status */}
        <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-mono ${
          isServerConnected 
            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30' 
            : 'bg-amber-950/40 text-amber-300 border-amber-500/30'
        }`}
        title={isRtl ? 'قاعدة بيانات مركزية موحدة: أي تعديل يجريه أي مستخدم يظهر لجميع المستخدمين لحظياً' : 'Shared Multi-User Database: Real-time sync across all team members'}
        >
          <Radio className={`w-3 h-3 ${isServerConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
          <span className="font-semibold">{isRtl ? 'مزامنة لحظية للجميع' : 'Multi-User Sync'}</span>
        </div>

        {/* Total records count */}
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-black/30 border border-white/10 text-purple-200 text-[11px] font-mono">
          <Users className="w-3 h-3 text-emerald-400" />
          <span>{totalPilgrimsCount} {isRtl ? 'حاج مسجل' : 'Pilgrims'}</span>
        </div>

        {/* Security badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-black/30 border border-white/10 text-emerald-300 text-[10px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{isRtl ? 'مشفر 24/7' : 'Encrypted 24/7'}</span>
        </div>
      </div>
    </footer>
  );
};
