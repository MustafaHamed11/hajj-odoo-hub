import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

export type Language = 'ar' | 'en';

export interface Translations {
  // Navigation
  appTitle: string;
  appSubtitle: string;
  customers: string;
  analytics: string;
  analyticsSubtitle: string;
  pilgrimsTable: string;
  ministryDR: string;
  quickAdd: string;
  importExport: string;
  importBtn: string;
  exportBtn: string;
  aiScan: string;
  syncOdoo: string;
  guide: string;
  searchPlaceholder: string;
  switchLang: string;
  
  // Table & Filters
  allRecords: string;
  domesticPilgrims: string;
  individual: string;
  companies: string;
  ready: string;
  warnings: string;
  synced: string;
  confirmed: string;
  paid: string;
  pendingPayment: string;
  totalRecords: string;
  selectedCount: string;
  clearSelection: string;
  bulkDelete: string;
  bulkPush: string;
  viewColumns: string;
  showAllColumns: string;
  compactView: string;
  detailedView: string;

  // Table Column Headers (24 fields)
  colReservationNo: string; // 1. رقم الحجز
  colNationalId: string; // 2. رقم الهوية / الإقامة
  colMobile: string; // 3. رقم الجوال
  colReservationType: string; // 4. نوع الحجز
  colCompanyCode: string; // 5. رمز الشركة
  colAssemblyPoint: string; // 6. نقطة التجمع / الفرع
  colName: string; // 7. اسم الحاج الكامل
  colGender: string; // 8. الجنس
  colBirthDate: string; // 9. تاريخ الميلاد
  colNationality: string; // 10. الجنسية
  colPackage: string; // 11. نوع الباقة
  colHospitality: string; // 12. فئة الضيافة
  colTransport: string; // 13. وسيلة النقل
  colCampNo: string; // 14. رقم المخيم
  colCompany: string; // 15. اسم المنشأة / الشركة
  colSitesLocation: string; // 16. موقع المشاعر
  colReservationDateHijri: string; // 17. تاريخ الحجز
  colStatus: string; // 18. حالة الحجز
  colPilgrimCategory: string; // 19. تصنيف الحاج
  colPilgrimRole: string; // 20. صفة الحاج
  colPaymentStatus: string; // 21. حالة السداد
  colNusukCard: string; // 22. بطاقة نسك
  colSeatBus: string; // 23. المقعد / الحافلة
  colTafweejReady: string; // 24. المطابقة والتفويج
  colActions: string;

  // Actions
  edit: string;
  delete: string;
  duplicate: string;
  save: string;
  cancel: string;
  close: string;
  confirm: string;
  view: string;
  loadSamples: string;
  loadPilgrimSheet: string;
  exportExcel: string;
  exportCSV: string;
  syncSuccess: string;
  
  // Stats
  statTotalPilgrims: string;
  statConfirmed: string;
  statPaid: string;
  statNusukIssued: string;
  statOdooSynced: string;
}

