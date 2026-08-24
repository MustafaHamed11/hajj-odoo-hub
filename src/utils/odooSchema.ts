import { CustomerPartner, ExcelFieldDefinition } from '../types';

export const ODOO_PARTNER_FIELDS: ExcelFieldDefinition[] = [
  {
    odooKey: 'name',
    odooLabel: 'Name / Company Name',
    odooHeaderName: 'Name',
    required: true,
    type: 'string',
    description: 'Name of the contact or organization (Mandatory in Odoo)',
    example: 'Apex Technologies LLC',
  },
  {
    odooKey: 'is_company',
    odooLabel: 'Is a Company?',
    odooHeaderName: 'Is a Company',
    required: false,
    type: 'boolean',
    description: 'TRUE for Company, FALSE for Individual contact',
    example: 'TRUE',
  },
  {
    odooKey: 'ref',
    odooLabel: 'Internal Reference (Code)',
    odooHeaderName: 'Reference',
    required: false,
    type: 'string',
    description: 'Customer code / external reference number',
    example: 'CUST-2026-001',
  },
  {
    odooKey: 'email',
    odooLabel: 'Email Address',
    odooHeaderName: 'Email',
    required: false,
    type: 'string',
    description: 'Primary customer email address',
    example: 'contact@apextech.com',
  },
  {
    odooKey: 'phone',
    odooLabel: 'Phone Number',
    odooHeaderName: 'Phone',
    required: false,
    type: 'string',
    description: 'Landline or primary phone',
    example: '+1 (555) 234-5678',
  },
  {
    odooKey: 'mobile',
    odooLabel: 'Mobile',
    odooHeaderName: 'Mobile',
    required: false,
    type: 'string',
    description: 'Cellular / direct mobile number',
    example: '+1 (555) 876-5432',
  },
  {
    odooKey: 'website',
    odooLabel: 'Website',
    odooHeaderName: 'Website',
    required: false,
    type: 'string',
    description: 'Company website URL',
    example: 'https://apextech.com',
  },
  {
    odooKey: 'vat',
    odooLabel: 'Tax ID / VAT',
    odooHeaderName: 'Tax ID',
    required: false,
    type: 'string',
    description: 'Fiscal identification / VAT / EIN / GST number',
    example: 'US987654321',
  },
  {
    odooKey: 'street',
    odooLabel: 'Street Address',
    odooHeaderName: 'Street',
    required: false,
    type: 'string',
    description: 'Street address Line 1',
    example: '742 Evergreen Terrace',
  },
  {
    odooKey: 'street2',
    odooLabel: 'Street 2 (Suite/Apt)',
    odooHeaderName: 'Street2',
    required: false,
    type: 'string',
    description: 'Building, Suite, Unit, or Apt number',
    example: 'Suite 400',
  },
  {
    odooKey: 'city',
    odooLabel: 'City',
    odooHeaderName: 'City',
    required: false,
    type: 'string',
    description: 'City or municipality',
    example: 'Springfield',
  },
  {
    odooKey: 'state_name',
    odooLabel: 'State / Province',
    odooHeaderName: 'State',
    required: false,
    type: 'string',
    description: 'State name (e.g. California, Oregon)',
    example: 'California',
  },
  {
    odooKey: 'zip',
    odooLabel: 'ZIP / Postal Code',
    odooHeaderName: 'ZIP',
    required: false,
    type: 'string',
    description: 'Postal or ZIP code',
    example: '97477',
  },
  {
    odooKey: 'country_name',
    odooLabel: 'Country',
    odooHeaderName: 'Country',
    required: false,
    type: 'string',
    description: 'Country Name or ISO code (e.g. United States, Germany)',
    example: 'United States',
  },
  {
    odooKey: 'property_payment_term_id',
    odooLabel: 'Payment Terms',
    odooHeaderName: 'Payment Terms',
    required: false,
    type: 'string',
    description: 'e.g. Immediate Payment, 15 Days, 30 Days, End of Following Month',
    example: '30 Days',
  },
  {
    odooKey: 'credit_limit',
    odooLabel: 'Credit Limit ($)',
    odooHeaderName: 'Credit Limit',
    required: false,
    type: 'number',
    description: 'Authorized credit amount',
    example: '15000',
  },
  {
    odooKey: 'tags',
    odooLabel: 'Tags (Categories)',
    odooHeaderName: 'Tags',
    required: false,
    type: 'array',
    description: 'Comma-separated tags (e.g. B2B, VIP, Wholesale)',
    example: 'B2B, VIP Client',
  },
  {
    odooKey: 'user_id',
    odooLabel: 'Salesperson / Owner',
    odooHeaderName: 'Salesperson',
    required: false,
    type: 'string',
    description: 'Assigned Odoo user or salesperson',
    example: 'Marc Demo',
  },
  {
    odooKey: 'comment',
    odooLabel: 'Internal Notes',
    odooHeaderName: 'Internal Notes',
    required: false,
    type: 'string',
    description: 'Special delivery notes or accounting instructions',
    example: 'Prefers electronic invoicing. Key accounts discount 10%.',
  },
  {
    odooKey: 'reservation_no',
    odooLabel: 'Reservation No (رقم الحجز)',
    odooHeaderName: 'Reservation No',
    required: false,
    type: 'string',
    description: 'Nusuk / MoHU Booking Reference Number',
    example: '1447162468',
  },
  {
    odooKey: 'national_id',
    odooLabel: 'National ID / Iqama (رقم الهوية / الإقامة)',
    odooHeaderName: 'National ID',
    required: false,
    type: 'string',
    description: 'Saudi National ID or Resident Iqama Number (10 digits)',
    example: '2561076445',
  },
  {
    odooKey: 'reservation_type',
    odooLabel: 'Reservation Type (نوع الحجز)',
    odooHeaderName: 'Reservation Type',
    required: false,
    type: 'string',
    description: 'Single / Family / Group (مفرد / عائلة / حجاج)',
    example: 'عائلة',
  },
  {
    odooKey: 'company_code',
    odooLabel: 'Company Code (رمز الشركة)',
    odooHeaderName: 'Company Code',
    required: false,
    type: 'string',
    description: 'Ministry Service Provider License Code',
    example: '23486',
  },
  {
    odooKey: 'assembly_point',
    odooLabel: 'Assembly Point / Branch (نقطة التجمع / الفرع)',
    odooHeaderName: 'Assembly Point',
    required: false,
    type: 'string',
    description: 'Departure city or meeting terminal (مكة المكرمة / جدة / الرياض)',
    example: 'مكة المكرمة',
  },
  {
    odooKey: 'gender',
    odooLabel: 'Gender (الجنس)',
    odooHeaderName: 'Gender',
    required: false,
    type: 'string',
    description: 'Male / Female (ذكر / أنثى)',
    example: 'ذكر',
  },
  {
    odooKey: 'birth_date',
    odooLabel: 'Birth Date (تاريخ الميلاد)',
    odooHeaderName: 'Birth Date',
    required: false,
    type: 'string',
    description: 'Gregorian Date of Birth (YYYY-MM-DD)',
    example: '1995-01-19',
  },
  {
    odooKey: 'nationality',
    odooLabel: 'Nationality (الجنسية)',
    odooHeaderName: 'Nationality',
    required: false,
    type: 'string',
    description: 'Pilgrim Nationality (السعودية / يمن / باكستان / etc.)',
    example: 'السعودية',
  },
  {
    odooKey: 'hajj_package',
    odooLabel: 'Hajj Package (نوع الباقة)',
    odooHeaderName: 'Hajj Package',
    required: false,
    type: 'string',
    description: 'Selected Domestic Pilgrim Package (باقة 1 / 2 / 3 / 4)',
    example: 'باقة 1 - ضيافة بلس (مشعر منى)',
  },
  {
    odooKey: 'hospitality_tier',
    odooLabel: 'Hospitality Tier (فئة الضيافة)',
    odooHeaderName: 'Hospitality Tier',
    required: false,
    type: 'string',
    description: 'Tier / Camp category (منى أبراج / مخيم منى المطور)',
    example: 'منى أبراج',
  },
  {
    odooKey: 'transport_mode',
    odooLabel: 'Transport Mode (وسيلة النقل)',
    odooHeaderName: 'Transport Mode',
    required: false,
    type: 'string',
    description: 'Flight / Bus / Private Car (طيران / حافلة / سيارة)',
    example: 'طيران',
  },
  {
    odooKey: 'camp_number',
    odooLabel: 'Camp Number (رقم المخيم)',
    odooHeaderName: 'Camp Number',
    required: false,
    type: 'string',
    description: 'Mina / Arafat allocated Camp Code',
    example: '10041',
  },
  {
    odooKey: 'service_provider_name',
    odooLabel: 'Service Provider / Company (اسم المنشأة)',
    odooHeaderName: 'Service Provider',
    required: false,
    type: 'string',
    description: 'Hajj Service Company Organization Name',
    example: 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
  },
  {
    odooKey: 'sites_location',
    odooLabel: 'Sites Location (موقع المشاعر)',
    odooHeaderName: 'Sites Location',
    required: false,
    type: 'string',
    description: 'Camp location in Mina / Arafat',
    example: 'منى وأبراج / عرفات موقع',
  },
  {
    odooKey: 'reservation_date_hijri',
    odooLabel: 'Booking Date Hijri (تاريخ الحجز)',
    odooHeaderName: 'Booking Date Hijri',
    required: false,
    type: 'string',
    description: 'Hijri booking date string (DD-MM-YYYY)',
    example: '15-09-1447',
  },
  {
    odooKey: 'reservation_status',
    odooLabel: 'Reservation Status (حالة الحجز)',
    odooHeaderName: 'Reservation Status',
    required: false,
    type: 'string',
    description: 'Confirmed / Pending / Cancelled (مؤكد / بانتظار / ملغي)',
    example: 'مؤكد',
  },
  {
    odooKey: 'pilgrim_category',
    odooLabel: 'Pilgrim Category (تصنيف الحاج)',
    odooHeaderName: 'Pilgrim Category',
    required: false,
    type: 'string',
    description: 'Domestic Citizen / Resident (حجاج الداخل / مواطن / مقيم)',
    example: 'حجاج الداخل',
  },
  {
    odooKey: 'pilgrim_role',
    odooLabel: 'Pilgrim Role (صفة الحاج)',
    odooHeaderName: 'Pilgrim Role',
    required: false,
    type: 'string',
    description: 'Main Pilgrim / Companion (حاج رئيسي / مرافق)',
    example: 'حاج رئيسي',
  },
  {
    odooKey: 'payment_status',
    odooLabel: 'Payment Status (حالة السداد)',
    odooHeaderName: 'Payment Status',
    required: false,
    type: 'string',
    description: 'Paid / Pending (تم دفع الرسوم / بانتظار السداد)',
    example: 'تم دفع الرسوم',
  },
  {
    odooKey: 'nusuk_card_issued',
    odooLabel: 'Nusuk Smart Card (بطاقة نسك الذكية)',
    odooHeaderName: 'Nusuk Smart Card',
    required: false,
    type: 'string',
    description: 'Smart Card Issuance Status (true / -)',
    example: 'true',
  },
  {
    odooKey: 'seat_bus_allocation',
    odooLabel: 'Seat / Bus Allocation (رقم المقعد / الحافلة)',
    odooHeaderName: 'Seat Bus Allocation',
    required: false,
    type: 'string',
    description: 'Assigned transport seat and vehicle',
    example: 'حافلة 14 / مقعد 2',
  },
  {
    odooKey: 'tafweej_ready',
    odooLabel: 'Tafweej & Compliance Ready (المطابقة والتفويج)',
    odooHeaderName: 'Tafweej Ready',
    required: false,
    type: 'string',
    description: 'Ready for Ministry Disaster Recovery & Dispatch (true / -)',
    example: 'true',
  },
];

