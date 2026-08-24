import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Building2, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  Trash2, 
  Edit3, 
  Tag, 
  MapPin, 
  Mail, 
  Phone, 
  ArrowUpDown, 
  Sparkles, 
  Database,
  ChevronRight,
  Filter,
  Check,
  Columns,
  Layers,
  FileSpreadsheet,
  BadgeCheck,
  CreditCard,
  Bus,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { CustomerPartner } from '../types';
import { Language, translations, translateHajjPackage, translateHajjTerm } from '../utils/i18n';

interface CustomerTableProps {
  customers: CustomerPartner[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll?: () => void;
  onToggleSelectPage?: (pageIds: string[]) => void;
  onSelectAllRecords?: () => void;
  onClearSelection?: () => void;
  onEditCustomer: (customer: CustomerPartner) => void;
  onDeleteCustomer: (id: string) => void;
  onDeleteSelected?: () => void;
  onDeleteAllRecords?: () => void;
  onDuplicateCustomer: (customer: CustomerPartner) => void;
  onOpenNewCustomer: () => void;
  onOpenAIExtract?: () => void;
  onLoadSamples: () => void;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  viewMode?: 'list' | 'kanban';
  lang?: Language;
}

// Available column definitions for toggling
interface ColumnDef {
  key: keyof CustomerPartner | string;
  labelAr: string;
  labelEn: string;
  defaultVisible: boolean;
  category: 'core' | 'hajj' | 'contact' | 'system';
}

const ALL_TABLE_COLUMNS: ColumnDef[] = [
  { key: 'reservation_no', labelAr: '1. رقم الحجز', labelEn: '1. Reservation No', defaultVisible: true, category: 'hajj' },
  { key: 'national_id', labelAr: '2. رقم الهوية / الإقامة', labelEn: '2. National ID / Iqama', defaultVisible: true, category: 'hajj' },
  { key: 'mobile', labelAr: '3. رقم الجوال', labelEn: '3. Mobile No', defaultVisible: true, category: 'contact' },
  { key: 'reservation_type', labelAr: '4. نوع الحجز', labelEn: '4. Reservation Type', defaultVisible: true, category: 'hajj' },
  { key: 'company_code', labelAr: '5. رمز الشركة', labelEn: '5. Company Code', defaultVisible: false, category: 'hajj' },
  { key: 'assembly_point', labelAr: '6. نقطة التجمع / الفرع', labelEn: '6. Assembly Point', defaultVisible: true, category: 'hajj' },
  { key: 'name', labelAr: '7. اسم الحاج الكامل', labelEn: '7. Full Name', defaultVisible: true, category: 'core' },
  { key: 'gender', labelAr: '8. الجنس', labelEn: '8. Gender', defaultVisible: true, category: 'hajj' },
  { key: 'birth_date', labelAr: '9. تاريخ الميلاد', labelEn: '9. Birth Date', defaultVisible: false, category: 'hajj' },
  { key: 'nationality', labelAr: '10. الجنسية', labelEn: '10. Nationality', defaultVisible: true, category: 'hajj' },
  { key: 'hajj_package', labelAr: '11. نوع الباقة', labelEn: '11. Hajj Package', defaultVisible: true, category: 'hajj' },
  { key: 'hospitality_tier', labelAr: '12. فئة الضيافة', labelEn: '12. Hospitality Tier', defaultVisible: false, category: 'hajj' },
  { key: 'transport_mode', labelAr: '13. وسيلة النقل', labelEn: '13. Transport Mode', defaultVisible: false, category: 'hajj' },
  { key: 'camp_number', labelAr: '14. رقم المخيم', labelEn: '14. Camp No', defaultVisible: true, category: 'hajj' },
  { key: 'service_provider_name', labelAr: '15. اسم المنشأة', labelEn: '15. Service Provider', defaultVisible: false, category: 'hajj' },
  { key: 'sites_location', labelAr: '16. موقع المشاعر', labelEn: '16. Sites Location', defaultVisible: false, category: 'hajj' },
  { key: 'reservation_date_hijri', labelAr: '17. تاريخ الحجز', labelEn: '17. Booking Date', defaultVisible: false, category: 'hajj' },
  { key: 'reservation_status', labelAr: '18. حالة الحجز', labelEn: '18. Status', defaultVisible: true, category: 'hajj' },
  { key: 'pilgrim_category', labelAr: '19. تصنيف الحاج', labelEn: '19. Pilgrim Category', defaultVisible: false, category: 'hajj' },
  { key: 'pilgrim_role', labelAr: '20. صفة الحاج', labelEn: '20. Role', defaultVisible: true, category: 'hajj' },
  { key: 'payment_status', labelAr: '21. حالة السداد', labelEn: '21. Payment Status', defaultVisible: true, category: 'hajj' },
  { key: 'nusuk_card_issued', labelAr: '22. بطاقة نسك', labelEn: '22. Nusuk Card', defaultVisible: true, category: 'hajj' },
  { key: 'seat_bus_allocation', labelAr: '23. المقعد / الحافلة', labelEn: '23. Seat / Bus', defaultVisible: true, category: 'hajj' },
  { key: 'tafweej_ready', labelAr: '24. التفويج والمطابقة', labelEn: '24. Tafweej Ready', defaultVisible: true, category: 'hajj' },
];

export const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  selectedIds,
  onToggleSelect,
  onToggleSelectPage,
  onSelectAllRecords,
  onClearSelection,
  onToggleSelectAll,
  onEditCustomer,
  onDeleteCustomer,
  onDeleteSelected,
  onDeleteAllRecords,
  onDuplicateCustomer,
  onOpenNewCustomer,
  onOpenAIExtract,
  onLoadSamples,
  searchTerm = '',
  onSearchChange,
  viewMode = 'list',
  lang = 'ar',
}) => {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [localSearch, setLocalSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pilgrims' | 'individual' | 'company' | 'confirmed' | 'paid' | 'pending' | 'warning' | 'synced'>('all');
  const [selectedPackage, setSelectedPackage] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof CustomerPartner>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(50); // Generous 50 items per page for full scrollable table
  const [isColumnManagerOpen, setIsColumnManagerOpen] = useState(false);
  const [tableViewPreset, setTableViewPreset] = useState<'hajj_standard' | 'all_24' | 'odoo_classic'>('hajj_standard');
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(() => 
    ALL_TABLE_COLUMNS.filter(c => c.defaultVisible).map(c => c.key as string)
  );

  const effectiveSearch = searchTerm || localSearch;

  // Handle Presets
  const applyPreset = (preset: 'hajj_standard' | 'all_24' | 'odoo_classic') => {
    setTableViewPreset(preset);
    if (preset === 'all_24') {
      setVisibleColumnKeys(ALL_TABLE_COLUMNS.map(c => c.key as string));
    } else if (preset === 'hajj_standard') {
      setVisibleColumnKeys(ALL_TABLE_COLUMNS.filter(c => c.defaultVisible).map(c => c.key as string));
    } else {
      setVisibleColumnKeys(['name', 'national_id', 'mobile', 'hajj_package', 'camp_number', 'reservation_status', 'payment_status']);
    }
  };

  const toggleColumnKey = (key: string) => {
    setVisibleColumnKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Extract unique packages and camps
  const allUniquePackages = useMemo(() => {
    const set = new Set<string>();
    customers.forEach(c => {
      if (c.hajj_package) set.add(c.hajj_package);
    });
    return Array.from(set);
  }, [customers]);

  const allUniqueCamps = useMemo(() => {
    const set = new Set<string>();
    customers.forEach(c => {
      if (c.camp_number) set.add(c.camp_number);
    });
    return Array.from(set);
  }, [customers]);

  // Filtered results
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Search
      if (effectiveSearch) {
        const query = effectiveSearch.toLowerCase();
        const matchesName = c.name?.toLowerCase().includes(query);
        const matchesId = c.national_id?.toLowerCase().includes(query) || c.vat?.toLowerCase().includes(query);
        const matchesRes = c.reservation_no?.toLowerCase().includes(query);
        const matchesPhone = c.phone?.toLowerCase().includes(query) || c.mobile?.toLowerCase().includes(query);
        const matchesPackage = c.hajj_package?.toLowerCase().includes(query) || translateHajjPackage(c.hajj_package, 'en').toLowerCase().includes(query);
        const matchesCamp = c.camp_number?.toLowerCase().includes(query);
        const matchesCity = c.city?.toLowerCase().includes(query) || c.assembly_point?.toLowerCase().includes(query);
        const matchesNation = c.nationality?.toLowerCase().includes(query) || c.country_name?.toLowerCase().includes(query);
        const matchesTags = (c.tags || []).some(t => t.toLowerCase().includes(query));

        if (!matchesName && !matchesId && !matchesRes && !matchesPhone && !matchesPackage && !matchesCamp && !matchesCity && !matchesNation && !matchesTags) {
          return false;
        }
      }

      // Sidebar Filter
      if (activeFilter === 'pilgrims' && !c.national_id && !c.reservation_no) return false;
      if (activeFilter === 'individual' && c.is_company) return false;
      if (activeFilter === 'company' && !c.is_company) return false;
      if (activeFilter === 'confirmed' && c.reservation_status !== 'مؤكد' && c.reservation_status?.toLowerCase() !== 'confirmed') return false;
      if (activeFilter === 'paid' && c.payment_status !== 'تم دفع الرسوم' && c.payment_status?.toLowerCase() !== 'paid') return false;
      if (activeFilter === 'pending' && c.payment_status === 'تم دفع الرسوم') return false;
      if (activeFilter === 'warning' && c.validationErrors.length === 0) return false;
      if (activeFilter === 'synced' && c.status !== 'synced') return false;

      // Package filter
      if (selectedPackage !== 'all' && c.hajj_package !== selectedPackage) return false;

      // Gender filter
      if (selectedGender !== 'all') {
        const g = (c.gender || '').toLowerCase();
        if (selectedGender === 'male' && g !== 'ذكر' && g !== 'male') return false;
        if (selectedGender === 'female' && g !== 'أنثى' && g !== 'female') return false;
      }

      // Camp filter
      if (selectedCamp !== 'all' && c.camp_number !== selectedCamp) return false;

      return true;
    });
  }, [customers, effectiveSearch, activeFilter, selectedPackage, selectedGender, selectedCamp]);

  // Sort
  const sortedCustomers = useMemo(() => {
    return [...filteredCustomers].sort((a, b) => {
      let aVal = (a as any)[sortField] || '';
      let bVal = (b as any)[sortField] || '';

      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filteredCustomers, sortField, sortAsc]);

  // Pagination
  const totalPages = Math.ceil(sortedCustomers.length / pageSize) || 1;
  const paginatedCustomers = sortedCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSort = (field: keyof CustomerPartner) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const pageIds = useMemo(() => paginatedCustomers.map(c => c.id), [paginatedCustomers]);
  const isPageAllSelected = pageIds.length > 0 && pageIds.every(id => selectedIds.includes(id));
  const isAllDatabaseSelected = customers.length > 0 && selectedIds.length === customers.length;
  const selectedOnCurrentPageCount = pageIds.filter(id => selectedIds.includes(id)).length;

  const handleHeaderCheckboxToggle = () => {
    if (onToggleSelectPage) {
      onToggleSelectPage(pageIds);
    } else if (onToggleSelectAll) {
      onToggleSelectAll();
    }
  };

  // Cell rendering with full Hajj & Package translation support
  const renderCellContent = (customer: CustomerPartner, colKey: string) => {
    switch (colKey) {
      case 'reservation_no':
        return (
          <span className="font-mono text-purple-900 dark:text-purple-200 font-bold bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800">
            {customer.reservation_no || '1447' + customer.id.slice(-6)}
          </span>
        );
      case 'national_id':
        return (
          <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
            {customer.national_id || customer.vat?.slice(0, 10) || '—'}
          </span>
        );
      case 'mobile':
        return (
          <span className="font-mono text-gray-600 dark:text-gray-400 text-[11px]">
            {customer.mobile || customer.phone || '—'}
          </span>
        );
      case 'reservation_type':
        const resTypeTranslated = translateHajjTerm(customer.reservation_type, lang);
        return (
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            customer.reservation_type === 'عائلة' ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300' : 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
          }`}>
            {resTypeTranslated}
          </span>
        );
      case 'company_code':
        return <span className="font-mono text-gray-500 dark:text-gray-400">{customer.company_code || '23486'}</span>;
      case 'assembly_point':
        return <span className="text-gray-700 dark:text-gray-300">{translateHajjTerm(customer.assembly_point || customer.city, lang)}</span>;
      case 'name':
        return (
          <div className="font-medium text-[#714B67] dark:text-purple-300">
            <button
              onClick={() => onEditCustomer(customer)}
              className="hover:underline text-start font-bold flex items-center gap-1.5"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${customer.is_company ? 'bg-purple-600 dark:bg-purple-400' : 'bg-emerald-500'}`}></span>
              <span className="truncate max-w-[190px]">{customer.name}</span>
            </button>
            <div className="text-[10px] text-gray-400 dark:text-gray-500">
              {customer.ref || (customer.is_company ? 'ORGANIZATION' : 'PILGRIM')}
            </div>
          </div>
        );
      case 'gender':
        const genderTranslated = translateHajjTerm(customer.gender, lang);
        return (
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
            customer.gender === 'ذكر' || customer.gender === 'male' 
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800' 
              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}>
            {genderTranslated}
          </span>
        );
      case 'birth_date':
        return <span className="font-mono text-gray-500 dark:text-gray-400 text-[10px]">{customer.birth_date || '1990-01-01'}</span>;
      case 'nationality':
        return <span className="text-gray-700 dark:text-gray-300">{translateHajjTerm(customer.nationality || customer.country_name, lang)}</span>;
      case 'hajj_package':
        const packageTranslated = translateHajjPackage(customer.hajj_package, lang);
        return (
          <span className="text-gray-900 dark:text-gray-100 font-semibold text-[11px] truncate max-w-[170px] block" title={packageTranslated}>
            {packageTranslated}
          </span>
        );
      case 'hospitality_tier':
        return <span className="text-gray-600 dark:text-gray-400">{translateHajjPackage(customer.hospitality_tier, lang)}</span>;
      case 'transport_mode':
        return <span className="text-gray-600 dark:text-gray-400">{translateHajjTerm(customer.transport_mode, lang)}</span>;
      case 'camp_number':
        return (
          <span className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
            {customer.camp_number || '10041'}
          </span>
        );
      case 'service_provider_name':
        return <span className="text-gray-600 dark:text-gray-400 truncate max-w-[140px] block">{customer.service_provider_name || (lang === 'ar' ? 'شركة الرسالة' : 'Alresalah Hajj')}</span>;
      case 'sites_location':
        return <span className="text-gray-600 dark:text-gray-400 truncate max-w-[130px] block">{translateHajjTerm(customer.sites_location, lang)}</span>;
      case 'reservation_date_hijri':
        return <span className="font-mono text-gray-500 dark:text-gray-400 text-[10px]">{customer.reservation_date_hijri || '15-09-1447'}</span>;
      case 'reservation_status':
        const resStatusTranslated = translateHajjTerm(customer.reservation_status, lang);
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
            <span>{resStatusTranslated}</span>
          </span>
        );
      case 'pilgrim_category':
        return <span className="text-gray-600 dark:text-gray-400">{translateHajjTerm(customer.pilgrim_category, lang)}</span>;
      case 'pilgrim_role':
        const roleTranslated = translateHajjTerm(customer.pilgrim_role, lang);
        return (
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
            customer.pilgrim_role === 'حاج رئيسي' ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300' : 'bg-gray-100 dark:bg-[#1a233a] text-gray-700 dark:text-gray-300'
          }`}>
            {roleTranslated}
          </span>
        );
      case 'payment_status':
        const paymentTranslated = translateHajjTerm(customer.payment_status, lang);
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
            <CreditCard className="w-2.5 h-2.5" />
            <span>{paymentTranslated}</span>
          </span>
        );
      case 'nusuk_card_issued':
        return customer.nusuk_card_issued || customer.nusuk_card_issued === 'true' ? (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold rounded border border-emerald-200 dark:border-emerald-800">
            <BadgeCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'ar' ? 'صدرت' : 'Issued'}</span>
          </span>
        ) : (
          <span className="text-gray-400 font-mono">-</span>
        );
      case 'seat_bus_allocation':
        return (
          <span className="text-gray-700 dark:text-gray-300 font-mono text-[10px]">
            {customer.seat_bus_allocation || (customer.bus_number ? `حافلة ${customer.bus_number}` : '-')}
          </span>
        );
      case 'tafweej_ready':
        return customer.tafweej_ready || customer.tafweej_ready === 'true' ? (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-bold rounded border border-blue-200 dark:border-blue-800">
            <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            <span>{lang === 'ar' ? 'جاهز' : 'Ready'}</span>
          </span>
        ) : (
          <span className="text-gray-400 font-mono">-</span>
        );
      default:
        return <span className="text-gray-700 dark:text-gray-300">{(customer as any)[colKey] || '—'}</span>;
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-white dark:bg-[#0e1726] border border-gray-300 dark:border-[#263352] shadow-2xs font-sans rounded-none h-full" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* 1. High Density Sidebar */}
      <aside className={`w-56 bg-white dark:bg-[#131b2e] ${isRtl ? 'border-l' : 'border-r'} border-gray-300 dark:border-[#263352] flex flex-col shrink-0 text-xs overflow-y-auto select-none`}>
        
        {/* Table Presets */}
        <div className="p-3 bg-slate-50 dark:bg-[#1a233a] border-b border-gray-200 dark:border-[#263352]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#714B67] dark:text-purple-400" />
              <span>{lang === 'ar' ? 'طريقة العرض' : 'View Mode'}</span>
            </span>
            <button
              onClick={() => setIsColumnManagerOpen(!isColumnManagerOpen)}
              className="text-[#714B67] dark:text-purple-300 hover:underline text-[10px] font-semibold flex items-center gap-0.5 cursor-pointer"
            >
              <Columns className="w-3 h-3" />
              <span>{t.viewColumns}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 text-[10px]">
            <button
              onClick={() => applyPreset('hajj_standard')}
              className={`px-2 py-1 rounded font-semibold transition text-center cursor-pointer ${
                tableViewPreset === 'hajj_standard' ? 'bg-[#714B67] text-white' : 'bg-white dark:bg-[#232f4c] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2b395b] hover:bg-gray-100 dark:hover:bg-[#2b395b]'
              }`}
            >
              {lang === 'ar' ? 'المعتمد للحج' : 'Hajj Standard'}
            </button>
            <button
              onClick={() => applyPreset('all_24')}
              className={`px-2 py-1 rounded font-semibold transition text-center cursor-pointer ${
                tableViewPreset === 'all_24' ? 'bg-[#714B67] text-white' : 'bg-white dark:bg-[#232f4c] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2b395b] hover:bg-gray-100 dark:hover:bg-[#2b395b]'
              }`}
            >
              {lang === 'ar' ? 'كامل 24 حقل' : 'All 24 Cols'}
            </button>
          </div>
        </div>

        {/* FILTERS Section */}
        <div className="p-3 border-b border-gray-200 dark:border-[#263352]">
          <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>{lang === 'ar' ? 'التصفية والتصنيف' : 'Filters'}</span>
            <Filter className="w-3 h-3 text-gray-400 dark:text-gray-500" />
          </h3>
          <ul className="space-y-0.5">
            <li>
              <button
                onClick={() => { setActiveFilter('all'); setCurrentPage(1); }}
                className={`w-full text-start px-2.5 py-1.5 rounded text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-[#714B67]/10 dark:bg-[#714B67]/30 text-[#714B67] dark:text-purple-300 font-semibold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a233a]'
                }`}
              >
                <span>{t.allRecords}</span>
                <span className="text-[11px] text-gray-400 dark:text-gray-500 font-mono">{customers.length}</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => { setActiveFilter('confirmed'); setCurrentPage(1); }}
                className={`w-full text-start px-2.5 py-1.5 rounded text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                  activeFilter === 'confirmed'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-semibold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a233a]'
                }`}
              >
                <span>{t.confirmed}</span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                  {customers.filter(c => c.reservation_status === 'مؤكد' || c.reservation_status?.toLowerCase() === 'confirmed').length}
                </span>
              </button>
            </li>
            <li>
              <button
                onClick={() => { setActiveFilter('paid'); setCurrentPage(1); }}
                className={`w-full text-start px-2.5 py-1.5 rounded text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                  activeFilter === 'paid'
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-semibold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a233a]'
                }`}
              >
                <span>{t.paid}</span>
                <span className="text-[11px] text-blue-700 dark:text-blue-400 font-mono">
                  {customers.filter(c => c.payment_status === 'تم دفع الرسوم' || c.payment_status?.toLowerCase() === 'paid').length}
                </span>
              </button>
            </li>
            <li>
              <button
                onClick={() => { setActiveFilter('synced'); setCurrentPage(1); }}
                className={`w-full text-start px-2.5 py-1.5 rounded text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                  activeFilter === 'synced'
                    ? 'bg-[#714B67]/10 dark:bg-[#714B67]/30 text-[#714B67] dark:text-purple-300 font-semibold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a233a]'
                }`}
              >
                <span>{t.synced}</span>
                <span className="text-[11px] text-purple-700 dark:text-purple-400 font-mono">
                  {customers.filter(c => c.status === 'synced').length}
                </span>
              </button>
            </li>
          </ul>
        </div>

        {/* HAJJ PACKAGES Section (Fully Translated) */}
        {allUniquePackages.length > 0 && (
          <div className="p-3 border-b border-gray-200 dark:border-[#263352]">
            <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              {lang === 'ar' ? 'باقات الحج المعتمدة' : 'Hajj Packages'}
            </h3>
            <ul className="space-y-0.5 max-h-48 overflow-y-auto">
              <li>
                <button
                  onClick={() => { setSelectedPackage('all'); setCurrentPage(1); }}
                  className={`w-full text-start px-2 py-1 rounded text-xs transition cursor-pointer ${
                    selectedPackage === 'all' ? 'text-[#714B67] dark:text-purple-300 font-semibold bg-gray-100 dark:bg-[#1a233a]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a233a]'
                  }`}
                >
                  {lang === 'ar' ? 'جميع الباقات' : 'All Packages'}
                </button>
              </li>
              {allUniquePackages.map(pkg => {
                const pkgTranslated = translateHajjPackage(pkg, lang);
                return (
                  <li key={pkg}>
                    <button
                      onClick={() => { setSelectedPackage(pkg); setCurrentPage(1); }}
                      className={`w-full text-start px-2 py-1 rounded text-xs truncate transition flex items-center justify-between cursor-pointer ${
                        selectedPackage === pkg ? 'text-[#714B67] dark:text-purple-300 font-semibold bg-gray-100 dark:bg-[#1a233a]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a233a]'
                      }`}
                      title={pkgTranslated}
                    >
                      <span className="truncate">{pkgTranslated}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                        {customers.filter(c => c.hajj_package === pkg).length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* CAMPS Section */}
        {allUniqueCamps.length > 0 && (
          <div className="p-3 border-b border-gray-200 dark:border-[#263352]">
            <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              {lang === 'ar' ? 'مخيمات المشاعر' : 'Camps'}
            </h3>
            <ul className="space-y-0.5 max-h-36 overflow-y-auto">
              <li>
                <button
                  onClick={() => { setSelectedCamp('all'); setCurrentPage(1); }}
                  className={`w-full text-start px-2 py-1 rounded text-xs transition cursor-pointer ${
                    selectedCamp === 'all' ? 'text-[#714B67] dark:text-purple-300 font-semibold bg-gray-100 dark:bg-[#1a233a]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a233a]'
                  }`}
                >
                  {lang === 'ar' ? 'جميع المخيمات' : 'All Camps'}
                </button>
              </li>
              {allUniqueCamps.map(camp => (
                <li key={camp}>
                  <button
                    onClick={() => { setSelectedCamp(camp); setCurrentPage(1); }}
                    className={`w-full text-start px-2 py-1 rounded text-xs truncate transition flex items-center justify-between cursor-pointer ${
                      selectedCamp === camp ? 'text-[#714B67] dark:text-purple-300 font-semibold bg-gray-100 dark:bg-[#1a233a]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a233a]'
                    }`}
                    title={camp}
                  >
                    <span className="truncate">{camp}</span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                      {customers.filter(c => c.camp_number === camp).length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

      </aside>

      {/* 2. Main Section Data Table */}
      <section className="flex-1 flex flex-col bg-white dark:bg-[#0e1726] overflow-hidden h-full">
        
        {/* Column Manager Drawer if Open */}
        {isColumnManagerOpen && (
          <div className="p-3 bg-slate-50 dark:bg-[#1a233a] border-b border-gray-300 dark:border-[#263352] text-xs animate-in fade-in slide-in-from-top-2 duration-150 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Columns className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                <span className="font-bold text-gray-800 dark:text-gray-100">
                  {lang === 'ar' ? 'تحديد وتخصيص الأعمدة الظاهرة في الجدول (24 حقل)' : 'Customize Visible Columns (24 Columns)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setVisibleColumnKeys(ALL_TABLE_COLUMNS.map(c => c.key as string))}
                  className="px-2 py-0.5 text-xs text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'تحديد الكل' : 'Select All'}
                </button>
                <button
                  onClick={() => setVisibleColumnKeys(ALL_TABLE_COLUMNS.filter(c => c.defaultVisible).map(c => c.key as string))}
                  className="px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'الافتراضي' : 'Default'}
                </button>
                <button
                  onClick={() => setIsColumnManagerOpen(false)}
                  className="px-2.5 py-0.5 bg-[#714B67] text-white rounded text-xs font-semibold cursor-pointer"
                >
                  {lang === 'ar' ? 'تم' : 'Done'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {ALL_TABLE_COLUMNS.map(col => {
                const isChecked = visibleColumnKeys.includes(col.key as string);
                return (
                  <label
                    key={col.key as string}
                    className={`flex items-center gap-1.5 p-1.5 rounded border text-[11px] cursor-pointer transition ${
                      isChecked ? 'bg-white dark:bg-[#232f4c] border-[#714B67] dark:border-purple-500 text-[#714B67] dark:text-purple-300 font-semibold' : 'bg-gray-100 dark:bg-[#131b2e] border-gray-200 dark:border-[#263352] text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleColumnKey(col.key as string)}
                      className="rounded border-gray-300 text-[#714B67] focus:ring-[#714B67]"
                    />
                    <span className="truncate">{lang === 'ar' ? col.labelAr : col.labelEn}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Selection Banner: when items on current page or all database are selected */}
        {isPageAllSelected && paginatedCustomers.length > 0 && (
          <div className="bg-purple-50 dark:bg-purple-950/60 border-b border-purple-200 dark:border-purple-800 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 text-purple-950 dark:text-purple-200 font-medium shrink-0 animate-in fade-in duration-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
              <span>
                {isAllDatabaseSelected
                  ? (lang === 'ar' 
                      ? `تم تحديد جميع السجلات في قاعدة البيانات بالكامل (${customers.length} سجل).` 
                      : `All ${customers.length} records in the entire database are selected.`)
                  : (lang === 'ar' 
                      ? `تم تحديد كافة الحجاج في هذه الصفحة (${paginatedCustomers.length} سجل).` 
                      : `All ${paginatedCustomers.length} records on this page are selected.`)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {!isAllDatabaseSelected && onSelectAllRecords && customers.length > paginatedCustomers.length && (
                <button
                  type="button"
                  onClick={onSelectAllRecords}
                  className="text-xs font-bold text-[#714B67] dark:text-purple-300 hover:underline bg-white dark:bg-[#1a233a] px-2.5 py-1 rounded border border-purple-300 dark:border-purple-700 shadow-2xs cursor-pointer"
                >
                  {lang === 'ar' ? `تحديد كافة السجلات في جميع الصفحات (${customers.length} سجل)` : `Select all ${customers.length} records across all pages`}
                </button>
              )}
              {onClearSelection && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-gray-200 underline cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء التحديد' : 'Clear selection'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Table Container */}
        <div className="flex-1 overflow-x-auto overflow-y-auto min-h-0 bg-white dark:bg-[#0e1726]">
          {customers.length === 0 ? (
            <div className="py-20 px-4 text-center max-w-md mx-auto">
              <div className="w-14 h-14 bg-[#714B67]/10 dark:bg-[#714B67]/30 rounded-2xl flex items-center justify-center mx-auto text-[#714B67] dark:text-purple-300 mb-3 border border-[#714B67]/20 dark:border-[#714B67]/40 shadow-xs">
                <Building2 className="w-7 h-7 text-[#714B67] dark:text-purple-400" />
              </div>
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-1">
                {lang === 'ar' ? 'قاعدة بيانات الحجاج مفرغة وجاهزة' : 'Pilgrim Database is Ready & Empty'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-5">
                {lang === 'ar' 
                  ? 'لم يتم تسجيل أي حاج بعد. يمكنك الآن إضافة حاج جديد، أو استيراد كشف إكسل، أو إدخال البيانات سريعاً من الشريط العلوي.' 
                  : 'No pilgrims registered yet. You can add a new pilgrim, import an Excel sheet, or use quick entry above.'}
              </p>
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={onOpenNewCustomer}
                  className="px-4 py-2 bg-[#714B67] hover:bg-[#593b52] text-white text-xs rounded-lg font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{lang === 'ar' ? '+ إضافة حاج / عميل جديد' : '+ Add New Pilgrim'}</span>
                </button>
                {onOpenAIExtract && (
                  <button
                    type="button"
                    onClick={onOpenAIExtract}
                    className="px-3.5 py-2 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-[#714B67] dark:text-purple-300 border border-[#714B67]/30 dark:border-purple-700 text-xs rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إدخال ذكي بالذكاء الاصطناعي' : 'AI Smart Entry'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : paginatedCustomers.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="w-12 h-12 bg-[#714B67]/10 dark:bg-[#714B67]/30 rounded-xl flex items-center justify-center mx-auto text-[#714B67] dark:text-purple-300 mb-3">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                {lang === 'ar' ? 'لا توجد سجلات مطابقة للبحث أو التصفية' : 'No matching records found'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1 mb-4">
                {lang === 'ar' ? 'يمكنك إعادة ضبط الفلاتر لعرض كافة حجاج الداخل.' : 'Try resetting your filter or clearing search terms.'}
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setActiveFilter('all');
                    setSelectedPackage('all');
                    setSelectedCamp('all');
                    setSelectedGender('all');
                    if (onSearchChange) onSearchChange('');
                    setLocalSearch('');
                  }}
                  className="px-3.5 py-1.5 bg-[#714B67] hover:bg-[#593b52] text-white text-xs rounded font-medium shadow-xs cursor-pointer"
                >
                  {lang === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
                </button>
              </div>
            </div>
          ) : viewMode === 'kanban' ? (
            /* Kanban View */
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 bg-gray-50 dark:bg-[#0e1726]">
              {paginatedCustomers.map(customer => {
                const isSelected = selectedIds.includes(customer.id);
                return (
                  <div
                    key={customer.id}
                    className={`p-3 rounded border border-gray-200 dark:border-[#263352] bg-white dark:bg-[#131b2e] hover:border-[#714B67] dark:hover:border-purple-400 hover:shadow-xs transition relative group cursor-pointer ${
                      isSelected ? 'ring-2 ring-[#714B67] dark:ring-purple-400 bg-[#714B67]/5 dark:bg-purple-950/40' : ''
                    }`}
                    onClick={() => onEditCustomer(customer)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded ${customer.is_company ? 'bg-purple-100 dark:bg-purple-900/60 text-[#714B67] dark:text-purple-300' : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300'}`}>
                          {customer.is_company ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-[#714B67] dark:text-purple-300 group-hover:underline truncate max-w-[150px]">
                            {customer.name}
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                            {customer.national_id || customer.vat?.slice(0, 10) || ''}
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={e => {
                          e.stopPropagation();
                          onToggleSelect(customer.id);
                        }}
                        className="rounded border-gray-300 text-[#714B67] focus:ring-[#714B67]"
                      />
                    </div>

                    <div className="mt-2 space-y-1 text-[11px] text-gray-600 dark:text-gray-300">
                      {customer.reservation_no && (
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-gray-400 dark:text-gray-500">{t.colReservationNo}:</span>
                          <span className="font-bold text-purple-900 dark:text-purple-300">{customer.reservation_no}</span>
                        </div>
                      )}
                      {customer.hajj_package && (
                        <div className="truncate text-gray-800 dark:text-gray-200 font-semibold">{translateHajjPackage(customer.hajj_package, lang)}</div>
                      )}
                      {customer.camp_number && (
                        <div className="flex items-center justify-between text-[10px]">
                          <span>{t.colCampNo}: {customer.camp_number}</span>
                          <span>{customer.assembly_point || customer.city}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-100 dark:border-[#263352] flex items-center justify-between text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800">
                        {translateHajjTerm(customer.reservation_status, lang)}
                      </span>
                      <span className="font-mono text-gray-500 dark:text-gray-400">{customer.mobile || customer.phone}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* High Density 24-Column Data Table with Vertical & Horizontal Scroll */
            <table className="w-full text-xs border-collapse text-start whitespace-nowrap">
              <thead className="sticky top-0 bg-[#f8f9fa] dark:bg-[#131b2e] border-b border-gray-300 dark:border-[#263352] z-10 select-none text-[11px] shadow-2xs">
                <tr className="text-gray-700 dark:text-gray-200 font-bold">
                  <th className="w-10 px-3 py-2.5 text-center bg-[#f8f9fa] dark:bg-[#131b2e]">
                    <input
                      type="checkbox"
                      checked={isPageAllSelected}
                      onChange={handleHeaderCheckboxToggle}
                      className="rounded border-gray-300 text-[#714B67] focus:ring-[#714B67] cursor-pointer"
                      title={lang === 'ar' ? 'تحديد كافة سجلات الصفحة الحالية' : 'Select all records on this page'}
                    />
                  </th>
                  {ALL_TABLE_COLUMNS.filter(col => visibleColumnKeys.includes(col.key as string)).map(col => (
                    <th
                      key={col.key as string}
                      onClick={() => handleSort(col.key as keyof CustomerPartner)}
                      className="px-3 py-2.5 cursor-pointer hover:bg-gray-200/70 dark:hover:bg-[#1a233a] transition bg-[#f8f9fa] dark:bg-[#131b2e]"
                    >
                      <div className="flex items-center gap-1">
                        <span>{lang === 'ar' ? col.labelAr : col.labelEn}</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-400" />
                      </div>
                    </th>
                  ))}
                  <th className="px-3 py-2.5 text-center bg-[#f8f9fa] dark:bg-[#131b2e]">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#1e293b] text-[11px]">
                {paginatedCustomers.map(customer => {
                  const isSelected = selectedIds.includes(customer.id);

                  return (
                    <tr
                      key={customer.id}
                      className={`hover:bg-purple-50/50 dark:hover:bg-purple-950/20 group transition-colors ${
                        isSelected ? 'bg-[#714B67]/10 dark:bg-[#714B67]/25' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(customer.id)}
                          className="rounded border-gray-300 text-[#714B67] focus:ring-[#714B67] cursor-pointer"
                        />
                      </td>

                      {/* Dynamic Columns Rendering */}
                      {ALL_TABLE_COLUMNS.filter(col => visibleColumnKeys.includes(col.key as string)).map(col => (
                        <td key={col.key as string} className="px-3 py-2">
                          {renderCellContent(customer, col.key as string)}
                        </td>
                      ))}

                      {/* Row Actions */}
                      <td className="px-3 py-2 text-center">
                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEditCustomer(customer)}
                            className="p-1 text-gray-500 dark:text-gray-400 hover:text-[#714B67] dark:hover:text-purple-300 rounded hover:bg-gray-100 dark:hover:bg-[#1a233a] cursor-pointer"
                            title={t.edit}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDuplicateCustomer(customer)}
                            className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-700 dark:hover:text-blue-300 rounded hover:bg-gray-100 dark:hover:bg-[#1a233a] text-[10px] font-bold cursor-pointer"
                            title={t.duplicate}
                          >
                            2x
                          </button>
                          <button
                            onClick={() => onDeleteCustomer(customer.id)}
                            className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            title={t.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 3. Footer Bar with Page Size, Dual Delete Options & Pagination */}
        <div className="h-11 bg-gray-50 dark:bg-[#131b2e] border-t border-gray-300 dark:border-[#263352] flex items-center justify-between px-4 text-xs text-gray-600 dark:text-gray-300 shrink-0 select-none flex-wrap gap-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            {filteredCustomers.length > 0 ? (
              <span>
                {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredCustomers.length)} {lang === 'ar' ? 'من' : 'of'} {filteredCustomers.length} {lang === 'ar' ? 'سجل' : 'records'}
              </span>
            ) : (
              <span>0 {lang === 'ar' ? 'سجلات' : 'records'}</span>
            )}
            
            {/* Page Size Selector */}
            <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
              <span>{lang === 'ar' ? 'عرض:' : 'Show:'}</span>
              <select
                value={pageSize}
                onChange={e => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-1.5 py-0.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-800 dark:text-gray-200 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#714B67]"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            {/* Option 1: Delete Selected (on current page / selected) */}
            {selectedIds.length > 0 && onDeleteSelected && (
              <button
                type="button"
                onClick={onDeleteSelected}
                className="flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[11px] font-bold transition shadow-xs cursor-pointer"
                title={lang === 'ar' ? 'حذف السجلات المحددة في الصفحة' : 'Delete Selected Records'}
              >
                <Trash2 className="w-3 h-3" />
                <span>{lang === 'ar' ? `حذف المحدد في الصفحة (${selectedIds.length})` : `Delete Page Selected (${selectedIds.length})`}</span>
              </button>
            )}

            {/* Option 2: Delete ALL Database Records */}
            {customers.length > 0 && onDeleteAllRecords && (
              <button
                type="button"
                onClick={onDeleteAllRecords}
                className="flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-[#1a233a] border border-red-300 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-700 dark:text-red-400 rounded text-[11px] font-bold transition shadow-xs cursor-pointer"
                title={lang === 'ar' ? 'حذف كافة البيانات بالكامل وتفريغ قاعدة البيانات' : 'Delete all records from database'}
              >
                <Trash2 className="w-3 h-3 text-red-500" />
                <span>{lang === 'ar' ? `حذف كل البيانات (${customers.length})` : `Wipe All (${customers.length})`}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex gap-2 items-center text-gray-600 dark:text-gray-400 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{lang === 'ar' ? 'قاعدة بيانات حجاج الداخل الرسمية (24 حقل)' : 'Official Domestic Pilgrims Database'}</span>
            </div>

            <div className="flex gap-1 items-center">
              <button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-2 py-0.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#232f4c] disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
              >
                {isRtl ? '>' : '<'}
              </button>
              <span className="px-1.5 text-[11px] text-gray-600 dark:text-gray-400 font-mono">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-2 py-0.5 border border-gray-300 dark:border-[#2b395b] rounded bg-white dark:bg-[#1a233a] text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#232f4c] disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
              >
                {isRtl ? '<' : '>'}
              </button>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};