export const translations: Record<Language, Translations> = {
  ar: {
    // Navigation
    appTitle: 'نظام إدارة وتفويج حجاج الداخل',
    appSubtitle: 'شركة الرسالة لخدمات حجاج الداخل • منصة نسك الموحدة ومركز معلومات الحج',
    customers: 'سجل الحجاج',
    analytics: 'محلل البيانات والتقارير',
    analyticsSubtitle: 'لوحة القيادة والمؤشرات الإحصائية المتقدمة لحجاج الداخل والتفويج',
    pilgrimsTable: 'سجل الحجاج (الجدول)',
    ministryDR: 'وزارة الحج (OCI DR)',
    quickAdd: 'إضافة سريعة',
    importExport: 'استيراد / تصدير',
    importBtn: 'استيراد إكسل / CSV',
    exportBtn: 'تصدير كشف إكسل',
    aiScan: 'مسح الذكاء الاصطناعي',
    syncOdoo: 'المزامنة السحابية',
    guide: 'دليل النشر والاستضافة السحابية',
    searchPlaceholder: 'بحث بالاسم، رقم الهوية، رقم الحجز، الجوال، الباقة، المخيم...',
    switchLang: 'English',

    // Table & Filters
    allRecords: 'جميع السجلات',
    domesticPilgrims: 'حجاج الداخل (نسك)',
    individual: 'أفراد',
    companies: 'شركات ومؤسسات',
    ready: 'جاهز للاعتماد',
    warnings: 'تنبيهات وملاحظات',
    synced: 'تمت المزامنة',
    confirmed: 'حجوزات مؤكدة',
    paid: 'تم سداد الرسوم',
    pendingPayment: 'بانتظار السداد',
    totalRecords: 'إجمالي السجلات',
    selectedCount: 'سجل محدد',
    clearSelection: 'إلغاء التحديد',
    bulkDelete: 'حذف المحدد',
    bulkPush: 'مزامنة السجلات المحددة',
    viewColumns: 'تخصيص الأعمدة',
    showAllColumns: 'عرض كامل الأعمدة (24 حقل)',
    compactView: 'عرض مبسط',
    detailedView: 'عرض تفصيلي شامل',

    // Table Column Headers (24 fields)
    colReservationNo: 'رقم الحجز',
    colNationalId: 'رقم الهوية / الإقامة',
    colMobile: 'رقم الجوال',
    colReservationType: 'نوع الحجز',
    colCompanyCode: 'رمز الشركة',
    colAssemblyPoint: 'نقطة التجمع / الفرع',
    colName: 'اسم الحاج الكامل',
    colGender: 'الجنس',
    colBirthDate: 'تاريخ الميلاد',
    colNationality: 'الجنسية',
    colPackage: 'نوع الباقة',
    colHospitality: 'فئة الضيافة',
    colTransport: 'وسيلة النقل',
    colCampNo: 'رقم المخيم',
    colCompany: 'اسم المنشأة',
    colSitesLocation: 'موقع المشاعر',
    colReservationDateHijri: 'تاريخ الحجز (هجري)',
    colStatus: 'حالة الحجز',
    colPilgrimCategory: 'تصنيف الحاج',
    colPilgrimRole: 'صفة الحاج',
    colPaymentStatus: 'حالة السداد',
    colNusukCard: 'بطاقة نسك',
    colSeatBus: 'المقعد / الحافلة',
    colTafweejReady: 'المطابقة والتفويج',
    colActions: 'الإجراءات',

    // Actions
    edit: 'تعديل',
    delete: 'حذف',
    duplicate: 'نسخ',
    save: 'حفظ السجل',
    cancel: 'إلغاء',
    close: 'إغلاق',
    confirm: 'تأكيد',
    view: 'عرض',
    loadSamples: 'تحميل عينة البيانات',
    loadPilgrimSheet: 'تحميل كشف الحجاج المعتمد',
    exportExcel: 'تصدير إكسل رسمي (.xlsx)',
    exportCSV: 'تصدير ملف (.csv)',
    syncSuccess: 'تمت المزامنة بنجاح',

    // Stats
    statTotalPilgrims: 'إجمالي الحجاج المسجلين',
    statConfirmed: 'الحجوزات المؤكدة',
    statPaid: 'تم سداد الرسوم',
    statNusukIssued: 'بطاقات نسك الصادرة',
    statOdooSynced: 'السجلات المعتمدة',
  },
  en: {
    // Navigation
    appTitle: 'Domestic Hajj Management & Tafweej Hub',
    appSubtitle: 'Alresalah Hajj Services • Unified Nusuk & Ministry of Hajj Hub',
    customers: 'Pilgrims Table',
    analytics: 'Data Analyst & Insights',
    analyticsSubtitle: 'Advanced Analytics, Demographic Reports & Tafweej Intelligence',
    pilgrimsTable: 'Pilgrims Directory',
    ministryDR: 'Ministry DR (OCI)',
    quickAdd: 'Quick Add',
    importExport: 'Import / Export',
    importBtn: 'Import Excel / CSV',
    exportBtn: 'Export Excel Sheet',
    aiScan: 'AI Smart Scan',
    syncOdoo: 'Cloud Sync',
    guide: 'Cloud Hosting Guide',
    searchPlaceholder: 'Search by Name, National ID, Reservation #, Mobile, Package, Camp...',
    switchLang: 'العربية',

    // Table & Filters
    allRecords: 'All Records',
    domesticPilgrims: 'Domestic Pilgrims',
    individual: 'Individuals',
    companies: 'Companies',
    ready: 'Ready for Approval',
    warnings: 'Needs Review',
    synced: 'Synced Records',
    confirmed: 'Confirmed',
    paid: 'Paid Fees',
    pendingPayment: 'Pending Payment',
    totalRecords: 'Total Records',
    selectedCount: 'selected',
    clearSelection: 'Clear selection',
    bulkDelete: 'Delete Selected',
    bulkPush: 'Sync Selected',
    viewColumns: 'Columns',
    showAllColumns: 'Show all 24 columns',
    compactView: 'Compact View',
    detailedView: 'Full Detailed View',

    // Table Column Headers (24 fields)
    colReservationNo: 'Reservation No',
    colNationalId: 'National ID / Iqama',
    colMobile: 'Mobile No',
    colReservationType: 'Reservation Type',
    colCompanyCode: 'Company Code',
    colAssemblyPoint: 'Assembly Point',
    colName: 'Full Name',
    colGender: 'Gender',
    colBirthDate: 'Birth Date',
    colNationality: 'Nationality',
    colPackage: 'Hajj Package',
    colHospitality: 'Hospitality Tier',
    colTransport: 'Transport Mode',
    colCampNo: 'Camp No',
    colCompany: 'Service Provider',
    colSitesLocation: 'Sites Location',
    colReservationDateHijri: 'Booking Date (Hijri)',
    colStatus: 'Status',
    colPilgrimCategory: 'Pilgrim Category',
    colPilgrimRole: 'Pilgrim Role',
    colPaymentStatus: 'Payment Status',
    colNusukCard: 'Nusuk Card',
    colSeatBus: 'Seat / Bus',
    colTafweejReady: 'Tafweej Ready',
    colActions: 'Actions',

    // Actions
    edit: 'Edit',
    delete: 'Delete',
    duplicate: 'Duplicate',
    save: 'Save Record',
    cancel: 'Cancel',
    close: 'Close',
    confirm: 'Confirm',
    view: 'View',
    loadSamples: 'Load Samples',
    loadPilgrimSheet: 'Load Official Pilgrim Sheet',
    exportExcel: 'Export Excel (.xlsx)',
    exportCSV: 'Export CSV (.csv)',
    syncSuccess: 'Synced successfully',

    // Stats
    statTotalPilgrims: 'Total Registered Pilgrims',
    statConfirmed: 'Confirmed Reservations',
    statPaid: 'Paid Fees',
    statNusukIssued: 'Nusuk Cards Issued',
    statOdooSynced: 'Approved Records',
  },
};

