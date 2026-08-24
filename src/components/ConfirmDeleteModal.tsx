import React from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Language } from '../utils/i18n';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  count: number;
  isAllData?: boolean;
  title?: string;
  description?: string;
  lang?: Language;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  count,
  isAllData = false,
  title,
  description,
  lang = 'ar',
}) => {
  if (!isOpen) return null;

  const isRtl = lang === 'ar';

  const defaultTitle = isAllData
    ? (lang === 'ar' ? 'تأكيد حذف كافة البيانات وتفريغ الجدول' : 'Confirm Delete ALL Database Records')
    : (lang === 'ar' ? 'تأكيد حذف السجلات المحددة' : 'Confirm Delete Selected Records');

  const defaultDescription = isAllData
    ? (lang === 'ar'
        ? `تحذير هام: أنت على وشك حذف جميع سجلات الحجاج بالكامل (${count} سجل) من قاعدة البيانات المحلية وسحابياً.`
        : `Warning: You are about to permanently delete all ${count} pilgrim records from the database.`)
    : (lang === 'ar'
        ? `هل أنت متأكد من رغبتك في حذف ${count} سجل حاج محدد بشكل نهائي من قاعدة البيانات؟`
        : `Are you sure you want to permanently remove ${count} selected pilgrim record(s)?`);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="bg-white dark:bg-[#131b2e] rounded-xl shadow-2xl border border-gray-200 dark:border-[#263352] w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${isAllData ? 'bg-red-100 dark:bg-red-950/50 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300' : 'bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/30 text-red-800 dark:text-red-300'}`}>
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <div className="w-8 h-8 rounded-full bg-red-200 dark:bg-red-900/60 flex items-center justify-center text-red-700 dark:text-red-300">
              <Trash2 className="w-4 h-4" />
            </div>
            <span>{title || defaultTitle}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 text-xs text-gray-600 dark:text-gray-300 space-y-3">
          <div className={`flex items-start gap-3 p-3 rounded-lg border ${isAllData ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-950 dark:text-red-200' : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'}`}>
            <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${isAllData ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`} />
            <p className="leading-relaxed font-medium">
              {description || defaultDescription}
            </p>
          </div>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            {isAllData
              ? (lang === 'ar'
                  ? 'سيتم مسح جميع السجلات. يمكنك في أي وقت إعادة استيراد كشف إكسل أو النقر على "استعادة البيانات التجريبية".'
                  : 'All records will be wiped. You can re-import an Excel sheet or click "Load Sample Data" anytime.')
              : (lang === 'ar'
                  ? 'تنبيه: لا يمكن التراجع عن هذا الإجراء بعد تنفيذه. يمكنك دائمًا إعادة استيراد كشف الإكسل عند الحاجة.'
                  : 'Note: This action cannot be undone. You can re-import the Excel sheet if needed.')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-gray-50 dark:bg-[#1a233a] border-t border-gray-200 dark:border-[#263352]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white dark:bg-[#131b2e] border border-gray-300 dark:border-[#2b395b] hover:bg-gray-100 dark:hover:bg-[#232f4c] text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg transition cursor-pointer"
          >
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {isAllData 
                ? (lang === 'ar' ? `نعم، احذف كافة البيانات (${count})` : `Yes, Wipe All (${count})`)
                : (lang === 'ar' ? `نعم، احذف المحدد (${count})` : `Yes, Delete (${count})`)}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
};
