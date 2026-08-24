import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  User, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  FileText, 
  CreditCard, 
  Tag, 
  Check, 
  AlertTriangle,
  HelpCircle,
  Briefcase,
  ShieldCheck,
  BadgeCheck,
  Bus,
  Calendar,
  Layers
} from 'lucide-react';
import { CustomerPartner } from '../types';
import { 
  ODOO_PARTNER_FIELDS, 
  PAYMENT_TERMS_OPTIONS, 
  COMMON_COUNTRIES, 
  COMMON_TAGS,
  HAJJ_PACKAGES,
  HAJJ_CAMPS,
  validateCustomerRecord 
} from '../utils/odooSchema';
import { Language, translations } from '../utils/i18n';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: CustomerPartner) => void;
  initialCustomer?: CustomerPartner | null;
  lang?: Language;
}

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialCustomer,
  lang = 'ar',
}) => {
  const isEditing = Boolean(initialCustomer);
  const isRtl = lang === 'ar';
  const t = translations[lang];

  const [formData, setFormData] = useState<CustomerPartner>(() => {
    if (initialCustomer) {
      return { ...initialCustomer };
    }
    return {
      id: `pilgrim_${Date.now()}`,
      ref: `HJ-1448-${Math.floor(1000 + Math.random() * 9000)}`,
      name: '',
      is_company: false,
      parent_name: '',
      type: 'contact',
      email: '',
      phone: '',
      mobile: '',
      website: '',
      vat: '',
      street: '',
      street2: '',
      city: 'مكة المكرمة',
      state_name: 'منطقة مكة المكرمة',
      zip: '',
      country_name: 'Saudi Arabia',
      customer_rank: 1,
      supplier_rank: 0,
      property_payment_term_id: 'Immediate Payment',
      credit_limit: 0,
      tags: ['حجاج الداخل', 'باقة 1 - ضيافة بلس'],
      user_id: 'مشرف الفوج',
      comment: '',
      status: 'ready',
      validationErrors: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),

      // 24 fields defaults
      reservation_no: '1447' + Math.floor(100000 + Math.random() * 900000),
      national_id: '',
      reservation_type: 'مفرد',
      company_code: '23486',
      assembly_point: 'مكة المكرمة',
      gender: 'ذكر',
      birth_date: '1990-01-01',
      nationality: 'السعودية',
      hajj_package: 'باقة 1 - ضيافة بلس (مخيمات منى)',
      hospitality_tier: 'منى أبراج',
      transport_mode: 'طيران',
      camp_number: '10041',
      service_provider_name: 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
      sites_location: 'مشعر منى - مخيم 10041',
      reservation_date_hijri: '15-09-1447',
      reservation_status: 'مؤكد',
      pilgrim_category: 'حجاج الداخل',
      pilgrim_role: 'حاج رئيسي',
      payment_status: 'تم دفع الرسوم',
      nusuk_card_issued: true,
      seat_bus_allocation: 'حافلة 01 / مقعد 1',
      tafweej_ready: true,
    };
  });

  const [activeTab, setActiveTab] = useState<'pilgrim_24' | 'general' | 'address' | 'accounting'>('pilgrim_24');
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleChange = (field: keyof CustomerPartner, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      updated_at: new Date().toISOString(),
    }));
  };

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim();
    if (trimmed && !(formData.tags || []).includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), trimmed],
      }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: (prev.tags || []).filter(t => t !== tagToRemove),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCustomerRecord(formData);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    const finalCustomer: CustomerPartner = {
      ...formData,
      status: 'ready',
      validationErrors: [],
      updated_at: new Date().toISOString(),
    };

    onSave(finalCustomer);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans text-gray-900 dark:text-gray-100" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white dark:bg-[#131b2e] rounded-lg shadow-xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#714B67] dark:bg-purple-950 text-white">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-purple-200" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                {isEditing 
                  ? (lang === 'ar' ? `تعديل بيانات الحاج / العميل: ${formData.name || ''}` : `Edit: ${formData.name || 'Unnamed'}`)
                  : (lang === 'ar' ? 'إضافة سجل حاج جديد (24 حقل نسك و Odoo)' : 'New Domestic Pilgrim Record (24 Fields)')
                }
              </h2>
              <p className="text-[11px] text-purple-200">
                {lang === 'ar' ? 'ربط مباشر مع منصة نسك، مركز معلومات الحج، و Odoo res.partner' : 'Nusuk, Ministry DR & Odoo res.partner'}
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

        {/* Validation Errors Banner */}
        {errors.length > 0 && (
          <div className="bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-800 px-5 py-2 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{lang === 'ar' ? 'يرجى مراجعة الحقول التالية:' : 'Please resolve the following fields:'}</p>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Top Entity Switcher & Name Field */}
        <div className="p-4 bg-gray-50 dark:bg-[#1a233a] border-b border-gray-200 dark:border-[#263352] space-y-3">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <label className="flex items-center gap-1.5 cursor-pointer text-gray-800 dark:text-gray-200">
              <input
                type="radio"
                name="is_company"
                checked={formData.is_company === false}
                onChange={() => handleChange('is_company', false)}
                className="text-[#714B67] focus:ring-[#714B67]"
              />
              <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'ar' ? 'حاج / فرد' : 'Pilgrim / Individual'}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-gray-800 dark:text-gray-200">
              <input
                type="radio"
                name="is_company"
                checked={formData.is_company === true}
                onChange={() => handleChange('is_company', true)}
                className="text-[#714B67] focus:ring-[#714B67]"
              />
              <Building2 className="w-3.5 h-3.5 text-[#714B67] dark:text-purple-300" />
              <span>{lang === 'ar' ? 'شركة / منشأة حجاج' : 'Company / Organization'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                {lang === 'ar' ? 'اسم الحاج الكامل / اسم المنشأة' : 'Full Name / Company Name'} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={lang === 'ar' ? 'مثال: ماجد خضر عيسى ادريس' : 'e.g., Majed Idris'}
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131b2e] border border-gray-300 dark:border-[#2b395b] rounded font-semibold text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[#714B67]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                {lang === 'ar' ? 'رقم الهوية الوطنية / الإقامة' : 'National ID / Iqama'}
              </label>
              <input
                type="text"
                placeholder="2561076445"
                value={formData.national_id || ''}
                onChange={e => handleChange('national_id', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131b2e] border border-gray-300 dark:border-[#2b395b] rounded font-mono font-bold text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-[#714B67]"
              />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-[#263352] px-5 bg-white dark:bg-[#131b2e] text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('pilgrim_24')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pilgrim_24'
                ? 'border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'ar' ? 'كشف حجاج الداخل (24 حقل)' : 'Domestic Pilgrims (24 Cols)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'general'
                ? 'border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'بيانات التواصل والضرائب' : 'Contact & Tax'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('address')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'address'
                ? 'border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'العنوان والموقع' : 'Address & Location'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('accounting')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'accounting'
                ? 'border-[#714B67] dark:border-purple-400 text-[#714B67] dark:text-purple-300'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'المحاسبة في Odoo' : 'Odoo Accounting'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <form id="customerForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs bg-white dark:bg-[#131b2e]">
          
          {/* TAB 1: 24 DOMESTIC PILGRIM FIELDS */}
          {activeTab === 'pilgrim_24' && (
            <div className="space-y-4">
              
              {/* Row 1: Reservation & Identification */}
              <div className="p-3 bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 rounded">
                <h4 className="text-xs font-bold text-purple-900 dark:text-purple-300 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                  <span>{lang === 'ar' ? 'بيانات الحجز والهوية المعتمدة' : 'Reservation & Identification Details'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      1. {t.colReservationNo}
                    </label>
                    <input
                      type="text"
                      placeholder="1447162468"
                      value={formData.reservation_no || ''}
                      onChange={e => handleChange('reservation_no', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono font-bold text-purple-900 dark:text-purple-300 bg-white dark:bg-[#1a233a]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      2. {t.colNationalId}
                    </label>
                    <input
                      type="text"
                      placeholder="2561076445"
                      value={formData.national_id || ''}
                      onChange={e => handleChange('national_id', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono font-bold bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      3. {t.colMobile}
                    </label>
                    <input
                      type="text"
                      placeholder="0542131416"
                      value={formData.mobile || ''}
                      onChange={e => handleChange('mobile', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Booking Type & Demographics */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    4. {t.colReservationType}
                  </label>
                  <select
                    value={formData.reservation_type || 'مفرد'}
                    onChange={e => handleChange('reservation_type', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  >
                    <option value="مفرد">{lang === 'ar' ? 'مفرد' : 'Single'}</option>
                    <option value="عائلة">{lang === 'ar' ? 'عائلة' : 'Family'}</option>
                    <option value="مجموعة">{lang === 'ar' ? 'مجموعة' : 'Group'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    5. {t.colCompanyCode}
                  </label>
                  <input
                    type="text"
                    value={formData.company_code || '23486'}
                    onChange={e => handleChange('company_code', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    6. {t.colAssemblyPoint}
                  </label>
                  <input
                    type="text"
                    placeholder="مكة المكرمة / الرياض / جدة"
                    value={formData.assembly_point || ''}
                    onChange={e => handleChange('assembly_point', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    8. {t.colGender}
                  </label>
                  <select
                    value={formData.gender || 'ذكر'}
                    onChange={e => handleChange('gender', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  >
                    <option value="ذكر">{lang === 'ar' ? 'ذكر' : 'Male'}</option>
                    <option value="أنثى">{lang === 'ar' ? 'أنثى' : 'Female'}</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Birth Date, Nationality, Package, Tier */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    9. {t.colBirthDate}
                  </label>
                  <input
                    type="date"
                    value={formData.birth_date || '1990-01-01'}
                    onChange={e => handleChange('birth_date', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    10. {t.colNationality}
                  </label>
                  <input
                    type="text"
                    placeholder="السعودية / يمن / مصر..."
                    value={formData.nationality || ''}
                    onChange={e => handleChange('nationality', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    11. {t.colPackage}
                  </label>
                  <select
                    value={formData.hajj_package || HAJJ_PACKAGES[0]}
                    onChange={e => handleChange('hajj_package', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] font-medium text-gray-900 dark:text-gray-100"
                  >
                    {HAJJ_PACKAGES.map(pkg => (
                      <option key={pkg} value={pkg}>{pkg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Hospitality, Transport, Camp, Sites Location */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    12. {t.colHospitality}
                  </label>
                  <input
                    type="text"
                    placeholder="منى أبراج / مخيمات منى المطورة"
                    value={formData.hospitality_tier || ''}
                    onChange={e => handleChange('hospitality_tier', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    13. {t.colTransport}
                  </label>
                  <select
                    value={formData.transport_mode || 'طيران'}
                    onChange={e => handleChange('transport_mode', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  >
                    <option value="طيران">{lang === 'ar' ? 'طيران' : 'Flight'}</option>
                    <option value="حافلة">{lang === 'ar' ? 'حافلة' : 'Bus'}</option>
                    <option value="قطار الحرمين">{lang === 'ar' ? 'قطار الحرمين' : 'Haramain Train'}</option>
                    <option value="سيارة خاصة">{lang === 'ar' ? 'سيارة خاصة' : 'Private Car'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    14. {t.colCampNo}
                  </label>
                  <input
                    type="text"
                    placeholder="10041"
                    value={formData.camp_number || ''}
                    onChange={e => handleChange('camp_number', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono font-bold text-blue-700 dark:text-blue-400 bg-white dark:bg-[#1a233a]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    16. {t.colSitesLocation}
                  </label>
                  <input
                    type="text"
                    placeholder="منى وأبراج / عرفات موقع"
                    value={formData.sites_location || ''}
                    onChange={e => handleChange('sites_location', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              {/* Row 5: Booking Date, Status, Role, Payment, Nusuk, Tafweej */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    17. {t.colReservationDateHijri}
                  </label>
                  <input
                    type="text"
                    placeholder="15-09-1447"
                    value={formData.reservation_date_hijri || ''}
                    onChange={e => handleChange('reservation_date_hijri', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    18. {t.colStatus}
                  </label>
                  <select
                    value={formData.reservation_status || 'مؤكد'}
                    onChange={e => handleChange('reservation_status', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] font-semibold text-emerald-800 dark:text-emerald-400"
                  >
                    <option value="مؤكد">{lang === 'ar' ? 'مؤكد' : 'Confirmed'}</option>
                    <option value="بانتظار السداد">{lang === 'ar' ? 'بانتظار السداد' : 'Pending Payment'}</option>
                    <option value="ملغي">{lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    20. {t.colPilgrimRole}
                  </label>
                  <select
                    value={formData.pilgrim_role || 'حاج رئيسي'}
                    onChange={e => handleChange('pilgrim_role', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  >
                    <option value="حاج رئيسي">{lang === 'ar' ? 'حاج رئيسي' : 'Main Pilgrim'}</option>
                    <option value="مرافق">{lang === 'ar' ? 'مرافق' : 'Companion'}</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Payment, Seat, Nusuk Card, Tafweej */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    21. {t.colPaymentStatus}
                  </label>
                  <select
                    value={formData.payment_status || 'تم دفع الرسوم'}
                    onChange={e => handleChange('payment_status', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] font-bold text-emerald-900 dark:text-emerald-300"
                  >
                    <option value="تم دفع الرسوم">{lang === 'ar' ? 'تم دفع الرسوم' : 'Paid'}</option>
                    <option value="بانتظار السداد">{lang === 'ar' ? 'بانتظار السداد' : 'Pending'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    23. {t.colSeatBus}
                  </label>
                  <input
                    type="text"
                    placeholder="حافلة 14 / مقعد 2"
                    value={formData.seat_bus_allocation || ''}
                    onChange={e => handleChange('seat_bus_allocation', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded font-mono bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.nusuk_card_issued)}
                      onChange={e => handleChange('nusuk_card_issued', e.target.checked)}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span>22. {t.colNusukCard}</span>
                  </label>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.tafweej_ready)}
                      onChange={e => handleChange('tafweej_ready', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span>24. {t.colTafweejReady}</span>
                  </label>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: GENERAL CONTACT & TAX */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    placeholder="contact@example.sa"
                    value={formData.email || ''}
                    onChange={e => handleChange('email', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'رقم الهاتف الثابت' : 'Phone Number'}
                  </label>
                  <input
                    type="tel"
                    placeholder="0125488990"
                    value={formData.phone || ''}
                    onChange={e => handleChange('phone', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'الرقم الضريبي VAT' : 'VAT / Tax ID'}
                  </label>
                  <input
                    type="text"
                    placeholder="300124890000003"
                    value={formData.vat || ''}
                    onChange={e => handleChange('vat', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded font-mono focus:outline-none focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'الموقع الإلكتروني' : 'Website URL'}
                  </label>
                  <input
                    type="url"
                    placeholder="https://alresalahajj.sa"
                    value={formData.website || ''}
                    onChange={e => handleChange('website', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ADDRESS */}
          {activeTab === 'address' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'العنوان - السطر الأول (street)' : 'Street Address'}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'حي العزيزية - طريق المسجد الحرام' : 'King Fahd Road'}
                    value={formData.street || ''}
                    onChange={e => handleChange('street', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'المدينة (city)' : 'City'}
                  </label>
                  <input
                    type="text"
                    placeholder="مكة المكرمة / الرياض / جدة"
                    value={formData.city || ''}
                    onChange={e => handleChange('city', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'المنطقة / المحافظة (state_name)' : 'State / Province'}
                  </label>
                  <input
                    type="text"
                    placeholder="منطقة مكة المكرمة"
                    value={formData.state_name || ''}
                    onChange={e => handleChange('state_name', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACCOUNTING */}
          {activeTab === 'accounting' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'شروط السداد في Odoo' : 'Payment Terms'}
                  </label>
                  <select
                    value={formData.property_payment_term_id || 'Immediate Payment'}
                    onChange={e => handleChange('property_payment_term_id', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded"
                  >
                    {PAYMENT_TERMS_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'الحد الائتماني (credit_limit)' : 'Credit Limit'}
                  </label>
                  <input
                    type="number"
                    value={formData.credit_limit || 0}
                    onChange={e => handleChange('credit_limit', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded font-mono"
                  />
                </div>
              </div>
            </div>
          )}

        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-5 py-3 bg-gray-50 dark:bg-[#1a233a] border-t border-gray-300 dark:border-[#263352]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 border border-gray-300 dark:border-[#2b395b] rounded text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#131b2e] hover:bg-gray-100 dark:hover:bg-[#232f4c] cursor-pointer"
          >
            {t.cancel}
          </button>
          
          <button
            type="submit"
            form="customerForm"
            className="px-5 py-1.5 bg-[#714B67] dark:bg-purple-800 text-white rounded text-xs font-bold hover:bg-[#5a3c52] dark:hover:bg-purple-900 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t.save}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
