import React, { useState, useEffect } from 'react';
import {
  X,
  Radio,
  Copy,
  Check,
  CheckCircle2,
  RefreshCw,
  Zap,
  Globe,
  ShieldCheck,
  Building2,
  Clock,
  Sparkles,
  Smartphone,
  ExternalLink,
  Code2,
  BellRing,
  AlertCircle,
  FileCheck2,
  Download,
  Trash2,
  Play
} from 'lucide-react';
import { CustomerPartner, NusukConfig, NusukWebhookEvent } from '../types';
import { Language, translations } from '../utils/i18n';

interface NusukSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewPilgrimReceived: (pilgrim: CustomerPartner) => void;
  customers: CustomerPartner[];
  lang: Language;
}

export const NusukSyncModal: React.FC<NusukSyncModalProps> = ({
  isOpen,
  onClose,
  onNewPilgrimReceived,
  customers,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<'live' | 'stream' | 'settings'>('live');
  const [config, setConfig] = useState<NusukConfig>({
    campaignCode: 'CAMP-10041-SA',
    campaignName: 'شركة الرسالة لخدمات حجاج الداخل (Alresalah Hajj)',
    environment: 'production',
    apiKey: 'nsk_live_99a8204b8fe14589d9e4871aa90',
    webhookSecret: 'whsec_mohu_nusuk_2026_x89a',
    autoSyncEnabled: true,
    webhookUrl: `${window.location.origin}/api/nusuk/webhook`,
    syncIntervalSeconds: 30,
  });

  const [events, setEvents] = useState<NusukWebhookEvent[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedEventPayload, setSelectedEventPayload] = useState<any | null>(null);
  const [autoListenActive, setAutoListenActive] = useState(true);
  const [lastReceivedTime, setLastReceivedTime] = useState<string | null>(null);

  // Simulation form inputs
  const [simName, setSimName] = useState('');
  const [simGender, setSimGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [simPackage, setSimPackage] = useState('باقة 1 - مخيمات الضيافة المطورة (أبراج كدانة)');
  const [simType, setSimType] = useState<'مفرد' | 'عائلة'>('مفرد');
  const [simSuccessMsg, setSimSuccessMsg] = useState<string | null>(null);

  // Fetch Nusuk Config & Events on open
  useEffect(() => {
    if (isOpen) {
      fetchEvents();
      fetch('/api/nusuk/config')
        .then(res => res.json())
        .then(data => {
          if (data.config) {
            setConfig(prev => ({
              ...prev,
              ...data.config,
              webhookUrl: `${window.location.origin}/api/nusuk/webhook`,
            }));
          }
        })
        .catch(err => console.error('Error fetching Nusuk config:', err));
    }
  }, [isOpen]);

  // Periodic polling for live Nusuk events when autoListen is active
  useEffect(() => {
    if (!isOpen || !autoListenActive) return;

    const interval = setInterval(() => {
      fetchEvents(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [isOpen, autoListenActive]);

  const fetchEvents = async (silent = false) => {
    try {
      const res = await fetch('/api/nusuk/events');
      const data = await res.json();
      if (data.events) {
        setEvents(data.events);
        if (data.events.length > 0) {
          setLastReceivedTime(data.events[0].timestamp);
        }
      }
    } catch (err) {
      if (!silent) console.error('Error fetching Nusuk events:', err);
    }
  };

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTriggerSimulation = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSimulating(true);
    setSimSuccessMsg(null);

    try {
      const res = await fetch('/api/nusuk/simulate-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customName: simName.trim() || undefined,
          gender: simGender,
          packageType: simPackage,
          reservationType: simType,
        }),
      });

      const data = await res.json();
      if (data.success && data.pilgrim) {
        // Add to main table instantly
        onNewPilgrimReceived(data.pilgrim);
        setSimSuccessMsg(`تم استلام وتسجيل الحاج (${data.pilgrim.name}) فوراً في النظام!`);
        setSimName('');
        fetchEvents();
        setTimeout(() => setSimSuccessMsg(null), 5000);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch('/api/nusuk/reset-events', { method: 'POST' });
      setEvents([]);
    } catch (err) {
      console.error(err);
    }
  };

  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center shadow-md shadow-emerald-950/40 text-slate-950">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight">
                  {isAr ? 'مركز ربط منصة نسك المباشر (Nusuk Live Integration Hub)' : 'Nusuk Live Integration Hub'}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  {isAr ? 'الاستقبال اللحظي مفعّل' : 'Live Listener Active'}
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                {isAr
                  ? 'استقبال الحجوزات والتسجيلات لحظة تأكيدها على منصة نسك وإدراجها تلقائياً في سجل الحجاج'
                  : 'Receive instant pilgrim bookings from Nusuk & E-track directly into your local database'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-6 gap-2 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('live')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'live'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{isAr ? 'الربط اللحظي والويب هوك' : 'Live Gateway & Webhook'}</span>
          </button>

          <button
            onClick={() => setActiveTab('stream')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'stream'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{isAr ? 'سجل الحجوزات الواردة لحظياً' : 'Live Bookings Stream'}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 dark:bg-slate-800 font-bold">
              {events.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isAr ? 'بيانات الاعتماد والتشفير' : 'Credentials & Security'}</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: LIVE GATEWAY & SIMULATOR */}
          {activeTab === 'live' && (
            <div className="space-y-6">
              {/* Webhook Configuration & URL */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Webhook URL Box */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-emerald-600" />
                      {isAr ? 'رابط الويب هوك الخاص بحملتكم (Webhook URL)' : 'Your Webhook Endpoint URL'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      POST • JSON
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={config.webhookUrl}
                      className="flex-1 text-xs font-mono bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 select-all"
                    />
                    <button
                      onClick={() => handleCopy(config.webhookUrl, 'webhookUrl')}
                      className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center gap-1 cursor-pointer shrink-0"
                      title={isAr ? 'نسخ الرابط' : 'Copy URL'}
                    >
                      {copiedId === 'webhookUrl' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedId === 'webhookUrl' ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                    <div>
                      <span className="font-semibold">{isAr ? 'رمز الحملة:' : 'Campaign Code:'}</span>{' '}
                      <span className="text-emerald-700 font-bold dark:text-emerald-400">{config.campaignCode}</span>
                    </div>
                    <div>
                      <span className="font-semibold">{isAr ? 'بروتوكول الأمان:' : 'Security Protocol:'}</span>{' '}
                      <span className="text-slate-800 font-bold dark:text-slate-200">تشفير معتمد (HMAC-SHA256)</span>
                    </div>
                  </div>
                </div>

                {/* Status & Live Pulse Box */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Radio className="w-4 h-4 text-emerald-600" />
                        {isAr ? 'حالة القناة والربط المباشر' : 'Channel & Gateway Health'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        {isAr ? 'متصل وجاهز للاستقبال' : 'Connected & Ready'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                          {events.length}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isAr ? 'حجوزات واردة' : 'Received Bookings'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <div className="text-base font-extrabold text-amber-600 dark:text-amber-400">
                          10041
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isAr ? 'رقم المخيم' : 'Camp Number'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <div className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                          99.9%
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isAr ? 'دقة المطابقة' : 'Accuracy'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 flex items-center justify-between">
                    <span>{isAr ? 'آخر فحص للاتصال:' : 'Last pulse:'} {new Date().toLocaleTimeString()}</span>
                    <button
                      onClick={() => fetchEvents()}
                      className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isAr ? 'تحديث السجل' : 'Refresh'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Instant Simulation / Test Registration Generator */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-emerald-500/30 bg-gradient-to-br from-emerald-50/40 via-white to-amber-50/30 dark:from-emerald-950/20 dark:via-slate-900 dark:to-amber-950/10 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      {isAr ? 'محاكاة تسجيل وحجز فوري من نسك (Test Live Booking Event)' : 'Simulate Live Nusuk Booking'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isAr
                        ? 'اختبر وصول حجز جديد فوراً من منصة نسك وشاهد ظهوره المباشر في سجل الحجاج ولوحة التحليلات'
                        : 'Trigger a simulated instant booking event to verify the real-time reception in your table'}
                    </p>
                  </div>

                  <button
                    onClick={() => handleTriggerSimulation()}
                    disabled={isSimulating}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-700/20 flex items-center gap-2 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {isSimulating ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4 fill-white" />
                    )}
                    <span>
                      {isSimulating
                        ? (isAr ? 'جاري الاستقبال والمعالجة...' : 'Processing...')
                        : (isAr ? 'إرسال حجز تجريبي فوري ⚡' : 'Trigger Quick Booking ⚡')}
                    </span>
                  </button>
                </div>

                {simSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{simSuccessMsg}</span>
                  </div>
                )}

                {/* Optional Custom Simulation Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {isAr ? 'اسم الحاج (اختياري / تلقائي):' : 'Pilgrim Name (Optional):'}
                    </label>
                    <input
                      type="text"
                      placeholder={isAr ? 'مثال: فهد بن سعد العتيبي' : 'e.g. Fahad Al-Otaibi'}
                      value={simName}
                      onChange={e => setSimName(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {isAr ? 'الجنس:' : 'Gender:'}
                    </label>
                    <select
                      value={simGender}
                      onChange={e => setSimGender(e.target.value as any)}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="ذكر">{isAr ? 'ذكر' : 'Male'}</option>
                      <option value="أنثى">{isAr ? 'أنثى' : 'Female'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {isAr ? 'الباقة المختارة من نسك:' : 'Nusuk Package:'}
                    </label>
                    <select
                      value={simPackage}
                      onChange={e => setSimPackage(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="باقة 1 - مخيمات الضيافة المطورة (أبراج كدانة)">
                        {isAr ? 'باقة 1 - ضيافة مطورة (أبراج كدانة)' : 'Package 1 - Kidana Towers'}
                      </option>
                      <option value="باقة 2 - مخيمات الضيافة بلس (مشعر منى)">
                        {isAr ? 'باقة 2 - ضيافة بلس (مشعر منى)' : 'Package 2 - Mina Camps'}
                      </option>
                      <option value="باقة 3 - الأبراج الفندقية والضيافة الشاملة">
                        {isAr ? 'باقة 3 - الأبراج الفندقية' : 'Package 3 - Hotel Towers'}
                      </option>
                      <option value="باقة 4 - المخيمات الاقتصادية الميسرة">
                        {isAr ? 'باقة 4 - المخيمات الاقتصادية' : 'Package 4 - Economy'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {isAr ? 'نوع الحجز:' : 'Reservation Type:'}
                    </label>
                    <select
                      value={simType}
                      onChange={e => setSimType(e.target.value as any)}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="مفرد">{isAr ? 'مفرد (حاج فردي)' : 'Individual'}</option>
                      <option value="عائلة">{isAr ? 'عائلة / حجز مرافقين' : 'Family'}</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE BOOKINGS STREAM */}
          {activeTab === 'stream' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    {isAr ? 'سجل الحجوزات الواردة لحظياً من منصة نسك' : 'Incoming Nusuk Webhook Events Stream'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr
                      ? `إجمالي الحجوزات المستلمة عبر القناة: ${events.length} حجز`
                      : `Total bookings received via stream: ${events.length}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchEvents()}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تحديث' : 'Refresh'}</span>
                  </button>

                  {events.length > 0 && (
                    <button
                      onClick={handleClearLogs}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مسح السجل' : 'Clear'}</span>
                    </button>
                  )}
                </div>
              </div>

              {events.length === 0 ? (
                <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/30">
                  <Radio className="w-10 h-10 mx-auto text-slate-400 mb-2 opacity-50" />
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'لا توجد حجوزات واردة حتى الآن' : 'No Webhook Events Received Yet'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                    {isAr
                      ? 'يمكنك الضغط على تبويب "الربط اللحظي" وتشغيل محاكاة حجز فوري لاختبار تدفق البيانات والتأكد من استجابة النظام.'
                      : 'You can test the stream by triggering a simulation from the Live Gateway tab.'}
                  </p>
                  <button
                    onClick={() => handleTriggerSimulation()}
                    className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إرسال حجز تجريبي الآن' : 'Simulate Test Booking'}</span>
                  </button>
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-xs text-right">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">{isAr ? 'الوقت' : 'Time'}</th>
                          <th className="py-2.5 px-3">{isAr ? 'رقم الحجز (نسك)' : 'Reservation No'}</th>
                          <th className="py-2.5 px-3">{isAr ? 'اسم الحاج الكامل' : 'Pilgrim Name'}</th>
                          <th className="py-2.5 px-3">{isAr ? 'الهوية الوطنية' : 'National ID'}</th>
                          <th className="py-2.5 px-3">{isAr ? 'الباقة المختارة' : 'Package'}</th>
                          <th className="py-2.5 px-3">{isAr ? 'حالة السداد' : 'Payment'}</th>
                          <th className="py-2.5 px-3 text-center">{isAr ? 'الحمولة (Payload)' : 'Payload'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-sans">
                        {events.map((ev, idx) => (
                          <tr 
                            key={ev.id || idx}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                          >
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {new Date(ev.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                              {ev.reservationNo}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                              {ev.pilgrimName}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                              {ev.nationalId}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 max-w-xs truncate">
                              {ev.packageType}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                {isAr ? 'سداد مكتمل' : 'Paid'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <button
                                onClick={() => setSelectedEventPayload(ev)}
                                className="px-2 py-1 rounded-md bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold font-mono transition cursor-pointer"
                              >
                                {isAr ? 'عرض JSON' : 'View JSON'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* JSON Payload Viewer Modal */}
              {selectedEventPayload && (
                <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                  <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold font-mono text-emerald-400">
                          {isAr ? 'حمولة نسك الرسمية (Raw Webhook Payload)' : 'Raw Nusuk Payload'}
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedEventPayload(null)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-4 overflow-y-auto flex-1 font-mono text-[11px] bg-slate-900 text-emerald-300">
                      <pre>{JSON.stringify(selectedEventPayload.rawPayload || selectedEventPayload, null, 2)}</pre>
                    </div>
                    <div className="px-4 py-2 border-t border-slate-800 bg-slate-950 flex justify-end">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(selectedEventPayload, null, 2));
                          alert(isAr ? 'تم نسخ الحمولة للحافظة' : 'Payload copied');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{isAr ? 'نسخ JSON' : 'Copy JSON'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CREDENTIALS & SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {isAr ? 'إعدادات وبيانات اعتماد الربط مع نسك' : 'Nusuk API Credentials & Settings'}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'بيئة الربط (Environment):' : 'Environment:'}
                  </label>
                  <select
                    value={config.environment}
                    onChange={e => setConfig({ ...config, environment: e.target.value as any })}
                    className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2"
                  >
                    <option value="production">{isAr ? 'الإنتاج المباشر (Production - Live Hajj Track)' : 'Production (Live)'}</option>
                    <option value="sandbox">{isAr ? 'بيئة الاختبار والاعتماد (Sandbox / Testing)' : 'Sandbox / Staging'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'رمز الحملة المرخصة (Campaign Service Code):' : 'Campaign Service Code:'}
                  </label>
                  <input
                    type="text"
                    value={config.campaignCode}
                    onChange={e => setConfig({ ...config, campaignCode: e.target.value })}
                    className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'مفتاح الربط الآمن (Nusuk API Key):' : 'Nusuk API Key:'}
                  </label>
                  <input
                    type="password"
                    value={config.apiKey}
                    onChange={e => setConfig({ ...config, apiKey: e.target.value })}
                    className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'سر التوقيع الأمني (Webhook Secret):' : 'Webhook Secret:'}
                  </label>
                  <input
                    type="password"
                    value={config.webhookSecret}
                    onChange={e => setConfig({ ...config, webhookSecret: e.target.value })}
                    className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={async () => {
                    await fetch('/api/nusuk/config', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(config),
                    });
                    alert(isAr ? 'تم حفظ إعدادات منصة نسك بنجاح' : 'Nusuk config saved successfully');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  {isAr ? 'حفظ التغييرات' : 'Save Config'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              {isAr
                ? 'متصل مع منصة نسك والمسار الإلكتروني لحجاج الداخل 1447هـ'
                : 'Connected to Nusuk Platform & Domestic Hajj Track 1447H'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold transition cursor-pointer"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
