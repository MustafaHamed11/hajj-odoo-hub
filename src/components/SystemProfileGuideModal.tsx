import React, { useState, useEffect } from 'react';
import { 
  X, 
  BookOpen, 
  Info, 
  Sparkles, 
  ShieldCheck, 
  FileSpreadsheet, 
  Radio, 
  Cloud, 
  BarChart3, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  Code, 
  Award, 
  HelpCircle, 
  Layers, 
  ExternalLink, 
  Copy, 
  Cpu, 
  Search, 
  Check, 
  Building2, 
  Lock, 
  Globe2, 
  FileText, 
  MapPin, 
  Database, 
  Zap, 
  AlertCircle, 
  FileCheck2, 
  Code2, 
  Server, 
  TableProperties,
  Download,
  RefreshCw,
  Trash2,
  ShieldAlert,
  KeyRound,
  Filter,
  ListFilter,
  AlertOctagon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Language } from '../utils/i18n';
import { AuthUser, AuditLogEntry } from '../types';
import { getAuditLogs, clearAuditLogs, exportAuditLogsJson, exportAuditLogsTxt } from '../utils/security';

interface SystemProfileGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentUser?: AuthUser | null;
  onOpenImport?: () => void;
  onOpenExport?: () => void;
  onOpenNusuk?: () => void;
  onOpenAnalytics?: () => void;
  onOpenUserManager?: () => void;
  onOpenOdooSync?: () => void;
  onOpenMinistryDR?: () => void;
}

