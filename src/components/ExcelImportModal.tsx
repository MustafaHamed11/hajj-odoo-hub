import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  Check, 
  AlertTriangle, 
  ArrowRight, 
  ArrowLeft,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  FileCheck
} from 'lucide-react';
import { CustomerPartner, ColumnMapping, ImportPreviewItem } from '../types';
import { ODOO_PARTNER_FIELDS, autoDetectFieldMapping, validateCustomerRecord } from '../utils/odooSchema';
import { parseUploadedExcelFile, generateTemplateExcel } from '../utils/excelHelper';
import { Language, translations } from '../utils/i18n';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (newCustomers: CustomerPartner[]) => void;
  existingCustomers: CustomerPartner[];
  lang?: Language;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
  existingCustomers,
  lang = 'ar',
}) => {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = useState<string>('');
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [previewItems, setPreviewItems] = useState<ImportPreviewItem[]>([]);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File) => {
    try {
      setIsLoadingFile(true);
      setFileError(null);
      setFileName(file.name);

      const parsed = await parseUploadedExcelFile(file);
      setSheets(parsed.sheets);
      setSelectedSheet(parsed.selectedSheet);
      setHeaders(parsed.headers);
      setRawRows(parsed.rows);

      // Auto mapping with Arabic and English support
      const initialMappings: ColumnMapping[] = parsed.headers.map(header => {
        const detected = autoDetectFieldMapping(header);
        return {
          excelColumn: header,
          odooField: detected || 'ignore',
          confidence: detected ? 0.95 : 0,
        };
      });

      setMappings(initialMappings);
      setStep(2);

    } catch (err: any) {
      setFileError(err.message || (lang === 'ar' ? 'فشل قراءة ومعالجة ملف الإكسل' : 'Failed to process Excel file'));
    } finally {
      setIsLoadingFile(false);
    }
  };

  const handleMappingChange = (excelColumn: string, odooField: string) => {
    setMappings(prev =>
      prev.map(m => (m.excelColumn === excelColumn ? { ...m, odooField, confidence: 1.0 } : m))
    );
  };

  const handleGeneratePreview = () => {
    const existingNationalIds = new Set(existingCustomers.map(c => c.national_id).filter(Boolean));
    const existingReservationNos = new Set(existingCustomers.map(c => c.reservation_no).filter(Boolean));
    const existingNames = new Set(existingCustomers.map(c => c.name?.toLowerCase()).filter(Boolean));

    const items: ImportPreviewItem[] = rawRows.map((row, idx) => {
      const mapped: Partial<CustomerPartner> = {
        id: `imported_pilgrim_${Date.now()}_${idx}`,
        ref: `HJ-1448-${Math.floor(1000 + Math.random() * 9000)}`,
        is_company: false,
        tags: ['حجاج الداخل', 'مستورد من إكسل'],
        customer_rank: 1,
        supplier_rank: 0,
        property_payment_term_id: 'Immediate Payment',
        credit_limit: 0,
        status: 'ready',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        country_name: 'Saudi Arabia',
        city: 'مكة المكرمة',
        nusuk_card_issued: true,
        tafweej_ready: true,
      };

      mappings.forEach(m => {
        if (m.odooField && m.odooField !== 'ignore') {
          const rawVal = row[m.excelColumn];
          if (rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '') {
            const strVal = String(rawVal).trim();

            if (m.odooField === 'is_company') {
              mapped.is_company = strVal === '1' || strVal.toLowerCase() === 'true' || strVal.includes('شركة');
            } else if (m.odooField === 'nusuk_card_issued') {
              mapped.nusuk_card_issued = strVal === '1' || strVal.toLowerCase() === 'true' || strVal.includes('نعم') || strVal.includes('مطبوعة');
            } else if (m.odooField === 'tafweej_ready') {
              mapped.tafweej_ready = strVal === '1' || strVal.toLowerCase() === 'true' || strVal.includes('نعم') || strVal.includes('مطابق');
            } else if (m.odooField === 'tags') {
              mapped.tags = strVal.split(/[,;|]/).map(t => t.trim()).filter(Boolean);
            } else {
              (mapped as any)[m.odooField] = strVal;
            }
          }
        }
      });

      // Default name if missing
      if (!mapped.name && mapped.reservation_no) {
        mapped.name = `حاج حجز ${mapped.reservation_no}`;
      }

      const errors = validateCustomerRecord(mapped);
      const warnings: string[] = [];

      const isDuplicate = Boolean(
        (mapped.national_id && existingNationalIds.has(mapped.national_id)) ||
        (mapped.reservation_no && existingReservationNos.has(mapped.reservation_no)) ||
        (mapped.name && existingNames.has(mapped.name.toLowerCase()))
      );

      if (isDuplicate) {
        warnings.push(lang === 'ar' ? 'احتمال تكرار: الحاج مسجل مسبقاً بنفس رقم الهوية أو الحجز' : 'Possible duplicate: pilgrim with this National ID or Reservation No already exists.');
      }

      return {
        rowNumber: idx + 1,
        rawData: row,
        mappedCustomer: mapped,
        errors,
        warnings,
        isDuplicate,
        isValid: errors.length === 0,
      };
    });

    setPreviewItems(items);
    setStep(3);
  };

  const handleFinalImport = () => {
    const validCustomers: CustomerPartner[] = previewItems.map(item => {
      const c = item.mappedCustomer;
      return {
        id: c.id || `pilgrim_${Date.now()}_${Math.random()}`,
        ref: c.ref || `HJ-1448-${Math.floor(1000 + Math.random() * 9000)}`,
        name: c.name || (lang === 'ar' ? 'حاج بدون اسم' : 'Unnamed Pilgrim'),
        is_company: c.is_company !== undefined ? c.is_company : false,
        parent_name: c.parent_name || '',
        type: c.type || 'contact',
        email: c.email || '',
        phone: c.phone || '',
        mobile: c.mobile || '',
        website: c.website || '',
        vat: c.vat || '',
        street: c.street || '',
        street2: c.street2 || '',
        city: c.city || 'مكة المكرمة',
        state_name: c.state_name || 'منطقة مكة المكرمة',
        zip: c.zip || '',
        country_name: c.country_name || 'Saudi Arabia',
        customer_rank: Number(c.customer_rank) || 1,
        supplier_rank: Number(c.supplier_rank) || 0,
        property_payment_term_id: c.property_payment_term_id || 'Immediate Payment',
        credit_limit: Number(c.credit_limit) || 0,
        tags: c.tags || ['حجاج الداخل', 'مستورد'],
        user_id: c.user_id || 'مشرف الفوج',
        comment: c.comment || `Imported from: ${fileName}`,
        status: item.errors.length > 0 ? 'warning' : 'ready',
        validationErrors: item.errors,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),

        // 24 domestic pilgrim fields
        reservation_no: c.reservation_no || '',
        national_id: c.national_id || '',
        reservation_type: c.reservation_type || 'مفرد',
        company_code: c.company_code || '23486',
        assembly_point: c.assembly_point || 'مكة المكرمة',
        gender: c.gender || 'ذكر',
        birth_date: c.birth_date || '1990-01-01',
        nationality: c.nationality || 'السعودية',
        hajj_package: c.hajj_package || 'باقة 1 - ضيافة بلس',
        hospitality_tier: c.hospitality_tier || 'منى أبراج',
        transport_mode: c.transport_mode || 'طيران',
        camp_number: c.camp_number || '10041',
        service_provider_name: c.service_provider_name || 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
        sites_location: c.sites_location || 'مشعر منى - مخيم 10041',
        reservation_date_hijri: c.reservation_date_hijri || '15-09-1447',
        reservation_status: c.reservation_status || 'مؤكد',
        pilgrim_category: c.pilgrim_category || 'حجاج الداخل',
        pilgrim_role: c.pilgrim_role || 'حاج رئيسي',
        payment_status: c.payment_status || 'تم دفع الرسوم',
        nusuk_card_issued: c.nusuk_card_issued !== undefined ? c.nusuk_card_issued : true,
        seat_bus_allocation: c.seat_bus_allocation || '',
        tafweej_ready: c.tafweej_ready !== undefined ? c.tafweej_ready : true,
      };
    });

    onImportComplete(validCustomers);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans text-gray-900 dark:text-gray-100" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white dark:bg-[#131b2e] rounded-lg shadow-xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#714B67] dark:bg-purple-950 text-white">
          <div className="flex items-center gap-2.5">
            <Upload className="w-5 h-5 text-purple-200" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                {lang === 'ar' ? 'استيراد كشف حجاج الداخل (Excel / CSV)' : 'Import Domestic Pilgrims (Excel / CSV)'}
              </h2>
              <p className="text-[11px] text-purple-200">
                {lang === 'ar' ? 'التعرف التلقائي الذكي على الـ 24 حقل ومطابقتها مع Odoo res.partner' : 'Smart auto-detection of 24 fields & Odoo partner schema'}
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

        {/* Steps Progress */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-gray-100 dark:bg-[#1a233a] border-b border-gray-300 dark:border-[#263352] text-xs">
          <div className={`flex items-center gap-2 font-bold ${step >= 1 ? 'text-[#714B67] dark:text-purple-300' : 'text-gray-400 dark:text-gray-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-[#714B67] dark:bg-purple-700 text-white' : 'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>1</span>
            <span>{lang === 'ar' ? 'رفع الملف' : 'Upload File'}</span>
          </div>

          <div className={`w-12 h-0.5 ${step >= 2 ? 'bg-[#714B67] dark:bg-purple-600' : 'bg-gray-300 dark:bg-gray-700'}`} />

          <div className={`flex items-center gap-2 font-bold ${step >= 2 ? 'text-[#714B67] dark:text-purple-300' : 'text-gray-400 dark:text-gray-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-[#714B67] dark:bg-purple-700 text-white' : 'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>2</span>
            <span>{lang === 'ar' ? 'مطابقة الأعمدة (24 حقل)' : 'Column Mapping'}</span>
          </div>

          <div className={`w-12 h-0.5 ${step >= 3 ? 'bg-[#714B67] dark:bg-purple-600' : 'bg-gray-300 dark:bg-gray-700'}`} />

          <div className={`flex items-center gap-2 font-bold ${step >= 3 ? 'text-[#714B67] dark:text-purple-300' : 'text-gray-400 dark:text-gray-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-[#714B67] dark:bg-purple-700 text-white' : 'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>3</span>
            <span>{lang === 'ar' ? 'المعاينة والاعتماد' : 'Preview & Commit'}</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 text-xs bg-white dark:bg-[#131b2e]">
          
          {/* STEP 1: UPLOAD */}
          {step === 1 && (
            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-[#2b395b] hover:border-[#714B67] dark:hover:border-purple-400 bg-gray-50/50 dark:bg-[#1a233a]/60 hover:bg-purple-50/30 dark:hover:bg-purple-950/20 rounded-lg p-8 text-center cursor-pointer transition flex flex-col items-center justify-center"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".xlsx, .xls, .csv"
                  onChange={e => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />

                <FileSpreadsheet className="w-10 h-10 text-[#714B67] dark:text-purple-400 mb-2" />
                <h3 className="font-bold text-sm text-gray-800 dark:text-gray-200">
                  {lang === 'ar' ? 'اسحب وأفلت ملف إكسل الحجاج هنا، أو انقر للاختيار' : 'Drag & drop your Excel / CSV file here, or click to browse'}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                  {lang === 'ar' ? 'يدعم ملفات .XLSX و .CSV مع الترويسات العربية والإنجليزية' : 'Supports .XLSX and .CSV with Arabic & English column headers'}
                </p>

                {isLoadingFile && (
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#714B67] dark:text-purple-300 font-bold">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{lang === 'ar' ? 'جارٍ تحليل الملف والأعمدة...' : 'Parsing file and columns...'}</span>
                  </div>
                )}
              </div>

              {fileError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded text-xs">
                  {fileError}
                </div>
              )}

              <div className="flex items-center justify-between p-3 bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 rounded">
                <span className="text-gray-700 dark:text-gray-300">
                  {lang === 'ar' ? 'تريد نموذج جاهز يحتوي على الـ 24 عمود المعتمدة؟' : 'Need a ready-made template with all 24 columns?'}
                </span>
                <button
                  type="button"
                  onClick={generateTemplateExcel}
                  className="px-3 py-1 bg-white dark:bg-[#131b2e] border border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300 font-bold rounded hover:bg-[#714B67] hover:text-white dark:hover:bg-purple-800 transition cursor-pointer"
                >
                  {lang === 'ar' ? '📥 تحميل النموذج الرسمي' : '📥 Download 24-Col Template'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: COLUMN MAPPING */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    {lang === 'ar' ? `مطابقة أعمدة الملف: ${fileName}` : `Map Columns: ${fileName}`}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">
                    {lang === 'ar' ? `تم استخراج ${headers.length} عمود و ${rawRows.length} سجل من الملف.` : `Extracted ${headers.length} columns and ${rawRows.length} rows.`}
                  </p>
                </div>
              </div>

              <div className="border border-gray-300 dark:border-[#263352] rounded overflow-hidden">
                <table className="w-full text-xs text-left border-collapse" dir={isRtl ? 'rtl' : 'ltr'}>
                  <thead className="bg-gray-100 dark:bg-[#1a233a] text-gray-700 dark:text-gray-300 uppercase font-bold border-b border-gray-300 dark:border-[#263352]">
                    <tr>
                      <th className="p-2.5">{lang === 'ar' ? 'عمود ملف الإكسل' : 'Excel Column Header'}</th>
                      <th className="p-2.5">{lang === 'ar' ? 'حقل Odoo ونسك المقابل' : 'Mapped Field (24 Columns)'}</th>
                      <th className="p-2.5">{lang === 'ar' ? 'عينة من البيانات' : 'Sample Data (Row 1)'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-[#263352]">
                    {mappings.map((m, idx) => {
                      const sampleVal = rawRows[0] ? String(rawRows[0][m.excelColumn] || '') : '';
                      return (
                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-[#1a233a]/60">
                          <td className="p-2.5 font-bold text-gray-900 dark:text-gray-100">
                            {m.excelColumn}
                          </td>
                          <td className="p-2.5">
                            <select
                              value={m.odooField}
                              onChange={e => handleMappingChange(m.excelColumn, e.target.value)}
                              className={`w-full p-1.5 border rounded text-xs ${
                                m.odooField !== 'ignore' 
                                  ? 'border-emerald-500 dark:border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 font-bold' 
                                  : 'border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-600 dark:text-gray-300'
                              }`}
                            >
                              <option value="ignore">{lang === 'ar' ? '-- تجاهل هذا العمود --' : '-- Ignore Column --'}</option>
                              {ODOO_PARTNER_FIELDS.map(f => (
                                <option key={f.odooKey} value={f.odooKey}>
                                  {f.odooLabel} ({f.odooHeaderName})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2.5 font-mono text-gray-600 dark:text-gray-400 truncate max-w-xs">
                            {sampleVal || <span className="text-gray-400 dark:text-gray-600 italic">{lang === 'ar' ? 'فارغ' : 'Empty'}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW & COMMIT */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    {lang === 'ar' ? `معاينة السجلات المستوردة (${previewItems.length} سجل)` : `Preview Imported Records (${previewItems.length})`}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">
                    {lang === 'ar' ? 'تحقق من السجلات قبل إضافتها إلى قاعدة البيانات' : 'Verify records before adding them to database'}
                  </p>
                </div>
              </div>

              <div className="border border-gray-300 dark:border-[#263352] rounded max-h-80 overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse" dir={isRtl ? 'rtl' : 'ltr'}>
                  <thead className="bg-gray-100 dark:bg-[#1a233a] text-gray-700 dark:text-gray-300 uppercase font-bold border-b border-gray-300 dark:border-[#263352] sticky top-0">
                    <tr>
                      <th className="p-2">{lang === 'ar' ? 'رقم الحجز' : 'Res. No'}</th>
                      <th className="p-2">{lang === 'ar' ? 'رقم الهوية' : 'National ID'}</th>
                      <th className="p-2">{lang === 'ar' ? 'اسم الحاج' : 'Pilgrim Name'}</th>
                      <th className="p-2">{lang === 'ar' ? 'الجوال' : 'Mobile'}</th>
                      <th className="p-2">{lang === 'ar' ? 'الباقة والمخيم' : 'Package & Camp'}</th>
                      <th className="p-2">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-[#263352]">
                    {previewItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-[#1a233a]/60">
                        <td className="p-2 font-mono font-bold text-purple-900 dark:text-purple-300">
                          {item.mappedCustomer.reservation_no || '-'}
                        </td>
                        <td className="p-2 font-mono font-bold text-gray-800 dark:text-gray-200">
                          {item.mappedCustomer.national_id || '-'}
                        </td>
                        <td className="p-2 font-bold text-gray-900 dark:text-gray-100">
                          {item.mappedCustomer.name}
                        </td>
                        <td className="p-2 font-mono text-gray-700 dark:text-gray-300">
                          {item.mappedCustomer.mobile || '-'}
                        </td>
                        <td className="p-2">
                          <span className="font-semibold text-gray-800 dark:text-gray-200">{item.mappedCustomer.hajj_package || '-'}</span>
                          {item.mappedCustomer.camp_number && (
                            <span className="block text-[10px] text-blue-700 dark:text-blue-400">مخيم: {item.mappedCustomer.camp_number}</span>
                          )}
                        </td>
                        <td className="p-2">
                          {item.errors.length > 0 ? (
                            <span className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 font-bold text-[10px]">
                              {lang === 'ar' ? 'خطأ' : 'Error'}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                              {lang === 'ar' ? 'جاهز' : 'Valid'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 bg-gray-50 dark:bg-[#1a233a] border-t border-gray-300 dark:border-[#263352]">
          <div>
            {step > 1 && (
              <button
                onClick={() => setStep((step - 1) as any)}
                className="px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#131b2e] hover:bg-gray-100 dark:hover:bg-[#232f4c] flex items-center gap-1 cursor-pointer"
              >
                {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#131b2e] hover:bg-gray-100 dark:hover:bg-[#232f4c] cursor-pointer"
            >
              {t.cancel}
            </button>

            {step === 2 && (
              <button
                onClick={handleGeneratePreview}
                className="px-4 py-1.5 bg-[#714B67] dark:bg-purple-800 text-white rounded text-xs font-bold hover:bg-[#5a3c52] dark:hover:bg-purple-900 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{lang === 'ar' ? 'متابعة إلى المعاينة' : 'Generate Preview'}</span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleFinalImport}
                className="px-5 py-1.5 bg-emerald-700 dark:bg-emerald-800 text-white rounded text-xs font-bold hover:bg-emerald-800 dark:hover:bg-emerald-900 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? `تأكيد استيراد (${previewItems.length} سجل)` : `Confirm Import (${previewItems.length} records)`}</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