export const HAJJ_PACKAGES = [
  'باقة 1 - ضيافة بلس (مخيمات منى المطورة)',
  'باقة 2 - ضيافة (مخيمات منى)',
  'باقة 3 - الأبراج (أبراج كدانة الوادي / منى)',
  'باقة 4 - اقتصادي (نطاق المشاعر)',
  'باقة مخصصة - كبار الشخصيات VIP',
];

export const HAJJ_CAMPS = [
  'مخيم 12 - منى (فئة أ)',
  'مخيم 18 - منى (موقع مميز)',
  'مخيم 24 - مجر الكبش',
  'مخيم 42 - ربوة منى',
  'أبراج منى 3 - كدانة',
];

export const PAYMENT_TERMS_OPTIONS = [
  'Immediate Payment',
  '15 Days',
  '21 Days',
  '30 Days',
  '45 Days',
  '60 Days',
  '90 Days',
  'End of Following Month',
  '2/10 Net 30',
  'Custom Terms',
];

export const COMMON_TAGS = [
  'B2B',
  'B2C',
  'VIP Client',
  'Wholesale',
  'Retailer',
  'Enterprise',
  'Tech / Software',
  'Manufacturing',
  'Gov / Education',
  'Distributor',
  'Prospect',
];

export const COMMON_COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'France',
  'Belgium',
  'Netherlands',
  'Spain',
  'Italy',
  'Australia',
  'Japan',
  'Mexico',
  'Brazil',
  'India',
  'United Arab Emirates',
  'Singapore',
  'Switzerland',
  'China',
];