export const SystemProfileGuideModal: React.FC<SystemProfileGuideModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentUser,
  onOpenImport,
  onOpenExport,
  onOpenNusuk,
  onOpenAnalytics,
  onOpenUserManager,
  onOpenOdooSync,
  onOpenMinistryDR,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'guide_nusuk' | 'guide_sheets' | 'guide_odoo' | 'guide_ministry' | 'guide_general' | 'architecture' | 'faq' | 'audit_log'>('profile');
  const [copiedDev, setCopiedDev] = useState(false);
  const [copiedFormula, setCopiedFormula] = useState(false);
  const [copiedFeed, setCopiedFeed] = useState(false);

  // Audit Log State
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO'>('ALL');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'DELETE' | 'SYNC' | 'IMPORT' | 'ADMIN' | 'SECURITY'>('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [isConfirmClearLogs, setIsConfirmClearLogs] = useState(false);

  const isUserAdmin = !currentUser || currentUser.role === 'admin' || currentUser.username === 'admin';

  const refreshAuditLogs = () => {
    setAuditLogs(getAuditLogs());
  };

  useEffect(() => {
    if (isOpen && activeTab === 'audit_log') {
      refreshAuditLogs();
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const isRtl = lang === 'ar';

  const liveFeedUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/api/odoo/live-feed.csv` 
    : '/api/odoo/live-feed.csv';

  const googleSheetsFormula = `=IMPORTDATA("${liveFeedUrl}")`;

  const handleCopyCopyright = () => {
    const text = "Domestic Hajj Management & Tafweej Hub | Developed by Mostafa Hamed @TDM-Tech";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedDev(true);
      setTimeout(() => setCopiedDev(false), 2500);
    }
  };

  const handleCopyFormula = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(googleSheetsFormula);
      setCopiedFormula(true);
      setTimeout(() => setCopiedFormula(false), 2500);
    }
  };

  const handleCopyFeed = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(liveFeedUrl);
      setCopiedFeed(true);
      setTimeout(() => setCopiedFeed(false), 2500);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm font-sans select-none text-gray-900 dark:text-gray-100"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* 1. Modal Header with System Identity & Copyright Badge */}
        <div className="bg-[#714B67] dark:bg-[#4a2e43] text-white px-6 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shadow-inner text-amber-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white tracking-tight">
                  {isRtl ? 'الملف التعريفي للنظام ودليل الاستخدام الشامل' : 'System Profile & Comprehensive User Manual'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-purple-950 text-[10px] font-mono font-black tracking-wide">
                  v3.5 ENTERPRISE
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>{isRtl ? 'منصة إدارة وتفويج حجاج الداخل والربط السحابي' : 'Domestic Hajj Management & Cloud Tafweej Hub'}</span>
                <span className="text-purple-300">•</span>
                <span className="text-amber-200 font-semibold">Developed by Mostafa Hamed @TDM-Tech</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCopyright}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition cursor-pointer"
              title="Copy copyright information"
            >
              {copiedDev ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
              <span className="text-[11px]">{copiedDev ? (isRtl ? 'تم النسخ!' : 'Copied!') : 'Mostafa Hamed @TDM-Tech'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. Navigation Tabs */}
        <div className="px-6 py-2 bg-gray-100/90 dark:bg-[#1a233a] border-b border-gray-200 dark:border-[#263352] flex flex-wrap items-center justify-between gap-2 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-1 bg-gray-200/80 dark:bg-[#131b2e] p-1 rounded-xl flex-wrap">
            
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>{isRtl ? 'نبذة عن النظام والأهداف' : 'Profile & Objectives'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide_nusuk')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'guide_nusuk'
                  ? 'bg-white dark:bg-[#232f4c] text-emerald-700 dark:text-emerald-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{isRtl ? 'دليل منصة نسك والـ Webhook' : 'Nusuk & Webhooks'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide_sheets')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'guide_sheets'
                  ? 'bg-white dark:bg-[#232f4c] text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{isRtl ? 'دليل Google Sheets اللحظي' : 'Google Sheets Guide'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide_odoo')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'guide_odoo'
                  ? 'bg-white dark:bg-[#232f4c] text-purple-800 dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>{isRtl ? 'دليل Odoo ومكان الحجاج' : 'Odoo ERP Guide'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide_ministry')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'guide_ministry'
                  ? 'bg-white dark:bg-[#232f4c] text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{isRtl ? 'دليل وزارة الحج وبيئة OCI DR' : 'Ministry DR Guide'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide_general')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'guide_general'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isRtl ? 'دليل الكشوفات والذكاء الاصطناعي' : 'General Features'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'architecture'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{isRtl ? 'البنية وحقوق الملكية' : 'Architecture & Credits'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('faq')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'faq'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{isRtl ? 'الأسئلة الشائعة' : 'FAQ'}</span>
            </button>

            {isUserAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('audit_log')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeTab === 'audit_log'
                    ? 'bg-red-950 text-red-100 shadow-xs ring-1 ring-red-500'
                    : 'text-red-700 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-800'
                }`}
                title={isRtl ? 'سجل الرقابة وتتبع العمليات الحساسة' : 'Audit Logs'}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                <span>{isRtl ? 'سجل الرقابة والأمان' : 'Audit Log'}</span>
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-mono font-bold">
                  {isRtl ? 'إدارة' : 'Admin'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 3. Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0 bg-gray-50/50 dark:bg-[#131b2e] space-y-6">
          
          {/* ===================== TAB 1: SYSTEM PROFILE & GOALS ===================== */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              
              {/* Hero Banner with Developer Credits */}
              <div className="bg-gradient-to-r from-[#714B67] via-[#5a3c52] to-[#402a3a] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
                <div className="relative z-10 max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-amber-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'منظومة حجاج الداخل السحابية الموحدة' : 'Unified Cloud Platform for Domestic Pilgrims'}</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                    {isRtl
                      ? 'منصة إدارة وتفويج حجاج الداخل والربط السحابي'
                      : 'Domestic Hajj Management & Cloud Tafweej Hub'}
                  </h3>

                  <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                    {isRtl
                      ? 'نظام سحابي ذكي متكامل مصمم خصيصاً لشركات ومؤسسات حجاج الداخل في المملكة العربية السعودية لإدارة كافة دورات بيانات الحجاج، التفويج، تسكين المخيمات، مطابقة كشوفات وزارة الحج والعمرة الرسمية (24 عمود)، والتكامل اللحظي مع منصة نسك، وتغذية Google Sheets، ونظام Odoo ERP.'
                      : 'An intelligent enterprise cloud platform engineered specifically for Saudi Domestic Hajj Companies to manage pilgrim lifecycles, tafweej operations, camp housing allocations, 24-column Ministry compliance, and live Nusuk webhooks.'}
                  </p>

                  <div className="pt-2 flex items-center gap-3 flex-wrap text-xs">
                    <div className="px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-300" />
                      <span className="font-mono text-amber-200 font-bold">Developed by Mostafa Hamed @TDM-Tech</span>
                    </div>

                    <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-300" />
                      <span>{isRtl ? 'الأمن السيبراني وحماية البيانات 24/7' : '24/7 Encrypted & Audited'}</span>
                    </div>
                  </div>
                </div>

                {/* Decorative background shape */}
                <div className="absolute -bottom-10 -right-10 w-56 h-56 rounded-full bg-white/5 blur-2xl pointer-events-none"></div>
              </div>

              {/* Core Objectives */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#714B67]"></div>
                  <h4 className="text-sm font-bold text-gray-900">
                    {isRtl ? 'أهداف النظام ورؤيته التشغيلية' : 'System Core Objectives & Strategic Goals'}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* Goal 1 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-purple-50 text-[#714B67] flex items-center justify-center font-bold">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '1. التوافق التام مع كشوفات الوزارة (24 عمود)' : '1. 24-Column Ministry Standards'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'استيراد وتصدير ومطابقة الكشوفات الرسمية المعتمدة لوزارة الحج والعمرة مع التدقيق الفوري لرقم الحجز والهوية والجوال ونقطة التجمع.'
                        : 'Full compatibility with the Ministry of Hajj standard 24-column dataset, including automated column mapping and format validation.'}
                    </p>
                  </div>

                  {/* Goal 2 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                      <Radio className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '2. الربط اللحظي مع منصة نسك (Live Webhook)' : '2. Real-Time Nusuk Integration'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'استقبال تدفق حجوزات الحجاج فور إصدارها مع تحديث فوري لحالات السداد والتصاريح، وتفادي الازدواجية في السجلات.'
                        : 'Live webhook streaming of domestic pilgrim reservations from Nusuk portal, tracking payment confirmations and issued permits in real time.'}
                    </p>
                  </div>

                  {/* Goal 3 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '3. لوحة تحليلات ومؤشرات التفويج الذكية' : '3. Intelligent Tafweej Analytics'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'لوحة مؤشرات تفاعلية ترصد نسب تسكين المخيمات، وإشغال الحافلات، ونسب السداد، ومحطات التجمع لاتخاذ قرارات تشغيلية دقيقة.'
                        : 'Interactive charts and real-time KPIs covering camp occupancy, bus fleet capacity, payment fulfillment, and departure zones.'}
                    </p>
                  </div>

                  {/* Goal 4 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '4. المسح الذكي بالذكاء الاصطناعي (Gemini AI)' : '4. AI ID & Card Extraction'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'استخراج بيانات الحجاج من صور الهويات الوطنية، الإقامات، والجوازات تلقائياً عبر الذكاء الاصطناعي لمنع الأخطاء البشرية.'
                        : 'Instant OCR extraction of pilgrim names, national IDs, birthdates, and nationalities directly from images using Gemini AI.'}
                    </p>
                  </div>

                  {/* Goal 5 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-purple-50 text-[#714B67] flex items-center justify-center font-bold">
                      <Users className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '5. إدارة الأدوار والصلاحيات (RBAC)' : '5. Granular Role-Based Access (RBAC)'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'تخصيص صلاحيات المشرفين ومدخلي البيانات، وإعادة تعيين كلمات المرور، وإمكانية حذف وتعديل الحسابات مع حماية أمنية مشددة.'
                        : 'Full access control for administrators, supervisors, data entry specialists, and auditors with complete privilege isolation.'}
                    </p>
                  </div>

                  {/* Goal 6 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition space-y-2">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">
                      {isRtl ? '6. المزامنة اللحظية مع Google Sheets و Odoo' : '6. Google Sheets & Odoo Sync'}
                    </h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      {isRtl
                        ? 'تغذية حية وفورية لجداول Google Sheets عبر دالة IMPORTDATA مع ربط مباشر بقاعدة بيانات Odoo عبر XML-RPC.'
                        : 'Live spreadsheet streaming with IMPORTDATA formulas and direct XML-RPC syncing with Odoo res.partner records.'}
                    </p>
                  </div>

                </div>
              </div>

              {/* Developer & Legal Copyright Notice */}
              <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#714B67] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    MH
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-purple-950">
                      {isRtl ? 'حقوق الملكية والتطوير محفوظة' : 'Copyright & Development Information'}
                    </h5>
                    <p className="text-[11px] text-purple-800 font-mono">
                      © 2026 Domestic Hajj Management System • Developed by Mostafa Hamed @TDM-Tech
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCopyright}
                  className="px-3 py-1.5 bg-white hover:bg-purple-100 text-[#714B67] rounded-lg border border-purple-300 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  {copiedDev ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDev ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ بيانات الحقوق' : 'Copy Copyright')}</span>
                </button>
              </div>

            </div>
          )}

          {/* ===================== TAB 2: NUSUK PLATFORM INTEGRATION GUIDE ===================== */}
          {activeTab === 'guide_nusuk' && (
            <div className="space-y-5">
              
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-300 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Radio className="w-5 h-5 text-emerald-700 animate-pulse" />
                    <h3 className="font-bold text-emerald-950 text-sm">
                      {isRtl ? 'دليل التكامل والربط مع منصة نسك والمسار الإلكتروني' : 'Nusuk Live Platform & Masar Portal Integration Guide'}
                    </h3>
                  </div>
                  {onOpenNusuk && (
                    <button
                      type="button"
                      onClick={() => { onClose(); onOpenNusuk(); }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isRtl ? 'فتح بوابة نسك التشغيلية' : 'Open Nusuk Hub'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  {isRtl
                    ? 'بمجرد قيام الحاج باختيار حملة شركتكم وإتمام سداد الباقة على تطبيق نسك أو بوابة المسار الإلكتروني، ترسل المنصة إشعاراً فورياً (Webhook) إلى الرابط المخصص للنظام. يقرأ النظام الـ 24 حقلاً الرسمية ويدرج الحاج فوراً في سجل الحجاج والمحلل الإحصائي.'
                    : 'When a pilgrim books and confirms payment on Nusuk, a live webhook payload is pushed to your endpoint, immediately populating the 24 official fields into the system.'}
                </p>
              </div>

              {/* Two Integration Methods Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Method 1: Masar Excel Workflow */}
                <div className="p-5 rounded-2xl border-2 border-emerald-500/40 bg-white space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white">
                      {isRtl ? 'الطريقة 1: المعتمدة والافتراضية (بدون برمجة)' : 'Method 1: Masar Export / Import'}
                    </span>
                    <FileCheck2 className="w-5 h-5 text-emerald-600" />
                  </div>

                  <h4 className="text-sm font-bold text-gray-900">
                    {isRtl ? 'استيراد كشف الحجاج الرسمي من المسار الإلكتروني' : 'Export from Masar Portal & Import Excel'}
                  </h4>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {isRtl
                      ? 'هذه هي الطريقة الرسمية المعتمدة لدى أغلب شركات حجاج الداخل وتتم بسهولة تامة:'
                      : 'The standard certified workflow for domestic companies, requiring zero code configuration:'}
                  </p>

                  <ol className="text-xs text-gray-700 space-y-2 list-decimal list-inside pr-1">
                    <li>{isRtl ? 'سجل دخولك إلى بوابة المسار الإلكتروني لحجاج الداخل (localhaj.haj.gov.sa).' : 'Log in to Domestic Hajj Portal (localhaj.haj.gov.sa).'}</li>
                    <li>{isRtl ? 'انتقل إلى شاشة "الحجوزات والحجاج" واضغط "تصدير الكشف (Excel)".' : 'Navigate to Bookings -> Export Excel/CSV.'}</li>
                    <li>{isRtl ? 'افتح هذا النظام واضغط زر "استيراد إكسل / CSV" بالأعلى لرفع الكشف.' : 'Open this system and click "Import Excel / CSV" at the top.'}</li>
                    <li>{isRtl ? 'يقوم النظام فوراً بمطابقة الـ 24 حقلاً وإدراج كافة الحجاج في ثانية واحدة!' : 'The system automatically parses all 24 fields in 1 second!'}</li>
                  </ol>
                </div>

                {/* Method 2: Live Webhook */}
                <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                      {isRtl ? 'الطريقة 2: الربط البرمجي المباشر (B2B API / Webhook)' : 'Method 2: Direct B2B Webhook'}
                    </span>
                    <Code2 className="w-5 h-5 text-purple-600" />
                  </div>

                  <h4 className="text-sm font-bold text-gray-900">
                    {isRtl ? 'الربط عبر الويب هوك والتدفق اللحظي' : 'Webhook & Tech Integrator Gateway'}
                  </h4>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {isRtl
                      ? 'للشركات التي تملك ترخيص ربط برمجي B2B أو تستخدم مزود نظام تقني وسيط (TDM-Tech):'
                      : 'For enterprise companies with direct B2B API credentials or intermediary tech bridges:'}
                  </p>

                  <div className="space-y-2 text-xs text-gray-700">
                    <p>
                      {isRtl
                        ? '1. افتح نافذة "ربط نسك" وانسخ رابط الويب هوك الخاص بشركتك.'
                        : '1. Open Nusuk modal and copy your assigned Webhook URL.'}
                    </p>
                    <p>
                      {isRtl
                        ? '2. أدخل الرابط ومفتاح التشفير (Secret Key) في بوابة نسك أعمال لاستقبال أحداث booking.created.'
                        : '2. Register the endpoint and secret in Nusuk Business to receive booking events.'}
                    </p>
                    <p>
                      {isRtl
                        ? '3. يمكنك تجربة واستقبال الحجوزات فوراً عبر محاكي الحجوزات المدمج بالنظام.'
                        : '3. Test live event ingestion via the built-in simulator.'}
                    </p>
                  </div>
                </div>

              </div>

              {/* Portal Links Guide */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
                <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>{isRtl ? 'بوابات الوصول الرسمية المعتمدة' : 'Official Portal Addresses'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                    <span className="font-bold text-gray-900 block">1. بوابة المسار العام</span>
                    <p className="text-gray-500 font-mono text-[11px]">localhaj.haj.gov.sa</p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                    <span className="font-bold text-gray-900 block">2. منصة نسك أعمال</span>
                    <p className="text-gray-500 font-mono text-[11px]">business.nusuk.sa</p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                    <span className="font-bold text-gray-900 block">3. الدعم الفني للوزارة</span>
                    <p className="text-gray-500 font-mono text-[11px]">الهاتف الموحد: 1966</p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ===================== TAB 3: GOOGLE SHEETS LIVE SYNC GUIDE ===================== */}
          {activeTab === 'guide_sheets' && (
            <div className="space-y-5">
              
              <div className="p-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50 rounded-xl border border-teal-300 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-teal-700" />
                    <h3 className="font-bold text-teal-950 text-sm">
                      {isRtl ? 'دليل التغذية الحية والمزامنة اللحظية في Google Sheets' : 'Google Sheets Live Sync & IMPORTDATA Guide'}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-teal-600 text-white text-[10px] font-bold shadow-2xs">
                    دالة IMPORTDATA التلقائية
                  </span>
                </div>

                <p className="text-xs text-teal-900 leading-relaxed">
                  {isRtl
                    ? 'يمكنك جعل **Google Sheets (جوجل شيت)** يقرأ ويحدث كشف الحجاج بالكامل بشكل آلي ولحظي؛ فكلما أضفت أو عدلت حاجاً في هذا النظام، سيتحدث جدول جوجل شيت تلقائياً دون الحاجة لتصدير أو استيراد ملفات يدوية!'
                    : 'You can link Google Sheets to stream all pilgrim records automatically. Any update in this system reflects immediately in your Google Sheet.'}
                </p>

                {/* Formula Box */}
                <div className="bg-white p-3.5 rounded-lg border border-teal-300 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-teal-950">
                    <span>{isRtl ? '1. المعادلة المباشرة لخلية A1 في جوجل شيت:' : '1. Formula for Cell A1 in Google Sheets:'}</span>
                    <span className="text-[10px] text-teal-600">{isRtl ? 'ضعها في الخلية الأولى A1' : 'Paste in Cell A1'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={googleSheetsFormula}
                      className="flex-1 px-3 py-2 bg-teal-50/50 border border-teal-300 rounded font-mono text-teal-900 font-bold select-all text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleCopyFormula}
                      className={`flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded shadow-xs transition shrink-0 ${
                        copiedFormula 
                          ? 'bg-teal-700 text-white' 
                          : 'bg-teal-600 hover:bg-teal-700 text-white'
                      }`}
                    >
                      {copiedFormula ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedFormula ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ المعادلة' : 'Copy Formula')}</span>
                    </button>
                  </div>
                </div>

                {/* Live URL */}
                <div className="bg-white p-3 rounded-lg border border-teal-200 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-gray-700">
                    <span>{isRtl ? '2. رابط التغذية الحي والمباشر (Live CSV Feed URL):' : '2. Live CSV Feed URL:'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={liveFeedUrl}
                      className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-300 rounded font-mono text-gray-700 select-all text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={handleCopyFeed}
                      className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800 transition shrink-0"
                    >
                      {copiedFeed ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedFeed ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ الرابط' : 'Copy URL')}</span>
                    </button>
                  </div>
                </div>

                {/* Steps Guide */}
                <div className="bg-teal-950/5 p-3 rounded-lg border border-teal-200/80 space-y-1.5 text-[11px] text-teal-950">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>{isRtl ? 'خطوات التفعيل في 30 ثانية:' : '30-Second Activation Steps:'}</span>
                  </p>
                  <ol className="list-decimal list-inside space-y-1 pr-1">
                    <li>{isRtl ? 'افتح صفحة جديدة في Google Sheets عبر الرابط sheets.new.' : 'Open a new sheet at sheets.new.'}</li>
                    <li>{isRtl ? 'قف على الخلية الأولى A1 في أعلى الجدول.' : 'Click on cell A1.'}</li>
                    <li>{isRtl ? 'اضغط على زر «نسخ المعادلة» أعلاه، ثم الصقها في الخلية A1 واضغط Enter.' : 'Copy the formula above, paste into cell A1 and press Enter.'}</li>
                    <li>{isRtl ? 'ستظهر جميع أعمدة الحجاج (الاسم، الهوية، رقم الحجز، الباقة، المخيم، الحافلة، المقعد، حالة السداد) وتتحدث ذاتياً مع كل تعديل!' : 'All pilgrim columns will populate and stay synchronized in real time!'}</li>
                  </ol>
                </div>
              </div>

            </div>
          )}

          {/* ===================== TAB 4: ODOO ERP INTEGRATION & RECORD LOCATION GUIDE ===================== */}
          {activeTab === 'guide_odoo' && (
            <div className="space-y-5">
              
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-purple-950">
                    <MapPin className="w-5 h-5 text-purple-700" />
                    <h3 className="font-bold text-sm">
                      {isRtl ? 'أين تجد سجلات الحجاج المحفوظة داخل نظام Odoo ERP؟' : 'Where to Find Pilgrim Records in Odoo ERP'}
                    </h3>
                  </div>
                  {onOpenOdooSync && (
                    <button
                      type="button"
                      onClick={() => { onClose(); onOpenOdooSync(); }}
                      className="px-3 py-1 rounded-lg bg-[#714B67] hover:bg-[#5a3c52] text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isRtl ? 'فتح نافذة مزامنة أودو' : 'Open Odoo Sync'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-purple-900 leading-relaxed">
                  {isRtl
                    ? 'يتم حفظ ومزامنة الحجاج في أودو تحت جدول **جهات الاتصال والعملاء الموحد (res.partner)**. إليك الأماكن المحددة بدقة للوصول إليهم واستعراض فواتيرهم وبيانات تفويجهم:'
                    : 'Pilgrims are synced directly to Odoo unified partner database (res.partner). Here is where to locate them:'}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  
                  <div className="bg-white p-3.5 rounded-lg border border-purple-200 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-purple-950 text-xs">
                      <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-[11px] font-bold">1</div>
                      <span>{isRtl ? 'تطبيق جهات الاتصال (Contacts App)' : 'Contacts Application'}</span>
                    </div>
                    <p className="text-[11px] text-gray-600">
                      {isRtl
                        ? 'من القائمة الرئيسية في أودو ⬅️ افتح **جهات الاتصال (Contacts)** ⬅️ ستجد بطاقة لكل حاج باسمه، رقم هاتفه، بريده، والرقم المرجعي (رقم الحجز / الهوية الوطنية).'
                        : 'In Odoo main menu -> Contacts -> Find pilgrim cards with phone, email, and reference ID.'}
                    </p>
                  </div>

                  <div className="bg-white p-3.5 rounded-lg border border-purple-200 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-purple-950 text-xs">
                      <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-[11px] font-bold">2</div>
                      <span>{isRtl ? 'تطبيق المبيعات (Sales ⬅️ Customers)' : 'Sales Application'}</span>
                    </div>
                    <p className="text-[11px] text-gray-600">
                      {isRtl
                        ? 'من تطبيق **المبيعات (Sales)** ⬅️ قائمة **الطلبات (Orders)** ⬅️ **العملاء (Customers)** لإدارة عروض الأسعار والاشتراكات.'
                        : 'In Sales -> Orders -> Customers to manage quotes and package reservations.'}
                    </p>
                  </div>

                  <div className="bg-white p-3.5 rounded-lg border border-purple-200 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-purple-950 text-xs">
                      <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-[11px] font-bold">3</div>
                      <span>{isRtl ? 'تطبيق الحسابات والفواتير (Accounting ⬅️ Customers)' : 'Invoicing & Accounting'}</span>
                    </div>
                    <p className="text-[11px] text-gray-600">
                      {isRtl
                        ? 'من **المحاسبة (Invoicing / Accounting)** ⬅️ **العملاء (Customers)** لإصدار الفواتير الضريبية وسندات القبض الإلكترونية.'
                        : 'In Accounting -> Customers to generate tax invoices and payment receipts.'}
                    </p>
                  </div>

                  <div className="bg-white p-3.5 rounded-lg border border-purple-200 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-purple-950 text-xs">
                      <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-[11px] font-bold">4</div>
                      <span>{isRtl ? 'الملاحظات الداخلية في بطاقة الحاج (Internal Notes)' : 'Internal Notes & Tafweej Specs'}</span>
                    </div>
                    <p className="text-[11px] text-gray-600">
                      {isRtl
                        ? 'عند فتح أي بطاقة حاج في أودو ⬅️ تبويب **الملاحظات الداخلية (Internal Notes)** ستجد تقرير تفاصيل الحج (رقم المخيم، الحافلة، تصريح الحج، ونقطة التجمع).'
                        : 'Inside each pilgrim card -> Internal Notes tab contains camp number, bus, seat, and permit.'}
                    </p>
                  </div>

                </div>
              </div>

              {/* How to generate API Key in Odoo */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
                <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-purple-600" />
                  <span>{isRtl ? 'كيفية توليد مفتاح API Key في نظام Odoo' : 'How to Generate Odoo API Key'}</span>
                </h4>
                <ol className="text-xs text-gray-600 space-y-1.5 list-decimal list-inside pr-1">
                  <li>{isRtl ? 'سجل دخولك إلى حساب المدير في Odoo.' : 'Log in to Odoo as administrator.'}</li>
                  <li>{isRtl ? 'اضغط على صورة الملف الشخصي أعلى اليسار/اليمين ⬅️ التفضيلات (Preferences / My Profile).' : 'Click profile icon -> Preferences / My Profile.'}</li>
                  <li>{isRtl ? 'انتقل إلى تبويب "أمان الحساب" (Account Security) ⬅️ اضغط "مفاتيح API جديدة" (New API Key).' : 'Go to Account Security tab -> Click New API Key.'}</li>
                  <li>{isRtl ? 'انسخ المفتاح المكون من 40 حرفاً والصقه في نافذة إعدادات أودو بهذا النظام.' : 'Copy the 40-character key into this system Odoo config.'}</li>
                </ol>
              </div>

            </div>
          )}

          {/* ===================== TAB 5: MINISTRY DR & OCI CLOUD GUIDE ===================== */}
          {activeTab === 'guide_ministry' && (
            <div className="space-y-5">
              
              <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-300 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-950">
                    <ShieldCheck className="w-5 h-5 text-blue-700" />
                    <h3 className="font-bold text-sm">
                      {isRtl ? 'دليل مركز البيانات البديل لوزارة الحج والعمرة (Oracle Cloud OCI DR)' : 'Ministry of Hajj DR & OCI Compliance Guide'}
                    </h3>
                  </div>
                  {onOpenMinistryDR && (
                    <button
                      type="button"
                      onClick={() => { onClose(); onOpenMinistryDR(); }}
                      className="px-3 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isRtl ? 'فتح مركز الجاهزية' : 'Open DR Hub'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-blue-900 leading-relaxed">
                  {isRtl
                    ? 'وفقاً لتعميم وزارة الحج والعمرة رقم 480124046، تم تجهيز النظام للاتصال بمركز البيانات البديل في سحابة أوراكل (OCI DR Hub) لضمان استمرارية الأعمال 100% أثناء موسم الحج في حال الطوارئ.'
                    : 'In compliance with Ministry circular 480124046, the platform integrates with the Oracle Cloud Disaster Recovery environment.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-blue-200 space-y-1">
                    <span className="font-bold text-blue-950 block">{isRtl ? 'عناوين IP المعتمدة لقوائم السماح (Whitelisting):' : 'Whitelisted IP Addresses:'}</span>
                    <p className="text-gray-600 font-mono text-[11px]">HUIC-DR-OUT: 145.241.152.104</p>
                    <p className="text-gray-600 font-mono text-[11px]">SMS Gateway: 145.241.153.38</p>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-blue-200 space-y-1">
                    <span className="font-bold text-blue-950 block">{isRtl ? 'فترة الاختبارات الرسمية والبروتوكول:' : 'Testing Window & Protocol:'}</span>
                    <p className="text-gray-600 text-[11px]">2026/08/28م وحتى 2026/09/04م</p>
                    <p className="text-gray-600 font-mono text-[11px]">Port: TCP 443 (TLS 1.3 Encrypted)</p>
                  </div>
                </div>
              </div>

              {/* Official Ministry & Elm Contacts Table */}
              <div className="p-4 bg-slate-50 border border-gray-200 rounded-xl space-y-3">
                <h5 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-700" />
                  <span>{isRtl ? 'قنوات التنسيق والتأكيد الفني (Ministry & Elm Technical Team):' : 'Ministry & Elm Technical Directory:'}</span>
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div className="p-2.5 bg-white rounded-lg border border-gray-200 flex items-center justify-between shadow-2xs">
                    <div>
                      <div className="font-bold text-gray-800">المهندسة / مروج بنت وليد فلمبان</div>
                      <div className="text-[10px] text-gray-500">مشرفة التنسيق والربط بالوزارة</div>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                      <div className="text-blue-700 font-bold">mfelemban@haj.gov.sa</div>
                      <div className="text-gray-600">0534466475</div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-gray-200 flex items-center justify-between shadow-2xs">
                    <div>
                      <div className="font-bold text-gray-800">Ahmad Arif (Elm)</div>
                      <div className="text-[10px] text-gray-500">Whitelisting confirmation</div>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                      <div className="text-blue-700 font-bold">aarif@elm.sa</div>
                      <div className="text-gray-600">590007011</div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-gray-200 flex items-center justify-between shadow-2xs">
                    <div>
                      <div className="font-bold text-gray-800">Abdullah Bazid (Elm)</div>
                      <div className="text-[10px] text-gray-500">Technical Project Manager</div>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                      <div className="text-blue-700 font-bold">abazid@elm.sa</div>
                      <div className="text-gray-600">583129192</div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-gray-200 flex items-center justify-between shadow-2xs">
                    <div>
                      <div className="font-bold text-gray-800">Abdulrahman Asurayyie</div>
                      <div className="text-[10px] text-gray-500">Escalation Support</div>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                      <div className="text-blue-700 font-bold">aalsurayyie@elm.sa</div>
                      <div className="text-gray-600">545657343</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ===================== TAB 6: GENERAL EXCEL & AI OCR GUIDE ===================== */}
          {activeTab === 'guide_general' && (
            <div className="space-y-4">
              
              {/* Module 1: Pilgrims Management & Quick Entry */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#714B67] text-white flex items-center justify-center font-bold text-xs">1</span>
                  <h4 className="text-xs font-bold text-gray-900">
                    {isRtl ? 'إدارة سجلات الحجاج والإدخال السريع (Quick Entry & Filters)' : 'Pilgrim Records & Quick Entry'}
                  </h4>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  {isRtl
                    ? 'استخدم شريط الإدخال السريع الثابت لإضافة الحجاج فوراً، مع إمكانية البحث والفرز بحسب المخيم والحافلة، والتبديل بين العرض الجدولي وبطاقات كانبان.'
                    : 'Use the quick entry bar for rapid data insertion, instant search filters, and Kanban/List view toggles.'}
                </p>
              </div>

              {/* Module 2: AI OCR Extraction */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">2</span>
                  <h4 className="text-xs font-bold text-gray-900">
                    {isRtl ? 'المسح الضوئي الذكي لبطاقات الهوية والإقامة (Gemini AI Vision)' : 'AI ID & Passport Vision OCR'}
                  </h4>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  {isRtl
                    ? 'اضغط على أيقونة الكاميرا في شريط الإدخال لرفع صورة بطاقة الهوية الوطنية أو الإقامة أو الجواز؛ يقوم نموذج الذكاء الاصطناعي باستخراج الاسم ورقم الهوية وتاريخ الميلاد تلقائياً.'
                    : 'Click camera icon in quick entry to scan ID cards or passports with automated Gemini AI data population.'}
                </p>
              </div>

              {/* Module 3: 24 Columns Excel Mapping */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs">3</span>
                  <h4 className="text-xs font-bold text-gray-900">
                    {isRtl ? 'استيراد وتصدير كشوف الإكسل المعتمدة (24 عمود)' : '24 Columns Ministry Excel Mapper'}
                  </h4>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  {isRtl
                    ? 'يدعم النظام كشوفات إكسل بصيغ .xlsx و .csv مع المطابقة التلقائية لأسماء الأعمدة حتى لو كانت مكتوبة بأسماء مختلفة.'
                    : 'Auto-maps Excel and CSV sheets to the official 24-column Ministry data structure.'}
                </p>
              </div>

            </div>
          )}

          {/* ===================== TAB 7: ARCHITECTURE & CREDITS ===================== */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              
              {/* Architecture Details */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#714B67]" />
                  <span>{isRtl ? 'البنية الهندسية للبرمجية (Technical Architecture)' : 'Software Technical Architecture'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 block text-xs">Frontend Engine</span>
                    <p className="text-gray-600 text-[11px]">
                      React 18+, TypeScript Strict Mode, Tailwind CSS v4, Lucide Icons, Recharts Interactive Engine.
                    </p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 block text-xs">Backend REST Service</span>
                    <p className="text-gray-600 text-[11px]">
                      Node.js Express Server, Full In-Memory & Persistent Storage fallback, Odoo JSON-RPC 2.0 Client.
                    </p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 block text-xs">AI OCR Module</span>
                    <p className="text-gray-600 text-[11px]">
                      Google Gemini AI Vision for smart national ID and passport data extraction.
                    </p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 block text-xs">Security & RBAC</span>
                    <p className="text-gray-600 text-[11px]">
                      Encrypted token authentication, 24/7 session auditing, role privilege validation.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mathematical Formulas & System Calculations */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-emerald-700" />
                  <span>{isRtl ? 'المعادلات الرياضية والخوارزميات البرمجية للنظام' : 'Mathematical Formulas & System Algorithms'}</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  
                  {/* Formula 1: VAT 15% */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">1. معادلة احتساب ضريبة القيمة المضافة (VAT 15%):</span>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-300 font-mono text-[11px] text-purple-950 font-bold">
                      Total = Base_Amount × 1.15
                    </div>
                    <p className="text-[11px] text-slate-600">
                      يتم احتساب الضريبة تلقائياً على كافة باقات الضيافة والخدمات الإضافية وتطبيقها في قيود الفواتير المعتمدة.
                    </p>
                  </div>

                  {/* Formula 2: Remaining Balance */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">2. معادلة المتبقي والتحصيل المالي:</span>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-300 font-mono text-[11px] text-purple-950 font-bold">
                      Remaining_Balance = Package_Price - Amount_Paid
                    </div>
                    <p className="text-[11px] text-slate-600">
                      تحديث فوري لنسب التحصيل (مسدد بالكامل / سداد جزئي / معلق) وإصدار إشعارات السداد الآلية.
                    </p>
                  </div>

                  {/* Formula 3: Occupancy Rates */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">3. معادلة الطاقة الاستيعابية وإشغال المخيمات:</span>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-300 font-mono text-[11px] text-purple-950 font-bold">
                      Occupancy_% = (Assigned_Pilgrims ÷ Total_Capacity) × 100
                    </div>
                    <p className="text-[11px] text-slate-600">
                      توزيع حصص الإعاشة وأماكن الإقامة بمشعر منى وعرفات وضمان عدم تجاوز الطاقة الاستيعابية المعتمدة.
                    </p>
                  </div>

                  {/* Formula 4: Google Sheets Live Formula */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">4. معادلة التغذية الحية في Google Sheets:</span>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-300 font-mono text-[11px] text-purple-950 font-bold">
                      =IMPORTDATA("{liveFeedUrl}")
                    </div>
                    <p className="text-[11px] text-slate-600">
                      تُوضع في أول خلية (A1) لاستقبال التحديثات من قاعدة البيانات سحابياً وبشكل دوري تلقائي.
                    </p>
                  </div>

                </div>
              </div>

              {/* Advanced Security & Performance Engineering */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-800" />
                  <span>{isRtl ? 'منظومة الأمان المتقدمة ومعايير الأداء المؤسسي' : 'Security Architecture & Performance Engineering'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                  
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                      <Lock className="w-4 h-4 text-emerald-700" />
                      <span>الحماية والتعقيم (XSS & Injection)</span>
                    </div>
                    <p className="text-[11px] text-emerald-800 leading-relaxed">
                      فلترة وتعقيم جميع حقول الإدخال والبحث وعزل أي محاولات لحقن نصوص برمجية خبيثة، مع التحقق الصارم من الهوية الوطنية (10 أرقام).
                    </p>
                  </div>

                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-blue-900 font-bold">
                      <Zap className="w-4 h-4 text-blue-700" />
                      <span>التحكم في معدل الطلبات (Rate Limiting)</span>
                    </div>
                    <p className="text-[11px] text-blue-800 leading-relaxed">
                      حماية واجهات API وقنوات الويب هوك والمزامنة مع أودو من محاولات الإغراق والطلبات المتكررة، مع إخفاء أرقام الهويات في شاشات العرض العامة.
                    </p>
                  </div>

                  <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-purple-900 font-bold">
                      <Cpu className="w-4 h-4 text-purple-700" />
                      <span>كفاءة الأداء (Debounce & Memoization)</span>
                    </div>
                    <p className="text-[11px] text-purple-800 leading-relaxed">
                      تأخير المعالجة في حقول البحث (Debounce) واستخدام التخزين المؤقت للعمليات الحسابية (useMemo) لتوفير أداء فائق وسريع لآلاف السجلات.
                    </p>
                  </div>

                </div>
              </div>

              {/* Developer Certificate & Copyright Card */}
              <div className="bg-gradient-to-br from-purple-900 to-[#714B67] text-white p-6 rounded-2xl shadow-md space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3 border-b border-white/20 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-purple-950 flex items-center justify-center font-black text-base shadow-md">
                      MH
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">Mostafa Hamed</h4>
                      <p className="text-xs text-amber-200 font-mono">Senior Systems Architect & Developer @TDM-Tech</p>
                    </div>
                  </div>

                  <div className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-mono font-bold">
                    Official Author & Maintainer
                  </div>
                </div>

                <div className="text-xs text-purple-100 leading-relaxed space-y-2">
                  <p>
                    {isRtl
                      ? 'تم تصميم وبناء هذه المنظومة السحابية المتقدمة بمعايير مؤسسية تلبي أرقى مستويات السرعة، الأمان، والتوافق التقني مع منصات الحج والعمرة والأنظمة الحكومية.'
                      : 'Engineered to deliver enterprise-grade performance, high reliability, and seamless compliance with Saudi Hajj & Umrah ministry standards.'}
                  </p>
                  <p className="font-mono text-amber-200 text-[11px]">
                    Copyright © 2026 Mostafa Hamed @TDM-Tech. All Rights Reserved.
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleCopyCopyright}
                    className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-purple-950 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-xs"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copiedDev ? (isRtl ? 'تم نسخ الحقوق!' : 'Copyright Copied!') : (isRtl ? 'نسخ إقرار حقوق الملكية' : 'Copy Copyright Statement')}</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* ===================== TAB 8: FAQ & TIPS ===================== */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              
              {/* FAQ 1 */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                <h5 className="font-bold text-xs text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#714B67]" />
                  <span>{isRtl ? 'كيف أربط النظام مع Google Sheets ليتحدث تلقائياً بدون تصدير يدوي؟' : 'How to auto-sync with Google Sheets?'}</span>
                </h5>
                <p className="text-[11px] text-gray-600 leading-relaxed pr-6">
                  {isRtl
                    ? 'افتح تبويب "دليل Google Sheets اللحظي" بهذا الدليل، وانسخ معادلة IMPORTDATA الموضحة هناك والصقها في أول خلية A1 في جدول جوجل شيت الجديد، وسيقوم الجدول بقراءة وتحديث بيانات الحجاج لحظياً.'
                    : 'Copy the IMPORTDATA formula from the Google Sheets guide tab and paste into cell A1 of a new Google Sheet.'}
                </p>
              </div>

              {/* FAQ 2 */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                <h5 className="font-bold text-xs text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#714B67]" />
                  <span>{isRtl ? 'أين أجد بيانات الحجاج المزامنة داخل حسابي في Odoo؟' : 'Where are synced pilgrims in my Odoo instance?'}</span>
                </h5>
                <p className="text-[11px] text-gray-600 leading-relaxed pr-6">
                  {isRtl
                    ? 'ستجد الحجاج داخل تطبيق "جهات الاتصال (Contacts)" وفي تطبيق "المبيعات ⬅️ العملاء" وفي "المحاسبة ⬅️ العملاء"، وتحتوي الملاحظات الداخلية لكل حاج على رقم المخيم والحافلة وتصريح الحج.'
                    : 'Inside Contacts, Sales -> Customers, and Invoicing -> Customers under table res.partner.'}
                </p>
              </div>

              {/* FAQ 3 */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                <h5 className="font-bold text-xs text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#714B67]" />
                  <span>{isRtl ? 'ماذا أفعل إذا كان ملف الإكسل يحتوي على أسماء أعمدة غير مطابقة؟' : 'What if my Excel columns have slightly different header names?'}</span>
                </h5>
                <p className="text-[11px] text-gray-600 leading-relaxed pr-6">
                  {isRtl
                    ? 'يقوم النظام تلقائياً بالتعرف على المرادفات الشائعة لأسماء الأعمدة (مثل: "الهوية", "الرقم القومي", "رقم الإقامة", "الجوال", "رقم الهاتف") ومطابقتها ذاتياً.'
                    : 'The smart mapper automatically identifies common column synonyms and maps them to the standard schema.'}
                </p>
              </div>

              {/* FAQ 4 */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                <h5 className="font-bold text-xs text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#714B67]" />
                  <span>{isRtl ? 'كيف أقوم بتغيير الصلاحيات لمستخدم معين أو حذفه؟' : 'How do I edit or delete a user account?'}</span>
                </h5>
                <p className="text-[11px] text-gray-600 leading-relaxed pr-6">
                  {isRtl
                    ? 'افتح نافذة "المستخدمين والصلاحيات" من الشريط العلوي، واضغط على زر "تعديل الصلاحيات" بجانب أي مستخدم لتغيير دوره أو اضغط على أيقونة الحذف لتأكيد حذفه فوراً.'
                    : 'Open "Users & RBAC" from the top navigation bar, click "Edit" on the target user card, or click Delete to remove the account.'}
                </p>
              </div>

            </div>
          )}

          {/* ===================== TAB 9: HIDDEN LIGHTWEIGHT AUDIT LOG (ADMIN ONLY) ===================== */}
          {activeTab === 'audit_log' && (
            <div className="space-y-5">
              
              {!isUserAdmin ? (
                <div className="p-8 text-center bg-red-50/80 rounded-2xl border border-red-200 space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-red-100 border border-red-300 flex items-center justify-center text-red-600 shadow-inner">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h4 className="text-base font-bold text-red-950">
                    {isRtl ? 'منطقة رقابة أمنية مشفرة - مخصصة لمدراء النظام فقط' : 'Restricted Security Audit Area - Admin Access Only'}
                  </h4>
                  <p className="text-xs text-red-700 max-w-lg mx-auto leading-relaxed">
                    {isRtl
                      ? 'يتم تسجيل وحفظ كافة العمليات الحساسة (الحذف الجماعي، مسح وتفريغ قاعدة البيانات، تشغيل المزامنة مع Odoo، واستقبال الحجوزات) تلقائياً في كائن تخزين محلي مشفر. هذا السجل متاح للمراجعة والتدقيق فقط لحسابات المدراء والمشرفين.'
                      : 'Sensitive operations are automatically captured and recorded into a secure local storage object. Only administrators and supervisors are authorized to inspect these logs.'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Top Banner with Storage Object Specs */}
                  <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-md space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400">
                          <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-white tracking-tight">
                              {isRtl ? 'سجل الرقابة وتتبع العمليات الحساسة (Audit Log System)' : 'Lightweight Security Audit Log System'}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                              LOCAL-ENCRYPTED
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {isRtl 
                              ? 'سجل خفيف يرصد عمليات الحذف الجماعي، مسح البيانات، ومزامنات أودو ونسك ويخزنها في كائن محلي آمن.' 
                              : 'Captures mass deletions, database wipes, and sync triggers into a secure local storage object.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                          Storage: <code className="text-amber-300 font-bold">tdm_secure_audit_logs_v1</code>
                        </span>
                      </div>
                    </div>

                    {/* KPI Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-slate-400 block">{isRtl ? 'إجمالي العمليات المسجلة' : 'Total Events'}</span>
                        <span className="text-base font-mono font-black text-white">{auditLogs.length}</span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-red-300 block">{isRtl ? 'عمليات الحذف والتفريغ' : 'Deletions'}</span>
                        <span className="text-base font-mono font-black text-red-400">
                          {auditLogs.filter(l => l.category === 'DELETE').length}
                        </span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-purple-300 block">{isRtl ? 'مزامنات أودو ونسك' : 'Sync Triggers'}</span>
                        <span className="text-base font-mono font-black text-purple-300">
                          {auditLogs.filter(l => l.category === 'SYNC').length}
                        </span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-amber-300 block">{isRtl ? 'العمليات الحرجة والعالية' : 'Critical/High'}</span>
                        <span className="text-base font-mono font-black text-amber-400">
                          {auditLogs.filter(l => l.severity === 'CRITICAL' || l.severity === 'HIGH').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Filters Toolbar */}
                  <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      
                      {/* Search Bar */}
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={auditSearch}
                          onChange={e => setAuditSearch(e.target.value)}
                          placeholder={isRtl ? 'بحث في تفاصيل العمليات، المستخدم، أو نوع الإجراء...' : 'Search logs by title, user, action...'}
                          className="w-full pl-3 pr-8 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#714B67] focus:outline-none"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={refreshAuditLogs}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold border border-gray-300 transition cursor-pointer"
                          title={isRtl ? 'تحديث السجلات' : 'Refresh'}
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{isRtl ? 'تحديث' : 'Refresh'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={exportAuditLogsJson}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-lg text-xs font-semibold border border-purple-200 transition cursor-pointer"
                          title={isRtl ? 'تصدير السجل بتنسيق JSON' : 'Export JSON'}
                        >
                          <Download className="w-3 h-3 text-purple-700" />
                          <span>JSON</span>
                        </button>

                        <button
                          type="button"
                          onClick={exportAuditLogsTxt}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-lg text-xs font-semibold border border-blue-200 transition cursor-pointer"
                          title={isRtl ? 'تصدير تقرير نصي TXT' : 'Export TXT'}
                        >
                          <FileText className="w-3 h-3 text-blue-700" />
                          <span>{isRtl ? 'تقرير نصي' : 'Report TXT'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsConfirmClearLogs(true)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-lg text-xs font-semibold border border-red-200 transition cursor-pointer"
                          title={isRtl ? 'تفريغ وتصفير السجل' : 'Clear Logs'}
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                          <span>{isRtl ? 'تفريغ السجل' : 'Clear'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100 text-xs">
                      <span className="text-gray-500 font-semibold text-[11px] flex items-center gap-1">
                        <Filter className="w-3 h-3" />
                        {isRtl ? 'مستوى الخطورة:' : 'Severity:'}
                      </span>
                      {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'INFO'] as const).map(sev => (
                        <button
                          key={sev}
                          type="button"
                          onClick={() => setFilterSeverity(sev)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            filterSeverity === sev
                              ? sev === 'CRITICAL' ? 'bg-red-800 text-white'
                                : sev === 'HIGH' ? 'bg-amber-600 text-white'
                                : sev === 'MEDIUM' ? 'bg-blue-600 text-white'
                                : sev === 'INFO' ? 'bg-slate-700 text-white'
                                : 'bg-[#714B67] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {sev === 'ALL' ? (isRtl ? 'الكل' : 'All') : sev}
                        </button>
                      ))}

                      <div className="h-3 w-px bg-gray-300 mx-1 hidden sm:block"></div>

                      <span className="text-gray-500 font-semibold text-[11px] flex items-center gap-1">
                        <ListFilter className="w-3 h-3" />
                        {isRtl ? 'النوع:' : 'Category:'}
                      </span>
                      {(['ALL', 'DELETE', 'SYNC', 'IMPORT', 'ADMIN'] as const).map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setFilterCategory(cat)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            filterCategory === cat
                              ? 'bg-slate-900 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {cat === 'ALL' ? (isRtl ? 'الكل' : 'All')
                            : cat === 'DELETE' ? (isRtl ? 'حذف' : 'Delete')
                            : cat === 'SYNC' ? (isRtl ? 'مزامنة' : 'Sync')
                            : cat === 'IMPORT' ? (isRtl ? 'استيراد' : 'Import')
                            : (isRtl ? 'إدارة' : 'Admin')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Safety Confirmation Dialog for Clearing Logs */}
                  {isConfirmClearLogs && (
                    <div className="p-4 rounded-xl bg-red-950 text-white border border-red-800 shadow-lg animate-in fade-in duration-150 space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="w-5 h-5 text-red-400" />
                        <h5 className="font-bold text-xs">
                          {isRtl ? 'تأكيد تفريغ وتصفير سجل الرقابة والأمان' : 'Confirm Clearing Audit Logs'}
                        </h5>
                      </div>
                      <p className="text-[11px] text-red-200">
                        {isRtl
                          ? 'هل أنت متأكد من رغبتك في تفريغ السجل بالكامل؟ سيتم مسح الأحداث الحالية وتدوين عملية تفريغ جديدة باسم المستخدم الحالي.'
                          : 'Are you sure you want to clear all audit logs? This action will replace the log with a log-wipe audit event.'}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            clearAuditLogs(currentUser?.name || 'admin');
                            refreshAuditLogs();
                            setIsConfirmClearLogs(false);
                          }}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                        >
                          {isRtl ? 'نعم، تفريغ السجل' : 'Yes, Clear'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsConfirmClearLogs(false)}
                          className="px-3 py-1 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          {isRtl ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Audit Logs Stream */}
                  <div className="space-y-2">
                    {auditLogs
                      .filter(log => {
                        if (filterSeverity !== 'ALL' && log.severity !== filterSeverity) return false;
                        if (filterCategory !== 'ALL' && log.category !== filterCategory) return false;
                        if (auditSearch.trim()) {
                          const query = auditSearch.toLowerCase();
                          const matchTitle = log.titleAr?.toLowerCase().includes(query) || log.titleEn?.toLowerCase().includes(query);
                          const matchUser = log.performedBy?.toLowerCase().includes(query);
                          const matchAction = log.action?.toLowerCase().includes(query);
                          const matchDetails = JSON.stringify(log.details || {}).toLowerCase().includes(query);
                          return matchTitle || matchUser || matchAction || matchDetails;
                        }
                        return true;
                      })
                      .map((log) => {
                        const isExpanded = expandedLogId === log.id;
                        return (
                          <div
                            key={log.id}
                            className={`rounded-xl border transition p-3 text-xs ${
                              log.severity === 'CRITICAL'
                                ? 'bg-red-50/60 border-red-200 hover:border-red-300'
                                : log.severity === 'HIGH'
                                ? 'bg-amber-50/60 border-amber-200 hover:border-amber-300'
                                : log.severity === 'MEDIUM'
                                ? 'bg-blue-50/50 border-blue-200 hover:border-blue-300'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              
                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Severity Badge */}
                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider ${
                                  log.severity === 'CRITICAL' ? 'bg-red-800 text-white'
                                  : log.severity === 'HIGH' ? 'bg-amber-600 text-white'
                                  : log.severity === 'MEDIUM' ? 'bg-blue-700 text-white'
                                  : 'bg-slate-700 text-white'
                                }`}>
                                  {log.severity}
                                </span>

                                {/* Action Tag */}
                                <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800 font-mono font-semibold text-[10px] border border-gray-300">
                                  {log.action}
                                </span>

                                {/* Status */}
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  log.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : log.status === 'FAILED' ? 'bg-red-100 text-red-800 border border-red-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}>
                                  {log.status}
                                </span>

                                {/* Title */}
                                <span className="font-bold text-gray-900">
                                  {isRtl ? log.titleAr : log.titleEn}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-500 text-[11px]">
                                {/* Timestamp */}
                                <span className="font-mono text-gray-600">
                                  {new Date(log.timestamp).toLocaleString(isRtl ? 'ar-SA' : 'en-US', {
                                    year: 'numeric',
                                    month: '2-digit',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                  })}
                                </span>

                                <span className="text-gray-300">•</span>

                                {/* Performed By */}
                                <span className="font-semibold text-gray-700">
                                  {log.performedBy} ({log.userRole || 'admin'})
                                </span>

                                <button
                                  type="button"
                                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                  className="p-1 text-gray-400 hover:text-gray-700 rounded transition cursor-pointer"
                                  title={isRtl ? 'عرض التفاصيل' : 'Details'}
                                >
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>

                            {/* Expandable Technical Details */}
                            {isExpanded && (
                              <div className="mt-2.5 pt-2.5 border-t border-gray-200/80 space-y-1.5 animate-in fade-in duration-100">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-200">
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'معرف العملية:' : 'Log ID:'}</span>{' '}
                                    <code className="font-mono text-purple-700">{log.id}</code>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'المصدر / النطاق:' : 'Origin:'}</span>{' '}
                                    <code className="font-mono text-gray-800">{log.ipOrOrigin || 'Client Session'}</code>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'التصنيف:' : 'Category:'}</span>{' '}
                                    <span className="font-semibold text-slate-800">{log.category}</span>
                                  </div>
                                </div>

                                {log.details && Object.keys(log.details).length > 0 && (
                                  <div>
                                    <span className="text-[10px] font-bold text-gray-500 block mb-1">
                                      {isRtl ? 'البيانات والمعاملات المسجلة (Payload):' : 'Logged Payload Details:'}
                                    </span>
                                    <pre className="p-2 bg-slate-900 text-emerald-300 rounded-lg font-mono text-[11px] overflow-x-auto max-h-40">
                                      {JSON.stringify(log.details, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                    {auditLogs.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-xl border border-gray-200 text-gray-500 space-y-2">
                        <CheckCircle2 className="w-8 h-8 mx-auto text-gray-300" />
                        <p className="text-xs font-semibold">
                          {isRtl ? 'لا توجد أي عمليات حساسة مسجلة في التخزين المحلي حتى الآن.' : 'No audit log entries recorded yet.'}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {isRtl ? 'عند تنفيذ أي عملية حذف جماعي أو مزامنة مع أودو أو نسك ستظهر السجلات هنا تلقائياً.' : 'Mass deletions and sync triggers will appear here automatically.'}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

            </div>
          )}

        </div>

        {/* 4. Modal Footer with Copyright and Quick Actions */}
        <div className="px-6 py-3.5 bg-gray-100 dark:bg-[#1a233a] border-t border-gray-200 dark:border-[#263352] flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-mono text-[11px]">
              © 2026 Mostafa Hamed @TDM-Tech • Domestic Hajj Hub
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-[#714B67] hover:bg-[#5a3c52] dark:bg-purple-800 dark:hover:bg-purple-900 text-white rounded-lg font-bold transition cursor-pointer shadow-2xs"
            >
              {isRtl ? 'إغلاق الدليل' : 'Close Guide'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
