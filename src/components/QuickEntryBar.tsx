import React, { useState } from 'react';
import { Plus, User, Building2 } from 'lucide-react';
import { CustomerPartner } from '../types';
import { Language } from '../utils/i18n';
import { sanitizeInput, rateLimiter } from '../utils/security';

interface QuickEntryBarProps {
  onAddCustomer: (customer: CustomerPartner) => void;
  onOpenFullModal: () => void;
  lang?: Language;
}

export const QuickEntryBar: React.FC<QuickEntryBarProps> = ({
  onAddCustomer,
  onOpenFullModal,
  lang = 'ar',
}) => {
  const [name, setName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [isCompany, setIsCompany] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeInput(name);
    if (!cleanName) return;

    if (!rateLimiter.isAllowed('quick_add_pilgrim', 10, 3000)) {
      return;
    }

    const cleanNationalId = sanitizeInput(nationalId);
    const cleanPhone = sanitizeInput(phone);
    const cleanCity = sanitizeInput(city);

    const newCust: CustomerPartner = {
      id: `pilgrim_${Date.now()}`,
      ref: `HJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: cleanName,
      national_id: cleanNationalId,
      vat: cleanNationalId,
      is_company: isCompany,
      email: '',
      phone: cleanPhone,
      mobile: cleanPhone,
      website: '',
      street: '',
      street2: '',
      city: cleanCity || 'مكة المكرمة',
      state_name: 'منطقة مكة المكرمة',
      zip: '',
      country_name: 'المملكة العربية السعودية',
      nationality: 'السعودية',
      hajj_package: 'باقة 1 - ضيافة بلس',
      camp_number: '10041',
      gender: 'ذكر',
      reservation_type: 'مفرد',
      reservation_status: 'مؤكد',
      customer_rank: 1,
      supplier_rank: 0,
      property_payment_term_id: 'سداد كامل',
      credit_limit: 0,
      tags: ['حجاج الداخل'],
      user_id: 'مسؤول التفويج',
      comment: '',
      status: 'ready',
      validationErrors: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    onAddCustomer(newCust);
    setName('');
    setNationalId('');
    setPhone('');
    setCity('');
  };

  const isRtl = lang === 'ar';

  return (
    <div className="bg-white dark:bg-[#131b2e] px-4 py-2 border-b border-gray-300 dark:border-[#263352] shadow-2xs text-xs select-none" dir={isRtl ? 'rtl' : 'ltr'}>
      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2">
        
        {/* Entity Type Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#1a233a] p-0.5 rounded shrink-0 border border-gray-200 dark:border-[#263352]">
          <button
            type="button"
            onClick={() => setIsCompany(false)}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition flex items-center gap-1 ${
              !isCompany ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-2xs font-bold' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
            title={lang === 'ar' ? 'فرد / حاج' : 'Individual Pilgrim'}
          >
            <User className="w-3.5 h-3.5 text-[#714B67] dark:text-purple-400" />
            <span>{lang === 'ar' ? 'حاج' : 'Pilgrim'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCompany(true)}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition flex items-center gap-1 ${
              isCompany ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-2xs font-bold' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
            title={lang === 'ar' ? 'شركة / جهة تفويج' : 'Company'}
          >
            <Building2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>{lang === 'ar' ? 'شركة' : 'Company'}</span>
          </button>
        </div>

        {/* Inputs in 1 row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 flex-1">
          <input
            type="text"
            required
            placeholder={lang === 'ar' ? 'اسم الحاج الكامل *' : 'Pilgrim Full Name *'}
            value={name}
            onChange={e => setName(e.target.value)}
            className="px-2.5 py-1 text-xs bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67] font-medium"
          />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'رقم الهوية / الإقامة (10 أرقام)' : 'National ID / Iqama'}
            value={nationalId}
            onChange={e => setNationalId(e.target.value)}
            className="px-2.5 py-1 text-xs bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67] font-mono"
          />
          <input
            type="tel"
            placeholder={lang === 'ar' ? 'رقم الجوال (05xxxxxxxx)' : 'Mobile Phone'}
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="px-2.5 py-1 text-xs bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67] font-mono"
          />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'المدينة / نقطة التجمع' : 'City / Assembly Point'}
            value={city}
            onChange={e => setCity(e.target.value)}
            className="px-2.5 py-1 text-xs bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex items-center gap-1 px-3.5 py-1 bg-[#714B67] hover:bg-[#5a3c52] disabled:opacity-40 text-white text-xs font-semibold rounded shadow-2xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة سريعة' : 'Quick Add'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenFullModal}
            className="px-2.5 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1a233a] hover:bg-gray-50 dark:hover:bg-[#232f4c] border border-gray-300 dark:border-[#2b395b] rounded transition cursor-pointer"
          >
            {lang === 'ar' ? 'النموذج الكامل...' : 'Full Form...'}
          </button>
        </div>

      </form>
    </div>
  );
};
