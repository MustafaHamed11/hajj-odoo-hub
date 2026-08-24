import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserCheck, 
  CreditCard, 
  Bus, 
  MapPin, 
  Award, 
  ShieldCheck, 
  AlertTriangle, 
  Filter, 
  Download, 
  Printer, 
  PieChart as PieChartIcon, 
  BarChart3, 
  TrendingUp, 
  Layers, 
  CheckCircle2, 
  Clock, 
  Building, 
  Globe2, 
  User, 
  Sparkles,
  ArrowUpRight,
  RefreshCw,
  Search
} from 'lucide-react';
import { CustomerPartner } from '../types';
import { Language, translateHajjPackage, translateHajjTerm } from '../utils/i18n';

interface AnalyticsDashboardProps {
  customers: CustomerPartner[];
  lang: Language;
  onNavigateToTable?: () => void;
  onFilterByQuery?: (filterKey: string, value: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  customers,
  lang,
  onNavigateToTable,
  onFilterByQuery,
}) => {
  const isRtl = lang === 'ar';

  // Filters state for dynamic in-dashboard analytics slicing
  const [selectedCampFilter, setSelectedCampFilter] = useState<string>('all');
  const [selectedPackageFilter, setSelectedPackageFilter] = useState<string>('all');
  const [selectedGenderFilter, setSelectedGenderFilter] = useState<string>('all');
  const [selectedPermitFilter, setSelectedPermitFilter] = useState<string>('all');
  const [nationalitySearch, setNationalitySearch] = useState<string>('');

  // 1. Filtered Dataset
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Camp filter
      if (selectedCampFilter !== 'all') {
        const camp = c.camp_number || '10041';
        if (camp !== selectedCampFilter) return false;
      }
      // Package filter
      if (selectedPackageFilter !== 'all') {
        const pkg = c.hajj_package || 'باقة 1 - ضيافة بلس';
        if (pkg !== selectedPackageFilter) return false;
      }
      // Gender filter
      if (selectedGenderFilter !== 'all') {
        const g = (c.gender || '').toLowerCase();
        if (selectedGenderFilter === 'male') {
          if (g !== 'ذكر' && g !== 'male') return false;
        } else if (selectedGenderFilter === 'female') {
          if (g !== 'أنثى' && g !== 'female') return false;
        }
      }
      // Permit / Nusuk Filter
      if (selectedPermitFilter !== 'all') {
        const hasPermit = c.nusuk_card_issued === true || c.nusuk_card_issued === 'true' || c.status === 'ready' || c.status === 'synced';
        if (selectedPermitFilter === 'has_permit' && !hasPermit) return false;
        if (selectedPermitFilter === 'no_permit' && hasPermit) return false;
      }
      return true;
    });
  }, [customers, selectedCampFilter, selectedPackageFilter, selectedGenderFilter, selectedPermitFilter]);

  const totalFiltered = filteredCustomers.length;
  const totalAll = customers.length || 1;

  // 2. Dynamic Unique Options
  const uniqueCamps = useMemo(() => {
    const set = new Set<string>();
    customers.forEach(c => {
      if (c.camp_number) set.add(c.camp_number);
    });
    if (set.size === 0) set.add('10041');
    return Array.from(set);
  }, [customers]);

  const uniquePackages = useMemo(() => {
    const set = new Set<string>();
    customers.forEach(c => {
      if (c.hajj_package) set.add(c.hajj_package);
    });
    if (set.size === 0) set.add('باقة 1 - ضيافة بلس');
    return Array.from(set);
  }, [customers]);

  // 3. Gender Metrics (ذكر / أنثى)
  const genderStats = useMemo(() => {
    let male = 0;
    let female = 0;
    let unspecified = 0;

    filteredCustomers.forEach(c => {
      const g = (c.gender || '').trim().toLowerCase();
      if (g === 'ذكر' || g === 'male') {
        male++;
      } else if (g === 'أنثى' || g === 'female') {
        female++;
      } else {
        unspecified++;
      }
    });

    const malePct = totalFiltered > 0 ? Math.round((male / totalFiltered) * 100) : 0;
    const femalePct = totalFiltered > 0 ? Math.round((female / totalFiltered) * 100) : 0;

    return { male, female, unspecified, malePct, femalePct };
  }, [filteredCustomers, totalFiltered]);

  // 4. Permit & Nusuk Card Stats (مع تصريح / بطاقة نسك vs بدون تصريح)
  const permitStats = useMemo(() => {
    let permitIssued = 0;
    let permitPending = 0;
    let nusukIssued = 0;
    let tafweejReady = 0;

    filteredCustomers.forEach(c => {
      const isIssued = c.nusuk_card_issued === true || c.nusuk_card_issued === 'true' || c.status === 'ready' || c.status === 'synced';
      if (isIssued) {
        permitIssued++;
        nusukIssued++;
      } else {
        permitPending++;
      }

      if (c.tafweej_ready === true || c.tafweej_ready === 'true' || c.status === 'ready' || c.status === 'synced') {
        tafweejReady++;
      }
    });

    const permitPct = totalFiltered > 0 ? Math.round((permitIssued / totalFiltered) * 100) : 0;
    const pendingPct = totalFiltered > 0 ? 100 - permitPct : 0;
    const tafweejPct = totalFiltered > 0 ? Math.round((tafweejReady / totalFiltered) * 100) : 0;

    return { permitIssued, permitPending, nusukIssued, tafweejReady, permitPct, pendingPct, tafweejPct };
  }, [filteredCustomers, totalFiltered]);

  // 5. Nationality Breakdown (الجنسيات)
  const nationalityStats = useMemo(() => {
    const map = new Map<string, { total: number; male: number; female: number; permits: number }>();

    filteredCustomers.forEach(c => {
      const rawNat = c.nationality || (c.country_name === 'Saudi Arabia' || c.country_name === 'المملكة العربية السعودية' ? 'السعودية' : c.country_name) || 'السعودية';
      const nat = rawNat.trim();
      const current = map.get(nat) || { total: 0, male: 0, female: 0, permits: 0 };
      current.total++;

      const g = (c.gender || '').toLowerCase();
      if (g === 'ذكر' || g === 'male') current.male++;
      else if (g === 'أنثى' || g === 'female') current.female++;

      if (c.nusuk_card_issued === true || c.nusuk_card_issued === 'true' || c.status === 'ready' || c.status === 'synced') {
        current.permits++;
      }

      map.set(nat, current);
    });

    const list = Array.from(map.entries()).map(([nat, data]) => ({
      nationality: nat,
      count: data.total,
      percentage: totalFiltered > 0 ? Math.round((data.total / totalFiltered) * 100) : 0,
      male: data.male,
      female: data.female,
      permits: data.permits,
    }));

    // Sort descending by count
    list.sort((a, b) => b.count - a.count);

    return list;
  }, [filteredCustomers, totalFiltered]);

  // Filtered nationality list for search box
  const filteredNationalityList = useMemo(() => {
    if (!nationalitySearch.trim()) return nationalityStats;
    const q = nationalitySearch.toLowerCase().trim();
    return nationalityStats.filter(n => n.nationality.toLowerCase().includes(q));
  }, [nationalityStats, nationalitySearch]);

  // 6. Packages Breakdown (الباقات)
  const packageStats = useMemo(() => {
    const map = new Map<string, number>();
    filteredCustomers.forEach(c => {
      const pkg = c.hajj_package || 'باقة 1 - ضيافة بلس';
      map.set(pkg, (map.get(pkg) || 0) + 1);
    });

    const list = Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
      percentage: totalFiltered > 0 ? Math.round((count / totalFiltered) * 100) : 0,
    }));
    list.sort((a, b) => b.count - a.count);
    return list;
  }, [filteredCustomers, totalFiltered]);

  // 7. Camp Distribution (المخيمات)
  const campStats = useMemo(() => {
    const map = new Map<string, number>();
    filteredCustomers.forEach(c => {
      const camp = c.camp_number || '10041';
      map.set(camp, (map.get(camp) || 0) + 1);
    });

    return Array.from(map.entries()).map(([camp, count]) => ({
      camp,
      count,
      percentage: totalFiltered > 0 ? Math.round((count / totalFiltered) * 100) : 0,
    }));
  }, [filteredCustomers, totalFiltered]);

  // 8. Payment Status (حالة السداد)
  const paymentStats = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let partial = 0;

    filteredCustomers.forEach(c => {
      const pay = (c.payment_status || c.property_payment_term_id || '').toLowerCase();
      if (pay.includes('سداد') || pay.includes('مدفوع') || pay.includes('paid') || pay.includes('تم') || pay.includes('30')) {
        paid++;
      } else if (pay.includes('جزئي') || pay.includes('partial')) {
        partial++;
      } else {
        pending++;
      }
    });

    const paidPct = totalFiltered > 0 ? Math.round((paid / totalFiltered) * 100) : 0;
    const pendingPct = totalFiltered > 0 ? Math.round((pending / totalFiltered) * 100) : 0;
    const partialPct = totalFiltered > 0 ? 100 - paidPct - pendingPct : 0;

    return { paid, pending, partial, paidPct, pendingPct, partialPct };
  }, [filteredCustomers, totalFiltered]);

  // 9. Tafweej & Bus Allocation (توزيع الحافلات والتفويج)
  const tafweejStats = useMemo(() => {
    let busAssigned = 0;
    let busUnassigned = 0;
    const transportModes = new Map<string, number>();

    filteredCustomers.forEach(c => {
      if (c.seat_bus_allocation || c.bus_number) {
        busAssigned++;
      } else {
        busUnassigned++;
      }

      const mode = c.transport_mode || 'حافلة نقل جماعي';
      transportModes.set(mode, (transportModes.get(mode) || 0) + 1);
    });

    const assignedPct = totalFiltered > 0 ? Math.round((busAssigned / totalFiltered) * 100) : 0;
    const transportList = Array.from(transportModes.entries()).map(([mode, count]) => ({
      mode,
      count,
      percentage: totalFiltered > 0 ? Math.round((count / totalFiltered) * 100) : 0,
    }));

    return { busAssigned, busUnassigned, assignedPct, transportList };
  }, [filteredCustomers, totalFiltered]);

  // 10. Assembly Points & Hubs (نقاط التجمع)
  const assemblyStats = useMemo(() => {
    const map = new Map<string, number>();
    filteredCustomers.forEach(c => {
      const point = c.assembly_point || c.city || 'مكة المكرمة';
      map.set(point, (map.get(point) || 0) + 1);
    });

    const list = Array.from(map.entries()).map(([point, count]) => ({
      point,
      count,
      percentage: totalFiltered > 0 ? Math.round((count / totalFiltered) * 100) : 0,
    }));
    list.sort((a, b) => b.count - a.count);
    return list;
  }, [filteredCustomers, totalFiltered]);

  // 11. Reservation Types & Roles (مفرد vs عائلة، رئيسي vs مرافق)
  const reservationTypeStats = useMemo(() => {
    let single = 0;
    let family = 0;
    let mainRole = 0;
    let companionRole = 0;

    filteredCustomers.forEach(c => {
      const type = (c.reservation_type || '').toLowerCase();
      if (type.includes('عائل') || type.includes('family')) family++;
      else single++;

      const role = (c.pilgrim_role || '').toLowerCase();
      if (role.includes('مرافق') || role.includes('companion')) companionRole++;
      else mainRole++;
    });

    return { single, family, mainRole, companionRole };
  }, [filteredCustomers]);

  // Print Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-[#F8F9FA] dark:bg-[#0e1726] min-h-[calc(100vh-100px)] p-4 sm:p-6 space-y-6 font-sans select-none text-gray-900 dark:text-gray-100" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* 1. Header Bar with Title, Slicers, and Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#714B67] dark:bg-purple-900 text-white flex items-center justify-center shadow-xs">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span>{lang === 'ar' ? 'محلل البيانات والتقارير الإحصائية' : 'Hajj Data Analyst & Intelligence'}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                  {lang === 'ar' ? 'تحديث فوري' : 'Live Sync'}
                </span>
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                {lang === 'ar' 
                  ? 'لوحة تحليل شاملة لديموغرافيا الحجاج، التصاريح، بطاقات نسك، الباقات، الجاهزية والتفويج'
                  : 'Comprehensive analytical dashboard for pilgrim demographics, permits, Nusuk cards, and logistics'}
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Tools */}
        <div className="flex flex-wrap items-center gap-2">
          {onNavigateToTable && (
            <button
              onClick={onNavigateToTable}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] hover:bg-gray-50 dark:hover:bg-[#232f4c] text-gray-700 dark:text-gray-200 text-xs font-bold rounded-lg transition shadow-2xs cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-[#714B67] dark:text-purple-300" />
              <span>{lang === 'ar' ? 'عرض جدول الحجاج' : 'Open Pilgrims Table'}</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 dark:bg-purple-800 hover:bg-black dark:hover:bg-purple-900 text-white text-xs font-bold rounded-lg transition shadow-2xs cursor-pointer"
            title={lang === 'ar' ? 'طباعة تقرير التحليل البياني' : 'Print Analytics Report'}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'طباعة التقرير' : 'Print Report'}</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Analytical Filters Ribbon */}
      <div className="bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-gray-200 mb-3">
          <Filter className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
          <span>{lang === 'ar' ? 'تصفية وتقسيم البيانات التحليلية:' : 'Slice & Filter Dataset:'}</span>
          <span className="text-[11px] font-normal text-gray-500 dark:text-gray-400">
            ({lang === 'ar' ? `مطبق على ${totalFiltered} من إجمالي ${customers.length} سجل` : `Applied on ${totalFiltered} of ${customers.length} records`})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Camp Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
              {lang === 'ar' ? 'المخيم:' : 'Camp:'}
            </label>
            <select
              value={selectedCampFilter}
              onChange={e => setSelectedCampFilter(e.target.value)}
              className="w-full text-xs bg-gray-50 dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] rounded-lg px-2.5 py-1.5 font-medium text-gray-800 dark:text-gray-200 focus:bg-white dark:focus:bg-[#1a233a] focus:ring-1 focus:ring-[#714B67] focus:outline-none"
            >
              <option value="all">{lang === 'ar' ? 'جميع المخيمات' : 'All Camps'}</option>
              {uniqueCamps.map(c => (
                <option key={c} value={c}>{lang === 'ar' ? `مخيم ${c}` : `Camp ${c}`}</option>
              ))}
            </select>
          </div>

          {/* Package Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
              {lang === 'ar' ? 'نوع الباقة:' : 'Hajj Package:'}
            </label>
            <select
              value={selectedPackageFilter}
              onChange={e => setSelectedPackageFilter(e.target.value)}
              className="w-full text-xs bg-gray-50 dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] rounded-lg px-2.5 py-1.5 font-medium text-gray-800 dark:text-gray-200 focus:bg-white dark:focus:bg-[#1a233a] focus:ring-1 focus:ring-[#714B67] focus:outline-none"
            >
              <option value="all">{lang === 'ar' ? 'جميع الباقات' : 'All Packages'}</option>
              {uniquePackages.map(p => (
                <option key={p} value={p}>{translateHajjPackage(p, lang)}</option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
              {lang === 'ar' ? 'الجنس:' : 'Gender:'}
            </label>
            <select
              value={selectedGenderFilter}
              onChange={e => setSelectedGenderFilter(e.target.value)}
              className="w-full text-xs bg-gray-50 dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] rounded-lg px-2.5 py-1.5 font-medium text-gray-800 dark:text-gray-200 focus:bg-white dark:focus:bg-[#1a233a] focus:ring-1 focus:ring-[#714B67] focus:outline-none"
            >
              <option value="all">{lang === 'ar' ? 'الكل (ذكور وإناث)' : 'All Genders'}</option>
              <option value="male">{lang === 'ar' ? 'الذكور فقط' : 'Males Only'}</option>
              <option value="female">{lang === 'ar' ? 'الإناث فقط' : 'Females Only'}</option>
            </select>
          </div>

          {/* Permit / Nusuk Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
              {lang === 'ar' ? 'حالة التصريح ونسك:' : 'Permit & Nusuk Status:'}
            </label>
            <select
              value={selectedPermitFilter}
              onChange={e => setSelectedPermitFilter(e.target.value)}
              className="w-full text-xs bg-gray-50 dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] rounded-lg px-2.5 py-1.5 font-medium text-gray-800 dark:text-gray-200 focus:bg-white dark:focus:bg-[#1a233a] focus:ring-1 focus:ring-[#714B67] focus:outline-none"
            >
              <option value="all">{lang === 'ar' ? 'الكل' : 'All'}</option>
              <option value="has_permit">{lang === 'ar' ? 'مع تصريح / بطاقة صادرة' : 'Permit Issued'}</option>
              <option value="no_permit">{lang === 'ar' ? 'بدون تصريح / قيد الإجراء' : 'Permit Pending'}</option>
            </select>
          </div>

        </div>

        {/* Reset Slicers if any active */}
        {(selectedCampFilter !== 'all' || selectedPackageFilter !== 'all' || selectedGenderFilter !== 'all' || selectedPermitFilter !== 'all') && (
          <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-[#263352] flex items-center justify-between">
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">
              {lang === 'ar' ? 'يتم الآن عرض البيانات المصفاة فقط' : 'Displaying filtered dataset only'}
            </span>
            <button
              onClick={() => {
                setSelectedCampFilter('all');
                setSelectedPackageFilter('all');
                setSelectedGenderFilter('all');
                setSelectedPermitFilter('all');
              }}
              className="flex items-center gap-1 text-xs text-[#714B67] dark:text-purple-300 hover:underline font-bold cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{lang === 'ar' ? 'إعادة تعيين الفلاتر' : 'Reset All Filters'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Top Master Metric Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Pilgrims */}
        <div className="bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {lang === 'ar' ? 'إجمالي الحجاج' : 'Total Pilgrims'}
              </p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-gray-100 mt-1 font-mono">
                {totalFiltered.toLocaleString()}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-[#714B67] dark:text-purple-300 flex items-center justify-center border border-purple-100 dark:border-purple-800">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-[#263352]">
            <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-0.5">
              <CheckCircle2 className="w-3 h-3" />
              {permitStats.permitIssued} {lang === 'ar' ? 'مؤكد' : 'Confirmed'}
            </span>
            <span>•</span>
            <span className="text-gray-600 dark:text-gray-300 font-medium">
              {campStats.length} {lang === 'ar' ? 'مخيمات' : 'Camps'}
            </span>
          </div>
        </div>

        {/* Card 2: Gender Ratio */}
        <div className="bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {lang === 'ar' ? 'التوزيع حسب الجنس' : 'Gender Split'}
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-black text-blue-700 dark:text-blue-400 font-mono">
                  {genderStats.male} <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{lang === 'ar' ? 'ذكر' : 'M'}</span>
                </span>
                <span className="text-gray-300 dark:text-gray-600">/</span>
                <span className="text-xl font-black text-pink-600 dark:text-pink-400 font-mono">
                  {genderStats.female} <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{lang === 'ar' ? 'أنثى' : 'F'}</span>
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-800">
              <User className="w-6 h-6" />
            </div>
          </div>
          {/* Progress Bar for Gender */}
          <div className="mt-3 pt-2 border-t border-gray-100 dark:border-[#263352]">
            <div className="w-full bg-pink-100 dark:bg-pink-950/40 h-2 rounded-full overflow-hidden flex">
              <div className="bg-blue-600 h-full transition-all duration-500" style={{ width: `${genderStats.malePct}%` }}></div>
              <div className="bg-pink-500 h-full transition-all duration-500" style={{ width: `${genderStats.femalePct}%` }}></div>
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-mono font-semibold">
              <span className="text-blue-700 dark:text-blue-400">{genderStats.malePct}% {lang === 'ar' ? 'ذكور' : 'Males'}</span>
              <span className="text-pink-600 dark:text-pink-400">{genderStats.femalePct}% {lang === 'ar' ? 'إناث' : 'Females'}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Permits & Nusuk Cards */}
        <div className="bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {lang === 'ar' ? 'تصاريح الحج وبطاقة نسك' : 'Permits & Nusuk'}
              </p>
              <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 font-mono">
                {permitStats.permitIssued.toLocaleString()}{' '}
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 font-sans">
                  ({permitStats.permitPct}%)
                </span>
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-gray-100 dark:border-[#263352]">
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
              ✓ {permitStats.permitIssued} {lang === 'ar' ? 'مصدر ومعتمد' : 'Issued'}
            </span>
            <span className="text-amber-700 dark:text-amber-400 font-bold">
              ⏳ {permitStats.permitPending} {lang === 'ar' ? 'قيد الإصدار' : 'Pending'}
            </span>
          </div>
        </div>

        {/* Card 4: Tafweej & Bus Allocation */}
        <div className="bg-white dark:bg-[#131b2e] p-4 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {lang === 'ar' ? 'جاهزية التفويج وتوزيع الحافلات' : 'Tafweej & Bus Ready'}
              </p>
              <h3 className="text-2xl font-black text-[#714B67] dark:text-purple-300 mt-1 font-mono">
                {tafweejStats.assignedPct}%
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-[#714B67] dark:text-purple-300 flex items-center justify-center border border-purple-100 dark:border-purple-800">
              <Bus className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-gray-100 dark:border-[#263352]">
            <span className="text-purple-900 dark:text-purple-300 font-bold">
              🚍 {tafweejStats.busAssigned} {lang === 'ar' ? 'موزع على حافلة' : 'Assigned'}
            </span>
            <span className="text-gray-500 dark:text-gray-400 font-medium">
              {tafweejStats.busUnassigned} {lang === 'ar' ? 'بانتظار التوزيع' : 'Unassigned'}
            </span>
          </div>
        </div>

      </div>

      {/* 4. Main Analytics Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ===================== Column 1 & 2: Nationality & Demographics (Wide) ===================== */}
        <div className="lg:col-span-2 space-y-6">

          {/* Section: Nationality Breakdown Table & Interactive Ranking */}
          <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-100 dark:border-[#263352]">
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-[#714B67] dark:text-purple-400" />
                <div>
                  <h2 className="text-sm font-black text-gray-900 dark:text-gray-100">
                    {lang === 'ar' ? 'تحليل الجنسيات والدول' : 'Nationality & Country Breakdown'}
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                    {lang === 'ar' 
                      ? `تم رصد ${nationalityStats.length} جنسية بين حجاج الداخل المسجلين`
                      : `Detected ${nationalityStats.length} nationalities among registered pilgrims`}
                  </p>
                </div>
              </div>

              {/* Nationality Search Filter */}
              <div className="relative w-full sm:w-56">
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'بحث في الجنسيات...' : 'Search nationality...'}
                  value={nationalitySearch}
                  onChange={e => setNationalitySearch(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] rounded-lg pl-8 pr-8 py-1.5 text-gray-900 dark:text-gray-100 focus:bg-white dark:focus:bg-[#1a233a] focus:ring-1 focus:ring-[#714B67] focus:outline-none"
                />
                <Search className={`w-3.5 h-3.5 text-gray-400 dark:text-gray-500 absolute top-2.5 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
              </div>
            </div>

            {/* Nationality Bar Visuals (Top 5) */}
            <div className="my-4 space-y-2.5">
              <p className="text-[11px] font-bold text-gray-600 dark:text-gray-300">
                {lang === 'ar' ? 'أعلى 5 جنسيات مسجلة:' : 'Top 5 Nationalities:'}
              </p>
              {nationalityStats.slice(0, 5).map((item, idx) => (
                <div key={item.nationality} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-gray-800 dark:text-gray-200">
                      <span className="w-4 h-4 rounded-full bg-purple-100 dark:bg-purple-900/60 text-[#714B67] dark:text-purple-300 flex items-center justify-center font-bold text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{item.nationality}</span>
                    </span>
                    <span className="font-mono text-gray-700 dark:text-gray-300">
                      {item.count.toLocaleString()} <span className="text-gray-400 dark:text-gray-500 font-normal text-[11px]">({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-[#1a233a] h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        idx === 0 ? 'bg-[#714B67] dark:bg-purple-500' : idx === 1 ? 'bg-emerald-600' : idx === 2 ? 'bg-blue-600' : idx === 3 ? 'bg-amber-600' : 'bg-slate-600'
                      }`}
                      style={{ width: `${Math.max(item.percentage, 4)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Detailed Nationality Table */}
            <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 dark:border-[#263352]">
              <table className="w-full text-xs text-start">
                <thead className="bg-gray-50 dark:bg-[#1a233a] border-b border-gray-200 dark:border-[#263352] text-gray-700 dark:text-gray-200 font-bold">
                  <tr>
                    <th className="py-2.5 px-3 text-start">#</th>
                    <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'الجنسية' : 'Nationality'}</th>
                    <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'العدد' : 'Count'}</th>
                    <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'النسبة' : 'Share'}</th>
                    <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'ذكور / إناث' : 'Male / Female'}</th>
                    <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'التصاريح الصادرة' : 'Permits'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-[#263352]">
                  {filteredNationalityList.map((item, idx) => (
                    <tr key={item.nationality} className="hover:bg-gray-50/80 dark:hover:bg-[#1a233a]/60 transition font-medium">
                      <td className="py-2 px-3 text-gray-400 font-mono text-[11px]">{idx + 1}</td>
                      <td className="py-2 px-3 font-bold text-gray-900 dark:text-gray-100">{item.nationality}</td>
                      <td className="py-2 px-3 font-mono font-bold text-[#714B67] dark:text-purple-300">{item.count.toLocaleString()}</td>
                      <td className="py-2 px-3 font-mono text-gray-600 dark:text-gray-300">{item.percentage}%</td>
                      <td className="py-2 px-3">
                        <span className="text-blue-700 dark:text-blue-400 font-bold">{item.male}</span>
                        <span className="text-gray-400 mx-1">/</span>
                        <span className="text-pink-600 dark:text-pink-400 font-bold">{item.female}</span>
                      </td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800 text-[11px]">
                          {item.permits} {lang === 'ar' ? 'مصدر' : 'issued'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredNationalityList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-gray-400 dark:text-gray-500">
                        {lang === 'ar' ? 'لا توجد جنسيات مطابقة للبحث' : 'No nationalities match search criteria'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Hajj Packages & Camps Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Packages Card */}
            <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-[#263352]">
                <Layers className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                <h3 className="text-sm font-black text-gray-900 dark:text-gray-100">
                  {lang === 'ar' ? 'توزيع باقات الحج والضيافة' : 'Hajj Packages Split'}
                </h3>
              </div>

              <div className="space-y-3 pt-1">
                {packageStats.map(pkg => (
                  <div key={pkg.name} className="p-3 rounded-lg bg-gray-50 dark:bg-[#1a233a] border border-gray-200/70 dark:border-[#2b395b] space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-900 dark:text-gray-100">{translateHajjPackage(pkg.name, lang)}</span>
                      <span className="font-mono text-[#714B67] dark:text-purple-300">{pkg.count} ({pkg.percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-[#263352] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#714B67] dark:bg-purple-500 h-full rounded-full" style={{ width: `${pkg.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Camps Card */}
            <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-[#263352]">
                <Building className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-sm font-black text-gray-900 dark:text-gray-100">
                  {lang === 'ar' ? 'إشغال المخيمات ومواقع المشاعر' : 'Camp & Holy Site Occupancy'}
                </h3>
              </div>

              <div className="space-y-3 pt-1">
                {campStats.map(camp => (
                  <div key={camp.camp} className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>{lang === 'ar' ? `مخيم رقم ${camp.camp} (مشعر منى)` : `Camp No. ${camp.camp} (Mina)`}</span>
                      </span>
                      <span className="font-mono text-emerald-800 dark:text-emerald-300">{camp.count}</span>
                    </div>
                    <div className="w-full bg-emerald-200/60 dark:bg-emerald-900/60 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 dark:bg-emerald-400 h-full rounded-full" style={{ width: `${camp.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* ===================== Column 3: Logistics, Permits & Operations (Side Panel) ===================== */}
        <div className="space-y-6">

          {/* Permit & Nusuk Smart Card Deep-Dive */}
          <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-[#263352]">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <h3 className="text-sm font-black text-gray-900 dark:text-gray-100">
                {lang === 'ar' ? 'جاهزية التصاريح وبطاقات نسك' : 'Permits & Nusuk Clearance'}
              </h3>
            </div>

            {/* Circular Progress & Visual */}
            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-4 border-emerald-500 bg-white dark:bg-[#1a233a] text-emerald-800 dark:text-emerald-300 font-black text-xl font-mono shadow-xs">
                {permitStats.permitPct}%
              </div>
              <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                {lang === 'ar' ? 'نسبة اعتماد وإصدار التصاريح' : 'Permit Issuance Readiness'}
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                {lang === 'ar'
                  ? `تم إصدار ${permitStats.permitIssued} تصريح نظامي مطابق لاشتراطات وزارة الحج`
                  : `${permitStats.permitIssued} official permits issued and verified`}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-[#1a233a] border border-gray-200 dark:border-[#263352]">
                <span className="font-semibold text-gray-700 dark:text-gray-300">{lang === 'ar' ? 'تصاريح وبطاقات صادرة ومكتملة' : 'Permits Issued & Ready'}</span>
                <span className="font-mono font-black text-emerald-700 dark:text-emerald-400">{permitStats.permitIssued}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-[#1a233a] border border-gray-200 dark:border-[#263352]">
                <span className="font-semibold text-gray-700 dark:text-gray-300">{lang === 'ar' ? 'بانتظار التدقيق النهائي' : 'Pending Verification'}</span>
                <span className="font-mono font-black text-amber-700 dark:text-amber-400">{permitStats.permitPending}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-[#1a233a] border border-gray-200 dark:border-[#263352]">
                <span className="font-semibold text-gray-700 dark:text-gray-300">{lang === 'ar' ? 'جاهزية التفويج للمشاعر' : 'Tafweej Ready'}</span>
                <span className="font-mono font-black text-purple-700 dark:text-purple-400">{permitStats.tafweejReady}</span>
              </div>
            </div>
          </div>

          {/* Payment & Financial Breakdown */}
          <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-[#263352]">
              <CreditCard className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              <h3 className="text-sm font-black text-gray-900 dark:text-gray-100">
                {lang === 'ar' ? 'حالة السداد والرسوم' : 'Payment & Financial Status'}
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <span className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  {lang === 'ar' ? 'تم سداد الرسوم بالكامل' : 'Fully Paid'}
                </span>
                <span className="font-mono font-black text-emerald-800 dark:text-emerald-300">{paymentStats.paid} ({paymentStats.paidPct}%)</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  {lang === 'ar' ? 'سداد جزئي / دفعات' : 'Partial / Installments'}
                </span>
                <span className="font-mono font-black text-amber-800 dark:text-amber-300">{paymentStats.partial} ({paymentStats.partialPct}%)</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                <span className="font-bold text-red-900 dark:text-red-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  {lang === 'ar' ? 'غير مسدد / بانتظار التحصيل' : 'Pending Payment'}
                </span>
                <span className="font-mono font-black text-red-800 dark:text-red-300">{paymentStats.pending} ({paymentStats.pendingPct}%)</span>
              </div>
            </div>
          </div>

          {/* Reservation Types & Assembly Hubs */}
          <div className="bg-white dark:bg-[#131b2e] p-5 rounded-xl border border-gray-200 dark:border-[#263352] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-[#263352]">
              <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h3 className="text-sm font-black text-gray-900 dark:text-gray-100">
                {lang === 'ar' ? 'نقاط التجمع والوصول' : 'Assembly & Departure Hubs'}
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              {assemblyStats.slice(0, 4).map(hub => (
                <div key={hub.point} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-[#1a233a] border border-gray-200 dark:border-[#263352]">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{hub.point}</span>
                  <span className="font-mono font-bold text-gray-600 dark:text-gray-400">{hub.count} ({hub.percentage}%)</span>
                </div>
              ))}
            </div>

            {/* Solo vs Family */}
            <div className="pt-2 border-t border-gray-100 dark:border-[#263352] grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-lg border border-purple-100 dark:border-purple-800">
                <p className="text-[10px] text-purple-700 dark:text-purple-300 font-bold">{lang === 'ar' ? 'حجوزات أفراد' : 'Solo Bookings'}</p>
                <p className="text-base font-black text-purple-900 dark:text-purple-200 font-mono mt-0.5">{reservationTypeStats.single}</p>
              </div>
              <div className="p-2 bg-pink-50 dark:bg-pink-950/50 rounded-lg border border-pink-100 dark:border-pink-800">
                <p className="text-[10px] text-pink-700 dark:text-pink-300 font-bold">{lang === 'ar' ? 'حجوزات عوائل' : 'Family Bookings'}</p>
                <p className="text-base font-black text-pink-900 dark:text-pink-200 font-mono mt-0.5">{reservationTypeStats.family}</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 5. Executive Summary & Ministry Compliance Footer */}
      <div className="p-4 bg-gradient-to-r from-[#714B67] to-[#4b3244] dark:from-purple-950 dark:to-indigo-950 rounded-xl text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm border border-purple-900/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h4 className="text-sm font-bold">
              {lang === 'ar' ? 'مطابقة بيانات وزارة الحج والعمرة ومنصة نسك' : 'Ministry of Hajj & Nusuk Full Compliance'}
            </h4>
            <p className="text-xs text-purple-100">
              {lang === 'ar'
                ? 'كافة التقارير والمؤشرات مطابقة للكود الموحد لحجاج الداخل للموسم الحالي 1447هـ'
                : 'All analytical reports strictly conform with official 1447H Domestic Pilgrim specifications'}
            </p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-white text-[#714B67] hover:bg-gray-100 rounded-lg font-bold text-xs transition shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          <span>{lang === 'ar' ? 'طباعة تقرير التحليل البياني' : 'Print Analytics Report'}</span>
        </button>
      </div>

    </div>
  );
};
