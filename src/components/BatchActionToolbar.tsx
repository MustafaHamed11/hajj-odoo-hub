import React, { useState } from 'react';
import { 
  Download, 
  Tag, 
  CreditCard, 
  Trash2, 
  X 
} from 'lucide-react';
import { PAYMENT_TERMS_OPTIONS, COMMON_TAGS } from '../utils/odooSchema';
import { Language } from '../utils/i18n';

interface BatchActionToolbarProps {
  selectedCount: number;
  totalCount?: number;
  onClearSelection: () => void;
  onExportSelected: () => void;
  onBulkAddTag: (tag: string) => void;
  onBulkSetPaymentTerm: (term: string) => void;
  onDeleteSelected: () => void;
  onDeleteAll?: () => void;
  lang?: Language;
}

export const BatchActionToolbar: React.FC<BatchActionToolbarProps> = ({
  selectedCount,
  totalCount = 0,
  onClearSelection,
  onExportSelected,
  onBulkAddTag,
  onBulkSetPaymentTerm,
  onDeleteSelected,
  onDeleteAll,
  lang = 'ar',
}) => {
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [showTermsMenu, setShowTermsMenu] = useState(false);

  if (selectedCount === 0) return null;

  const isRtl = lang === 'ar';

  return (
    <div 
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#714B67] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-white/20 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-150 font-sans text-xs flex-wrap justify-center"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      
      {/* Selected Counter */}
      <div className="flex items-center gap-2 px-2 border-e border-white/20">
        <span className="w-6 h-6 rounded-full bg-white text-[#714B67] flex items-center justify-center font-bold text-xs shadow-xs">
          {selectedCount}
        </span>
        <span className="font-bold text-white text-xs">
          {lang === 'ar' ? 'سجل محدد' : 'Selected'}
        </span>
      </div>

      {/* Delete Page/Selected Button */}
      <button
        type="button"
        onClick={onDeleteSelected}
        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
        title={lang === 'ar' ? 'حذف السجلات المحددة في الصفحة' : 'Delete selected records on current page'}
      >
        <Trash2 className="w-4 h-4" />
        <span>{lang === 'ar' ? `حذف المحدد (${selectedCount})` : `Delete Selected (${selectedCount})`}</span>
      </button>

      {/* Delete All Records Button (If available) */}
      {onDeleteAll && totalCount > 0 && (
        <button
          type="button"
          onClick={onDeleteAll}
          className="flex items-center gap-1.5 bg-red-950/80 hover:bg-red-900 text-red-200 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition border border-red-400/40 cursor-pointer"
          title={lang === 'ar' ? 'حذف كافة البيانات بالكامل وتفريغ الجدول' : 'Delete all database records'}
        >
          <Trash2 className="w-3.5 h-3.5 text-red-300" />
          <span>{lang === 'ar' ? `حذف كل البيانات (${totalCount})` : `Wipe All (${totalCount})`}</span>
        </button>
      )}

      {/* Export to Excel */}
      <button
        type="button"
        onClick={onExportSelected}
        className="flex items-center gap-1.5 bg-white text-[#714B67] px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-100 transition shadow-xs cursor-pointer"
        title={lang === 'ar' ? 'تصدير المحدد إلى إكسل' : 'Export selected records to Excel'}
      >
        <Download className="w-3.5 h-3.5 text-emerald-700" />
        <span>{lang === 'ar' ? 'تصدير إكسل' : 'Export Excel'}</span>
      </button>

      {/* Bulk Tag Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowTagMenu(!showTagMenu);
            setShowTermsMenu(false);
          }}
          className="flex items-center gap-1 bg-[#5a3c52] hover:bg-[#4a3143] text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold transition border border-white/20 cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5 text-purple-200" />
          <span>{lang === 'ar' ? 'إضافة وسم' : 'Add Tag'}</span>
        </button>

        {showTagMenu && (
          <div className="absolute bottom-full mb-2 start-0 w-44 bg-white border border-gray-300 rounded-lg shadow-xl p-1.5 text-xs space-y-0.5 z-50 text-gray-800">
            <p className="text-[10px] text-gray-400 font-bold px-2 py-0.5 uppercase">
              {lang === 'ar' ? 'اختر الوسم:' : 'Select Tag:'}
            </p>
            {COMMON_TAGS.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  onBulkAddTag(t);
                  setShowTagMenu(false);
                }}
                className="w-full text-start px-2 py-1 rounded hover:bg-gray-100 text-gray-700 transition text-xs font-medium"
              >
                + {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Payment Terms Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowTermsMenu(!showTermsMenu);
            setShowTagMenu(false);
          }}
          className="flex items-center gap-1 bg-[#5a3c52] hover:bg-[#4a3143] text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold transition border border-white/20 cursor-pointer"
        >
          <CreditCard className="w-3.5 h-3.5 text-purple-200" />
          <span>{lang === 'ar' ? 'حالة السداد' : 'Payment Status'}</span>
        </button>

        {showTermsMenu && (
          <div className="absolute bottom-full mb-2 start-0 w-48 bg-white border border-gray-300 rounded-lg shadow-xl p-1.5 text-xs space-y-0.5 z-50 text-gray-800 max-h-52 overflow-y-auto">
            <p className="text-[10px] text-gray-400 font-bold px-2 py-0.5 uppercase">
              {lang === 'ar' ? 'اختر شرط السداد:' : 'Select Term:'}
            </p>
            {PAYMENT_TERMS_OPTIONS.map(term => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  onBulkSetPaymentTerm(term);
                  setShowTermsMenu(false);
                }}
                className="w-full text-start px-2 py-1 rounded hover:bg-gray-100 text-gray-700 transition text-xs font-medium"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Clear Selection */}
      <button
        type="button"
        onClick={onClearSelection}
        className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition ms-1 cursor-pointer"
        title={lang === 'ar' ? 'إلغاء التحديد' : 'Deselect'}
      >
        <X className="w-4 h-4" />
      </button>

    </div>
  );
};
