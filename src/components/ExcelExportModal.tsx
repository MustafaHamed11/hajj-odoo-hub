import React, { useState } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  Check, 
  FileCode,
  ShieldCheck
} from 'lucide-react';
import { CustomerPartner } from '../types';
import { ODOO_PARTNER_FIELDS } from '../utils/odooSchema';
import { exportCustomersToExcel, generateTemplateExcel } from '../utils/excelHelper';
import { Language, translations } from '../utils/i18n';

interface ExcelExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: CustomerPartner[];
  selectedCustomerIds: string[];
  lang?: Language;
}

export const ExcelExportModal: React.FC<ExcelExportModalProps> = ({
  isOpen,
  onClose,
  customers,
  selectedCustomerIds,
  lang = 'ar',
}) => {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [exportFormat, setExportFormat] = useState<'pilgrim_arabic_excel' | 'odoo_excel' | 'clean_excel' | 'odoo_csv'>('pilgrim_arabic_excel');
  const [exportScope, setExportScope] = useState<'all' | 'selected'>(
    selectedCustomerIds.length > 0 ? 'selected' : 'all'
  );
  const [filename, setFilename] = useState(lang === 'ar' ? `كشف_حجاج_الداخل_${new Date().toISOString().slice(0, 10)}` : `hajj_pilgrims_${new Date().toISOString().slice(0, 10)}`);
  const [selectedFields, setSelectedFields] = useState<string[]>(
    ODOO_PARTNER_FIELDS.map(f => String(f.odooKey))
  );

  if (!isOpen) return null;

  const targetCustomers = exportScope === 'selected' && selectedCustomerIds.length > 0
    ? customers.filter(c => selectedCustomerIds.includes(c.id))
    : customers;

  const handleToggleField = (key: string) => {
    if (selectedFields.includes(key)) {
      if (selectedFields.length > 1) {
        setSelectedFields(selectedFields.filter(k => k !== key));
      }
    } else {
      setSelectedFields([...selectedFields, key]);
    }
  };

  const handleSelectAllFields = () => {
    setSelectedFields(ODOO_PARTNER_FIELDS.map(f => String(f.odooKey)));
  };

  const handleExecuteExport = () => {
    exportCustomersToExcel(targetCustomers, {
      format: exportFormat,
      filename: filename.trim() || 'hajj_pilgrims',
      selectedFieldKeys: selectedFields,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans text-gray-900 dark:text-gray-100" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white dark:bg-[#131b2e] rounded-lg shadow-xl max-w-2xl w-full max-h-[92vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#714B67] dark:bg-purple-950 text-white">
          <div className="flex items-center gap-2.5">
            <Download className="w-5 h-5 text-purple-200" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                {lang === 'ar' ? 'تصدير كشف الحجاج إلى ملف Excel / CSV' : 'Export Pilgrims & Customers to Excel / CSV'}
              </h2>
              <p className="text-[11px] text-purple-200">
                {lang === 'ar' ? 'يدعم كامل الـ 24 حقل المعتمدة لوزارة الحج والعمرة و Odoo ERP' : 'Supports all 24 columns for MoHU & Odoo ERP'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs bg-white dark:bg-[#131b2e]">
          
          {/* Format Selection */}
          <div>
            <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              {lang === 'ar' ? '1. اختر صيغة التصدير' : '1. Select Export Format'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              
              {/* 24 Columns Domestic Pilgrims Excel */}
              <div
                onClick={() => setExportFormat('pilgrim_arabic_excel')}
                className={`p-3 rounded border cursor-pointer transition flex flex-col justify-between ${
                  exportFormat === 'pilgrim_arabic_excel'
                    ? 'border-[#714B67] dark:border-purple-400 bg-[#714B67]/5 dark:bg-purple-950/40 text-gray-900 dark:text-gray-100 shadow-2xs'
                    : 'border-gray-300 dark:border-[#2b395b] hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-[#1a233a] text-gray-700 dark:text-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 uppercase">
                      {lang === 'ar' ? 'المعتمد الرسمي' : 'Official'}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs">{lang === 'ar' ? 'كشف حجاج الداخل (24 حقل)' : 'Domestic Pilgrims (24 Cols)'}</h4>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-tight">
                    {lang === 'ar' ? 'ترتيب وتسميات الأعمدة الرسمية (رقم الحجز، الهوية، الجوال، الباقة، المخيم...)' : 'Official 24 columns with Arabic headers matching your sheet.'}
                  </p>
                </div>
              </div>

              {/* Odoo Standard Excel */}
              <div
                onClick={() => setExportFormat('odoo_excel')}
                className={`p-3 rounded border cursor-pointer transition flex flex-col justify-between ${
                  exportFormat === 'odoo_excel'
                    ? 'border-[#714B67] dark:border-purple-400 bg-[#714B67]/5 dark:bg-purple-950/40 text-gray-900 dark:text-gray-100 shadow-2xs'
                    : 'border-gray-300 dark:border-[#2b395b] hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-[#1a233a] text-gray-700 dark:text-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <FileSpreadsheet className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                  </div>
                  <h4 className="font-bold text-xs">Odoo res.partner (.xlsx)</h4>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-tight">
                    {lang === 'ar' ? 'ترويسات Odoo الرسمية للاستيراد المباشر في جهات الاتصال' : 'Official Odoo header names for direct CRM & Contact import.'}
                  </p>
                </div>
              </div>

              {/* CSV Format */}
              <div
                onClick={() => setExportFormat('odoo_csv')}
                className={`p-3 rounded border cursor-pointer transition flex flex-col justify-between ${
                  exportFormat === 'odoo_csv'
                    ? 'border-[#714B67] dark:border-purple-400 bg-[#714B67]/5 dark:bg-purple-950/40 text-gray-900 dark:text-gray-100 shadow-2xs'
                    : 'border-gray-300 dark:border-[#2b395b] hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-[#1a233a] text-gray-700 dark:text-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <FileCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-bold text-xs">Odoo UTF-8 CSV (.csv)</h4>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-tight">
                    {lang === 'ar' ? 'ملف نصي CSV بترميز UTF-8' : 'Comma-separated values with UTF-8 BOM encoding.'}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Scope Selection */}
          <div>
            <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              {lang === 'ar' ? '2. السجلات المراد تصديرها' : '2. Records to Export'}
            </label>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-gray-800 dark:text-gray-200">
                <input
                  type="radio"
                  name="scope"
                  checked={exportScope === 'all'}
                  onChange={() => setExportScope('all')}
                  className="text-[#714B67] focus:ring-[#714B67]"
                />
                <span>{lang === 'ar' ? `جميع السجلات (${customers.length} سجل)` : `All records (${customers.length} records)`}</span>
              </label>

              <label className={`flex items-center gap-1.5 cursor-pointer text-gray-800 dark:text-gray-200 ${selectedCustomerIds.length === 0 ? 'opacity-50' : ''}`}>
                <input
                  type="radio"
                  name="scope"
                  disabled={selectedCustomerIds.length === 0}
                  checked={exportScope === 'selected'}
                  onChange={() => setExportScope('selected')}
                  className="text-[#714B67] focus:ring-[#714B67]"
                />
                <span>{lang === 'ar' ? `السجلات المحددة فقط (${selectedCustomerIds.length} محدد)` : `Selected records only (${selectedCustomerIds.length} selected)`}</span>
              </label>
            </div>
          </div>

          {/* Filename */}
          <div>
            <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
              {lang === 'ar' ? '3. اسم الملف' : '3. File Name'}
            </label>
            <input
              type="text"
              value={filename}
              onChange={e => setFilename(e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#714B67]"
            />
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 bg-gray-50 dark:bg-[#1a233a] border-t border-gray-300 dark:border-[#263352]">
          <button
            type="button"
            onClick={generateTemplateExcel}
            className="text-[11px] text-[#714B67] dark:text-purple-400 hover:underline font-bold cursor-pointer"
          >
            {lang === 'ar' ? '📥 تحميل نموذج إكسل فارغ (24 حقل)' : '📥 Download Blank 24-Col Template'}
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#131b2e] hover:bg-gray-100 dark:hover:bg-[#232f4c] cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleExecuteExport}
              className="px-4 py-1.5 bg-[#714B67] dark:bg-purple-800 text-white rounded text-xs font-bold hover:bg-[#5a3c52] dark:hover:bg-purple-900 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? `تصدير (${targetCustomers.length} سجل)` : `Export (${targetCustomers.length} records)`}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