/**
 * Robust Hajj Package & Category Translation Helper
 */
export function translateHajjPackage(packageName: string | undefined, lang: Language | string = 'ar'): string {
  if (!packageName) return lang === 'ar' ? 'باقة 1 - ضيافة بلس' : 'Package 1 - Hospitality Plus';
  
  const p = packageName.trim();

  // Arabic -> English
  const arToEn: Record<string, string> = {
    'باقة 1 - ضيافة بلس (مخيمات منى)': 'Package 1 - Hospitality Plus (Mina Camps)',
    'باقة 1 - ضيافة بلس': 'Package 1 - Hospitality Plus',
    'باقة 1': 'Package 1 - Hospitality Plus',
    'باقة 2 - ضيافة (مخيمات منى)': 'Package 2 - Hospitality (Mina Camps)',
    'باقة 2 - ضيافة': 'Package 2 - Hospitality',
    'باقة 2': 'Package 2 - Hospitality',
    'باقة 3 - الأبراج (منى كدانة)': 'Package 3 - Kidana Mina Towers',
    'باقة 3 - الأبراج': 'Package 3 - Kidana Mina Towers',
    'باقة 3': 'Package 3 - Kidana Mina Towers',
    'باقة 4 - الضيافة الاقتصادية (منى والعزيزية)': 'Package 4 - Economic Hospitality (Mina & Aziziyah)',
    'باقة 4 - الضيافة الاقتصادية': 'Package 4 - Economic Hospitality',
    'باقة 4': 'Package 4 - Economic Hospitality',
    'باقة 5 - أبراج كدانة الوادي': 'Package 5 - Kidana Al-Wadi Towers',
    'باقة 5': 'Package 5 - Kidana Al-Wadi Towers',
    'أبراج كدانة': 'Kidana Towers',
    'مخيمات منى المطورة': 'Upgraded Mina Camps',
  };

  // English -> Arabic
  const enToAr: Record<string, string> = {
    'Package 1 - Hospitality Plus (Mina Camps)': 'باقة 1 - ضيافة بلس (مخيمات منى)',
    'Package 1 - Hospitality Plus': 'باقة 1 - ضيافة بلس',
    'Package 1': 'باقة 1 - ضيافة بلس',
    'Package 2 - Hospitality (Mina Camps)': 'باقة 2 - ضيافة (مخيمات منى)',
    'Package 2 - Hospitality': 'باقة 2 - ضيافة',
    'Package 2': 'باقة 2 - ضيافة',
    'Package 3 - Kidana Mina Towers': 'باقة 3 - الأبراج (منى كدانة)',
    'Package 3': 'باقة 3 - الأبراج (منى كدانة)',
    'Package 4 - Economic Hospitality (Mina & Aziziyah)': 'باقة 4 - الضيافة الاقتصادية (منى والعزيزية)',
    'Package 4 - Economic Hospitality': 'باقة 4 - الضيافة الاقتصادية',
    'Package 4': 'باقة 4 - الضيافة الاقتصادية',
    'Package 5 - Kidana Al-Wadi Towers': 'باقة 5 - أبراج كدانة الوادي',
    'Package 5': 'باقة 5 - أبراج كدانة الوادي',
    'Kidana Towers': 'أبراج كدانة',
    'Upgraded Mina Camps': 'مخيمات منى المطورة',
  };

  if (lang === 'en') {
    return arToEn[p] || p;
  } else {
    return enToAr[p] || p;
  }
}