export function validateCustomerRecord(customer: Partial<CustomerPartner>): string[] {
  const errors: string[] = [];

  if (!customer.name || customer.name.trim().length === 0) {
    errors.push('Name is required by Odoo');
  }

  if (customer.email && customer.email.trim().length > 0) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customer.email.trim())) {
      errors.push('Invalid email format (e.g. user@example.com)');
    }
  }

  if (customer.website && customer.website.trim().length > 0) {
    const w = customer.website.trim();
    if (!w.startsWith('http://') && !w.startsWith('https://') && !w.includes('.')) {
      errors.push('Website should include valid domain (e.g. https://domain.com)');
    }
  }

  if (customer.credit_limit && (isNaN(Number(customer.credit_limit)) || Number(customer.credit_limit) < 0)) {
    errors.push('Credit limit must be a positive number');
  }

  return errors;
}

export function autoDetectFieldMapping(header: string): string | null {
  const trimmed = header.trim();
  const normalized = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. Arabic exact and partial matches
  if (/رقم الحجز|الحجز|طلب الحجز|كود الحجز|reservation.*no|booking.*no/i.test(trimmed)) return 'reservation_no';
  if (/رقم الهوية|الهوية|الإقامة|الاقامة|بطاقة الهوية|national.*id|iqama/i.test(trimmed)) return 'national_id';
  if (/رقم الجوال|الجوال|الموبايل|الهاتف المحمول|mobile|cell/i.test(trimmed)) return 'mobile';
  if (/نوع الحجز|فئة الحجز|حجز مفرد|حجز عائلة|reservation.*type/i.test(trimmed)) return 'reservation_type';
  if (/رمز الشركة|كود الشركة|رقم الترخيص|رمز مقدم الخدمة|company.*code/i.test(trimmed)) return 'company_code';
  if (/نقطة التجمع|مدينة المغادرة|الفرع|التجمع|محطة المغادرة|assembly.*point|departure/i.test(trimmed)) return 'assembly_point';
  if (/اسم الحاج|اسم الحاج الكامل|الاسم الكامل|اسم العميل|اسم المنشأة|الاسم|full.*name|pilgrim.*name|customer.*name/i.test(trimmed)) return 'name';
  if (/الجنس|النوع|ذكر|أنثى|gender|sex/i.test(trimmed)) return 'gender';
  if (/تاريخ الميلاد|الميلاد|سنة الميلاد|birth.*date|dob/i.test(trimmed)) return 'birth_date';
  if (/الجنسية|الدولة|بلد الإقامة|nationality|country/i.test(trimmed)) return 'nationality';
  if (/نوع الباقة|باقة الحج|الباقة|اسم الباقة|hajj.*package|package.*type/i.test(trimmed)) return 'hajj_package';
  if (/فئة الضيافة|مستوى الضيافة|درجة المخيم|الضيافة|hospitality|tier/i.test(trimmed)) return 'hospitality_tier';
  if (/وسيلة النقل|طريقة القدوم|النقل|المواصلات|transport|flight|bus/i.test(trimmed)) return 'transport_mode';
  if (/رقم المخيم|كود المخيم|المخيم|camp.*no|camp.*number/i.test(trimmed)) return 'camp_number';
  if (/اسم المنشأة|الشركة|مقدم الخدمة|الشركة المنظمة|service.*provider|company.*name/i.test(trimmed)) return 'service_provider_name';
  if (/موقع المشاعر|موقع منى|موقع عرفات|المشاعر|sites.*location|camp.*location/i.test(trimmed)) return 'sites_location';
  if (/تاريخ الحجز|تاريخ التسجيل|تاريخ الحجز الهجري|booking.*date|reservation.*date/i.test(trimmed)) return 'reservation_date_hijri';
  if (/حالة الحجز|حالة الطلب|مؤكد|ملغي|booking.*status|reservation.*status/i.test(trimmed)) return 'reservation_status';
  if (/تصنيف الحاج|فئة الحاج|نوع الحاج|pilgrim.*category|pilgrim.*type/i.test(trimmed)) return 'pilgrim_category';
  if (/صفة الحاج|حاج رئيسي|مرافق|تابع|pilgrim.*role|is.*main/i.test(trimmed)) return 'pilgrim_role';
  if (/حالة السداد|الدفع|الرسوم|سداد|payment.*status|paid/i.test(trimmed)) return 'payment_status';
  if (/بطاقة نسك|نسك الذكية|إصدار نسك|nusuk.*card|smart.*card/i.test(trimmed)) return 'nusuk_card_issued';
  if (/رقم المقعد|المقعد|رقم الحافلة|الحافلة والمقعد|seat|bus/i.test(trimmed)) return 'seat_bus_allocation';
  if (/المطابقة|التفويج|جاهز للتفويج|جاهزية|tafweej|compliance/i.test(trimmed)) return 'tafweej_ready';

  // 2. English normalized matches
  if (/^(name|company|customername|fullname|contactname|clientname|partner)$/.test(normalized)) {
    return 'name';
  }
  if (/^(iscompany|companyorperson|type|isindividual)$/.test(normalized)) {
    return 'is_company';
  }
  if (/^(ref|reference|customerno|code|id|customercode)$/.test(normalized)) {
    return 'ref';
  }
  if (/^(email|emailaddress|mail|contactemail)$/.test(normalized)) {
    return 'email';
  }
  if (/^(phone|telephone|tel|phonenumber|landline)$/.test(normalized)) {
    return 'phone';
  }
  if (/^(mobile|cell|cellular|cellphone|mobilephone)$/.test(normalized)) {
    return 'mobile';
  }
  if (/^(website|web|url|homepage)$/.test(normalized)) {
    return 'website';
  }
  if (/^(vat|taxid|ein|gst|taxnumber|fiscalcode|tin)$/.test(normalized)) {
    return 'vat';
  }
  if (/^(street|address|streetaddress|address1|street1|addr1)$/.test(normalized)) {
    return 'street';
  }
  if (/^(street2|address2|suite|unit|apt|apartment|addr2)$/.test(normalized)) {
    return 'street2';
  }
  if (/^(city|town|municipality)$/.test(normalized)) {
    return 'city';
  }
  if (/^(state|province|region|stateid|statecode)$/.test(normalized)) {
    return 'state_name';
  }
  if (/^(zip|postal|postalcode|zipcode|postcode)$/.test(normalized)) {
    return 'zip';
  }
  if (/^(country|countryname|countryid|nation)$/.test(normalized)) {
    return 'country_name';
  }
  if (/^(paymentterms|terms|paymentterm|paymenttermid)$/.test(normalized)) {
    return 'property_payment_term_id';
  }
  if (/^(creditlimit|limit|credit)$/.test(normalized)) {
    return 'credit_limit';
  }
  if (/^(tags|categories|category|labels|categoryid)$/.test(normalized)) {
    return 'tags';
  }
  if (/^(salesperson|owner|salesrep|accountmanager|userid)$/.test(normalized)) {
    return 'user_id';
  }
  if (/^(comment|notes|internalnotes|description|remarks)$/.test(normalized)) {
    return 'comment';
  }

  return null;
}
