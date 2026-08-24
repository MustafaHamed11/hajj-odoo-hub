export interface CustomerPartner {
  id: string; // unique ID or external ID (e.g. __export__.res_partner_101)
  ref?: string; // Internal Reference (e.g. CUST-2026-001)
  name: string; // Name (Company or Person) - REQUIRED
  is_company: boolean; // True for Company, False for Individual
  parent_name?: string; // Parent Company Name (if Individual contact)
  type?: 'contact' | 'invoice' | 'delivery' | 'other'; // Address Type
  
  // Contact details
  email: string;
  phone: string;
  mobile: string;
  website: string;
  vat: string; // Tax ID / VAT Number
  
  // Address details
  street: string;
  street2?: string;
  city: string;
  state_name: string; // State / Province
  zip: string;
  country_name: string; // Country name or ISO code
  
  // Odoo Business & Accounting Fields
  customer_rank: number; // >0 means customer
  supplier_rank: number; // >0 means vendor
  property_payment_term_id?: string; // e.g. "Immediate Payment", "15 Days", "30 Days", "2/10 Net 30"
  property_account_position_id?: string; // Fiscal Position
  credit_limit: number;
  tags: string[]; // Odoo category_id (e.g. ["B2B", "VIP", "Wholesale"])
  user_id?: string; // Salesperson / Account Manager
  lang?: string; // Language (e.g. "en_US")
  
  // Notes & Status
  comment?: string; // Internal Notes
  status: 'draft' | 'ready' | 'synced' | 'warning';
  validationErrors: string[];
  created_at: string;
  updated_at: string;
  synced_to_odoo_at?: string;
  odoo_id?: number; // Real database ID when synced to live Odoo
  
  // Ministry of Hajj & Umrah (MoHU) / Domestic Pilgrims (حجاج الداخل) 24 Columns
  reservation_no?: string; // 1. رقم الحجز (Reservation / Nusuk Request No)
  national_id?: string; // 2. رقم الهوية الوطنية / الإقامة (Saudi National ID / Iqama)
  // 3. mobile (رقم الجوال)
  reservation_type?: string; // 4. نوع الحجز (مفرد / عائلة / حجاج)
  company_code?: string; // 5. رمز الشركة / رمز مقدم الخدمة (e.g. 23486)
  assembly_point?: string; // 6. نقطة التجمع / الفرع (مكة / الرياض / جدة)
  // 7. name (اسم الحاج الكامل)
  gender?: 'male' | 'female' | 'ذكر' | 'أنثى' | string; // 8. الجنس (ذكر / أنثى)
  birth_date?: string; // 9. تاريخ الميلاد (Birth Date)
  nationality?: string; // 10. الجنسية (Nationality / Country)
  hajj_package?: string; // 11. نوع الباقة (Package: باقة 1 / 2 / 3 / 4 / ضيافة بلس / الأبراج)
  hospitality_tier?: string; // 12. فئة الضيافة (منى أبراج / مخيمات منى المطورة)
  transport_mode?: string; // 13. وسيلة النقل (طيران / حافلة / سيارة)
  camp_number?: string; // 14. رقم المخيم (Camp No e.g. 10041)
  service_provider_name?: string; // 15. اسم المنشأة / الشركة (Establishment Name)
  sites_location?: string; // 16. موقع المشاعر (منى وأبراج / عرفات موقع)
  reservation_date_hijri?: string; // 17. تاريخ الحجز الهجري (e.g. 15-09-1447)
  reservation_status?: string; // 18. حالة الحجز (مؤكد / ملغي / جديد)
  pilgrim_category?: string; // 19. تصنيف الحاج (حجاج الداخل / مواطن / مقيم)
  pilgrim_role?: string; // 20. صفة الحاج (حاج رئيسي / مرافق)
  payment_status?: string; // 21. حالة السداد (تم دفع الرسوم / بانتظار السداد)
  nusuk_card_issued?: boolean | string; // 22. بطاقة نسك الذكية (true / -)
  seat_bus_allocation?: string; // 23. رقم المقعد / الحافلة (حافلة 14 / مقعد 2)
  tafweej_ready?: boolean | string; // 24. المطابقة والتفويج (true / -)

  // System status
  hajj_permit_no?: string; // رقم تصريح الحج
  group_number?: string; // رقم الفوج / المجموعة
  bus_number?: string; // رقم الحافلة
  seat_number?: string; // رقم المقعد
  nusuk_reservation_no?: string; // Nusuk reservation code
  pilgrim_type?: 'domestic_citizen' | 'domestic_resident' | 'gcc' | 'international';
  mohu_sync_status?: 'pending' | 'verified' | 'failed' | 'not_applicable';
}

export interface MinistryEndpoint {
  id: string;
  domain: string;
  nameAr: string;
  nameEn: string;
  drIp: string;
  prodIp: string;
  port: number;
  protocol: 'TCP';
  firewallZone: 'DMZ FW';
  purposeAr: string;
  testStatus?: 'idle' | 'testing' | 'success' | 'failed';
  latencyMs?: number;
  lastTestedAt?: string;
  responseDetails?: string;
}