/**
 * Universal Hajj Value Translator (Gender, Reservation Type, Roles, Payment, Transport)
 */
export function translateHajjTerm(value: string | undefined, lang: Language | string = 'ar'): string {
  if (!value) return '—';
  const v = value.trim();

  const dictArToEn: Record<string, string> = {
    'ذكر': 'Male',
    'أنثى': 'Female',
    'عائلة': 'Family',
    'مفرد': 'Single',
    'منشأة': 'Organization',
    'حاج رئيسي': 'Main Pilgrim',
    'مرافق': 'Dependent',
    'محرم': 'Mahram',
    'منظم': 'Coordinator',
    'تم دفع الرسوم': 'Paid Fees',
    'بانتظار السداد': 'Pending Payment',
    'ملغي': 'Cancelled',
    'مؤكد': 'Confirmed',
    'جديد': 'New',
    'طيران': 'Flight',
    'حافلة': 'Bus',
    'حافلات VIP': 'VIP Bus',
    'قطار الحرمين': 'Haramain Train',
    'سيارة خاصة': 'Private Car',
    'منى وأبراج / عرفات موقع 4': 'Mina & Towers / Arafat Zone 4',
    'منى وأبراج / عرفات موقع': 'Mina & Towers / Arafat Zone',
    'مشعر منى': 'Mina Site',
    'عرفات': 'Arafat',
    'مزدلفة': 'Muzdalifah',
    'صدرت': 'Issued',
    'جاهز': 'Ready',
    'حجاج الداخل': 'Domestic Pilgrims',
    'مواطن': 'Citizen',
    'مقيم': 'Resident',
    'السعودية': 'Saudi Arabia',
    'الأردن': 'Jordan',
    'مصر': 'Egypt',
    'يمن': 'Yemen',
    'بنغلاديش': 'Bangladesh',
    'باكستان': 'Pakistan',
    'السودان': 'Sudan',
    'سوريا': 'Syria',
    'الإمارات': 'UAE',
    'الكويت': 'Kuwait',
    'البحرين': 'Bahrain',
    'عمان': 'Oman',
    'المغرب': 'Morocco',
    'تونس': 'Tunisia',
    'الجزائر': 'Algeria',
    'الهند': 'India',
    'إندونيسيا': 'Indonesia',
  };

  const dictEnToAr: Record<string, string> = {
    'Male': 'ذكر',
    'Female': 'أنثى',
    'Family': 'عائلة',
    'Single': 'مفرد',
    'Organization': 'منشأة',
    'Main Pilgrim': 'حاج رئيسي',
    'Dependent': 'مرافق',
    'Mahram': 'محرم',
    'Coordinator': 'منظم',
    'Paid Fees': 'تم دفع الرسوم',
    'Paid': 'تم دفع الرسوم',
    'Pending Payment': 'بانتظار السداد',
    'Cancelled': 'ملغي',
    'Confirmed': 'مؤكد',
    'New': 'جديد',
    'Flight': 'طيران',
    'Bus': 'حافلة',
    'VIP Bus': 'حافلات VIP',
    'Haramain Train': 'قطار الحرمين',
    'Private Car': 'سيارة خاصة',
    'Issued': 'صدرت',
    'Ready': 'جاهز',
    'Domestic Pilgrims': 'حجاج الداخل',
    'Citizen': 'مواطن',
    'Resident': 'مقيم',
    'Saudi Arabia': 'السعودية',
    'Jordan': 'الأردن',
    'Egypt': 'مصر',
    'Yemen': 'اليمن',
    'Bangladesh': 'بنغلاديش',
    'Pakistan': 'باكستان',
    'Sudan': 'السودان',
    'Syria': 'سوريا',
  };

  if (lang === 'en') {
    return dictArToEn[v] || v;
  } else {
    return dictEnToAr[v] || v;
  }
}
