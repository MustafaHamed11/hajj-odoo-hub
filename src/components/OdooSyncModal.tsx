import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  Server, 
  Upload, 
  Info,
  Copy,
  FileSpreadsheet,
  Zap,
  CheckCircle2,
  ExternalLink,
  MapPin,
  FileText,
  TableProperties
} from 'lucide-react';
import { CustomerPartner, OdooConnectionConfig } from '../types';
import { logAuditEvent } from '../utils/security';

interface OdooSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: OdooConnectionConfig;
  onSaveConfig: (cfg: OdooConnectionConfig) => void;
  customers: CustomerPartner[];
  onCustomersSynced: (updatedCustomers: CustomerPartner[]) => void;
}

export const OdooSyncModal: React.FC<OdooSyncModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  customers,
  onCustomersSynced,
}) => {
  const [formData, setFormData] = useState<OdooConnectionConfig>({ ...config });
  const [isTesting, setIsTesting] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [syncSummary, setSyncSummary] = useState<{ created: number; errors: string[] } | null>(null);
  const [copiedFeed, setCopiedFeed] = useState(false);
  const [copiedFormula, setCopiedFormula] = useState(false);
  const [activeTab, setActiveTab] = useState<'google_sheets' | 'odoo_db'>('google_sheets');

  if (!isOpen) return null;

  const liveFeedUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/api/odoo/live-feed.csv` 
    : '/api/odoo/live-feed.csv';

  const googleSheetsFormula = `=IMPORTDATA("${liveFeedUrl}")`;

  const handleCopyFeed = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(liveFeedUrl);
      setCopiedFeed(true);
      setTimeout(() => setCopiedFeed(false), 2500);
    }
  };

  const handleCopyFormula = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(googleSheetsFormula);
      setCopiedFormula(true);
      setTimeout(() => setCopiedFormula(false), 2500);
    }
  };

  const handleTestConnection = async () => {
    try {
      setIsTesting(true);
      setTestResult(null);

      const res = await fetch('/api/odoo/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, message: data.message || `تم الاتصال بنجاح بقاعدة بيانات أودو (User ID: ${data.uid})` });
        const updatedConfig: OdooConnectionConfig = { 
          ...formData, 
          isConnected: true, 
          lastSync: new Date().toISOString(),
          lastConnectedAt: new Date().toISOString(),
        };
        setFormData(updatedConfig);
        onSaveConfig(updatedConfig);

        logAuditEvent({
          action: 'ODOO_CONFIG_CHANGE',
          category: 'SYNC',
          severity: 'INFO',
          titleAr: 'نجاح اختبار اتصال خادم أودو (Odoo XML-RPC Test)',
          titleEn: 'Odoo XML-RPC connection test succeeded',
          performedBy: 'admin',
          userRole: 'admin',
          details: { url: formData.url, db: formData.db, uid: data.uid },
          status: 'SUCCESS',
        });
      } else {
        setTestResult({ success: false, message: data.error || 'فشل الاتصال: يرجى التحقق من اسم قاعدة البيانات، البريد الإلكتروني، ومفتاح API Key.' });

        logAuditEvent({
          action: 'ODOO_CONFIG_CHANGE',
          category: 'SYNC',
          severity: 'HIGH',
          titleAr: 'فشل اختبار اتصال خادم أودو (Odoo XML-RPC Test)',
          titleEn: 'Odoo XML-RPC connection test failed',
          performedBy: 'admin',
          userRole: 'admin',
          details: { url: formData.url, db: formData.db, error: data.error },
          status: 'FAILED',
        });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'خطأ في الشبكة أثناء الاتصال بسيرفر أودو' });
      logAuditEvent({
        action: 'ODOO_CONFIG_CHANGE',
        category: 'SYNC',
        severity: 'HIGH',
        titleAr: 'خطأ شبكة أثناء اختبار اتصال خادم أودو',
        titleEn: 'Network error during Odoo connection test',
        performedBy: 'admin',
        userRole: 'admin',
        details: { error: err.message },
        status: 'FAILED',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handlePushToOdoo = async () => {
    try {
      setIsPushing(true);
      setSyncSummary(null);

      const res = await fetch('/api/odoo/push-customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: formData,
          customers,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSyncSummary({
          created: data.createdCount || customers.length,
          errors: [],
        });

        const updated = customers.map(c => ({
          ...c,
          status: 'synced' as const,
          synced_to_odoo_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));
        onCustomersSynced(updated);

        logAuditEvent({
          action: 'ODOO_SYNC_TRIGGER',
          category: 'SYNC',
          severity: 'HIGH',
          titleAr: `تشغيل مزامنة يدوية مع أودو (${customers.length} سجل)`,
          titleEn: `Manual Odoo push triggered (${customers.length} records)`,
          performedBy: 'admin',
          userRole: 'admin',
          details: {
            url: formData.url,
            db: formData.db,
            recordsPushed: customers.length,
            createdCount: data.createdCount,
          },
          status: 'SUCCESS',
        });
      } else {
        setSyncSummary({
          created: 0,
          errors: [data.error || 'فشل طلب المزامنة. تأكد من أن حساب أودو لديه صلاحية إنشاء جهات الاتصال (res.partner).'],
        });

        logAuditEvent({
          action: 'ODOO_SYNC_TRIGGER',
          category: 'SYNC',
          severity: 'HIGH',
          titleAr: 'فشل المزامنة اليدوية مع أودو',
          titleEn: 'Manual Odoo push failed',
          performedBy: 'admin',
          userRole: 'admin',
          details: { url: formData.url, db: formData.db, error: data.error },
          status: 'FAILED',
        });
      }
    } catch (err: any) {
      setSyncSummary({
        created: 0,
        errors: [err.message || 'خطأ في عملية المزامنة'],
      });
      logAuditEvent({
        action: 'ODOO_SYNC_TRIGGER',
        category: 'SYNC',
        severity: 'HIGH',
        titleAr: 'خطأ استثنائي أثناء مزامنة أودو',
        titleEn: 'Exception error during Odoo sync push',
        performedBy: 'admin',
        userRole: 'admin',
        details: { error: err.message },
        status: 'FAILED',
      });
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans text-gray-900 dark:text-gray-100">
      <div className="bg-white dark:bg-[#131b2e] rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#714B67] to-[#4a2e43] dark:from-[#4a2e43] dark:to-[#2b1727] text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/10 backdrop-blur-xs border border-white/20">
              <Database className="w-5 h-5 text-purple-200" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>الربط مع Google Sheets وقاعدة بيانات Odoo</span>
              </h2>
              <p className="text-[11px] text-purple-200">
                المزامنة الحية اللحظية مع جوجل شيت وتحديد مكان الحجاج في نظام أودو
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-[#263352] bg-gray-50 dark:bg-[#1a233a] px-5 pt-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('google_sheets')}
            className={`flex items-center gap-1.5 py-2.5 px-3.5 font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'google_sheets'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-[#131b2e] rounded-t-lg shadow-2xs'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>ربط Google Sheets المباشر (تحديث لحظي)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('odoo_db')}
            className={`flex items-center gap-1.5 py-2.5 px-3.5 font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'odoo_db'
                ? 'border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300 bg-white dark:bg-[#131b2e] rounded-t-lg shadow-2xs'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            <Server className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
            <span>إعدادات قاعدة أودو (XML-RPC)</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs bg-white dark:bg-[#131b2e]">
          
          {/* TAB 1: GOOGLE SHEETS LIVE SYNC */}
          {activeTab === 'google_sheets' && (
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-green-950/30 rounded-xl border border-emerald-300 dark:border-emerald-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                    <h3 className="font-bold text-emerald-950 dark:text-emerald-200 text-sm">
                      المزامنة اللحظية مع Google Sheets
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-2xs">
                    تغذية سحابية مباشرة
                  </span>
                </div>

                {/* Live URL */}
                <div className="bg-white dark:bg-[#1a233a] p-3.5 rounded-lg border border-emerald-300 dark:border-emerald-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-950 dark:text-emerald-200">
                    <span>رابط التغذية الحي والمباشر لجدول البيانات:</span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400">محدث لحظياً</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={liveFeedUrl}
                      className="flex-1 px-3 py-2 bg-emerald-50/50 dark:bg-[#131b2e] border border-emerald-300 dark:border-[#2b395b] rounded font-mono text-emerald-900 dark:text-emerald-200 font-bold select-all text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleCopyFeed}
                      className={`flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded shadow-xs transition shrink-0 cursor-pointer ${
                        copiedFeed 
                          ? 'bg-emerald-700 text-white' 
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {copiedFeed ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedFeed ? 'تم نسخ الرابط!' : 'نسخ رابط التغذية'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                    * يمكنك الاطلاع على تفاصيل المعادلات الرياضية وطريقة الدمج التلقائي الكامل في دليل المستخدم والملف التعريفي.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ODOO DATABASE CREDENTIALS & PUSH */}
          {activeTab === 'odoo_db' && (
            <div className="space-y-4">
              
              {/* Connection status banner */}
              <div className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                formData.isConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${formData.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                  <span className="font-bold">
                    {formData.isConnected 
                      ? `متصل بقاعدة أودو: ${formData.db} (${formData.url})` 
                      : 'غير متصل حالياً (املأ بيانات الربط أدناه)'}
                  </span>
                </div>
                {formData.lastSync && (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                    آخر مزامنة: {new Date(formData.lastSync).toLocaleTimeString()}
                  </span>
                )}
              </div>

              {/* Form fields */}
              <div className="space-y-3 bg-gray-50/70 dark:bg-[#1a233a] p-3.5 rounded-lg border border-gray-200 dark:border-[#263352]">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 text-xs flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                  <span>بيانات ربط قاعدة بيانات أودو (Odoo Database Credentials)</span>
                </h3>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    رابط خادم أودو (Odoo Instance URL)
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={e => {
                      const val = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        url: val,
                        db: (!prev.db || prev.db === 'alresalahajj') && val.includes('.odoo.com')
                          ? val.replace(/^https?:\/\//, '').replace(/\.odoo\.com.*$/, '')
                          : prev.db,
                      }));
                    }}
                    placeholder="https://mycompany.odoo.com أو http://localhost:8069"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#131b2e] text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-[#714B67]/30 focus:border-[#714B67] text-xs font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      اسم قاعدة البيانات (Database Name)
                    </label>
                    <input
                      type="text"
                      value={formData.db}
                      onChange={e => setFormData({ ...formData, db: e.target.value })}
                      placeholder="مثال: alresalahajj"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#131b2e] text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-[#714B67]/30 focus:border-[#714B67] text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      بريد تسجيل دخول أودو (Login Email)
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={e => setFormData({ ...formData, username: e.target.value })}
                      placeholder="admin@mycompany.com"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#131b2e] text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-[#714B67]/30 focus:border-[#714B67] text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    مفتاح API Key أو كلمة المرور (في أودو: الملف الشخصي ← أمان الحساب ← مفاتيح API)
                  </label>
                  <input
                    type="password"
                    value={formData.apiKey}
                    onChange={e => setFormData({ ...formData, apiKey: e.target.value })}
                    placeholder="أدخل مفتاح الـ API المكون من 40 حرفاً أو كلمة مرور الحساب"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#131b2e] text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-[#714B67]/30 focus:border-[#714B67] text-xs font-mono"
                  />
                </div>

                {/* Auto-Sync Toggle Option */}
                <div className="pt-2 border-t border-gray-200 dark:border-[#263352] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className={`w-4 h-4 ${formData.autoSyncToOdoo ? 'text-amber-500' : 'text-gray-400'}`} />
                    <div>
                      <span className="font-bold text-gray-800 dark:text-gray-200 text-[11px]">المزامنة التلقائية اللحظية (Auto-Sync)</span>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">إرسال كل حاج جديد أو معدل تلقائياً إلى Odoo في الخلفية دون الحاجة للضغط يدوياً</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.autoSyncToOdoo || false}
                      onChange={e => setFormData({ ...formData, autoSyncToOdoo: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#714B67] dark:peer-checked:bg-purple-700"></div>
                  </label>
                </div>
              </div>

              {/* Test connection & Push buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting || !formData.url || !formData.db}
                  className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-[#1a233a] hover:bg-gray-200 dark:hover:bg-[#232f4c] text-gray-800 dark:text-gray-200 text-xs font-bold rounded-lg border border-gray-300 dark:border-[#263352] transition disabled:opacity-50 cursor-pointer"
                >
                  {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5" />}
                  <span>اختبار الاتصال بـ Odoo</span>
                </button>

                <button
                  type="button"
                  onClick={handlePushToOdoo}
                  disabled={isPushing || customers.length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#714B67] hover:bg-[#5a3c52] dark:bg-purple-800 dark:hover:bg-purple-900 text-white text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-50 cursor-pointer"
                >
                  {isPushing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>مزامنة كافة الحجاج ({customers.length}) الآن إلى Odoo</span>
                </button>
              </div>

              {/* Test result banner */}
              {testResult && (
                <div className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
                  testResult.success ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300'
                }`}>
                  {testResult.success ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                  <span>{testResult.message}</span>
                </div>
              )}

              {syncSummary && (
                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-lg border border-purple-200 dark:border-purple-800 text-[11px] text-purple-950 dark:text-purple-200 space-y-1">
                  {syncSummary.created > 0 && (
                    <p className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تم بنجاح تحديث ومزامنة {syncSummary.created} سجل في جدول جهات اتصال أودو (res.partner)!</span>
                    </p>
                  )}
                  {syncSummary.errors.length > 0 && (
                    <p className="text-red-600 dark:text-red-400 font-semibold">{syncSummary.errors.join(', ')}</p>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 dark:border-[#263352] bg-gray-50 dark:bg-[#1a233a] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-bold text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-[#232f4c] transition cursor-pointer"
          >
            إغلاق
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveConfig(formData);
              onClose();
            }}
            className="px-5 py-2 bg-[#714B67] hover:bg-[#5a3c52] dark:bg-purple-800 dark:hover:bg-purple-900 text-white text-xs font-bold rounded-lg shadow-xs transition cursor-pointer"
          >
            حفظ إعدادات المزامنة
          </button>
        </div>

      </div>
    </div>
  );
};