export interface MinistryDRTestLog {
  id: string;
  timestamp: string;
  domain: string;
  targetIp: string;
  port: number;
  sourceIp: string;
  status: 'SUCCESS' | 'FAILED';
  latencyMs: number;
  details: string;
  testerName: string;
}

export interface OdooConnectionConfig {
  url: string; // e.g., https://mycompany.odoo.com or http://localhost:8069
  db: string; // Odoo Database Name
  username: string; // Login email / username
  apiKey: string; // API Key or Password
  version: 'v18' | 'v17' | 'v16' | 'v15' | 'v14';
  isConnected: boolean;
  autoSyncToOdoo?: boolean; // When true, every new/updated pilgrim pushes to Odoo automatically
  lastConnectedAt?: string;
  lastSync?: string;
  serverVersion?: string;
}

export interface ExcelFieldDefinition {
  odooKey: keyof CustomerPartner | string;
  odooLabel: string;
  odooHeaderName: string; // Official header for res.partner import
  required: boolean;
  type: 'string' | 'boolean' | 'number' | 'array';
  description: string;
  example: string;
}

export interface ColumnMapping {
  excelColumn: string;
  odooField: string;
  confidence?: number;
}

export interface ImportPreviewItem {
  rowNumber: number;
  rawData: Record<string, any>;
  mappedCustomer: Partial<CustomerPartner>;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
  isValid: boolean;
}

export interface AICleanseResult {
  cleanedCount: number;
  changes: {
    customerId: string;
    customerName: string;
    field: string;
    oldValue: any;
    newValue: any;
    reason: string;
  }[];
}

export interface UserPermissions {
  canCreatePilgrim: boolean; // إضافة حجاج جدد
  canEditPilgrim: boolean; // تعديل بيانات الحجاج
  canDeletePilgrim: boolean; // حذف سجلات الحجاج
  canDeleteAllData: boolean; // حذف وتفريغ قاعدة البيانات بالكامل
  canExportExcel: boolean; // تصدير كشوف الإكسل
  canImportExcel: boolean; // استيراد كشوف الإكسل
  canSyncOdoo: boolean; // المزامنة السحابية وقاعدة البيانات
  canAccessMinistryDR: boolean; // بوابة وزارة الحج واختبارات OCI DR
  canAccessNusuk: boolean; // بوابة نسك المباشرة Webhook
  canViewAnalytics: boolean; // محلل البيانات والتقارير
  canScanAI: boolean; // مسح الكروت والذكاء الاصطناعي
  canManageUsers: boolean; // إدارة المستخدمين والصلاحيات
}

export type UserRole = 'admin' | 'supervisor' | 'data_entry' | 'viewer' | 'custom';

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email?: string;
  phone?: string;
  status?: 'active' | 'inactive' | 'suspended';
  permissions?: UserPermissions;
  token?: string;
  lastLogin?: string;
  createdAt?: string;
  notes?: string;
}

export interface CloudDeployOption {
  id: string;
  titleAr: string;
  titleEn: string;
  category: 'cloud_run' | 'vps_docker' | 'vps_pm2' | 'railway';
  descriptionAr: string;
  descriptionEn: string;
  uptimeGuarantee: string;
  estimatedCost: string;
  stepsAr: string[];
  stepsEn: string[];
  recommendedCommand?: string;
}

export interface NusukConfig {
  campaignCode: string;
  campaignName: string;
  environment: 'production' | 'sandbox';
  apiKey: string;
  webhookSecret: string;
  autoSyncEnabled: boolean;
  webhookUrl: string;
  syncIntervalSeconds: number;
}

export interface NusukWebhookEvent {
  id: string;
  eventType: 'booking.created' | 'pilgrim.registered' | 'payment.confirmed' | 'permit.issued' | 'nusuk_card.activated';
  timestamp: string;
  reservationNo: string;
  pilgrimName: string;
  nationalId: string;
  packageType: string;
  campNumber: string;
  paymentStatus: string;
  status: 'RECEIVED' | 'PROCESSED' | 'SYNCED_LOCAL';
  rawPayload: any;
  standardizedPilgrim: CustomerPartner;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: 
    | 'MASS_DELETE' 
    | 'DELETE_ALL' 
    | 'SINGLE_DELETE' 
    | 'ODOO_SYNC_TRIGGER' 
    | 'ODOO_CONFIG_CHANGE' 
    | 'NUSUK_SYNC' 
    | 'BULK_EXCEL_IMPORT' 
    | 'USER_ROLE_SWITCH' 
    | 'AI_CLEANSE' 
    | 'SECURITY_ALERT' 
    | 'SYSTEM_RESET';
  category: 'DELETE' | 'SYNC' | 'IMPORT' | 'ADMIN' | 'SECURITY';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
  titleAr: string;
  titleEn: string;
  performedBy: string;
  userRole?: string;
  details?: Record<string, any>;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
  ipOrOrigin?: string;
}

