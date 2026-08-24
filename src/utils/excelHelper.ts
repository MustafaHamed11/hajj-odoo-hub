import * as XLSX from 'xlsx';
import { CustomerPartner, ExcelFieldDefinition } from '../types';
import { ODOO_PARTNER_FIELDS } from './odooSchema';

export interface ExportOptions {
  format: 'pilgrim_arabic_excel' | 'odoo_excel' | 'clean_excel' | 'odoo_csv';
  includeEmptyFields?: boolean;
  selectedFieldKeys?: string[];
  filename?: string;
}

export function exportCustomersToExcel(
  customers: CustomerPartner[],
  options: ExportOptions
): void {
  const format = options.format || 'pilgrim_arabic_excel';
  const timestamp = new Date().toISOString().slice(0, 10);
  const baseFilename = options.filename || (format === 'pilgrim_arabic_excel' ? `كشف_حجاج_الداخل_${timestamp}` : `odoo_customers_${timestamp}`);

  if (format === 'odoo_csv') {
    // Generate CSV formatted for Odoo Import
    const csvContent = generateOdooCSV(customers, options.selectedFieldKeys);
    downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), `${baseFilename}.csv`);
    return;
  }

  // Generate Excel XLSX
  const wb = XLSX.utils.book_new();

  if (format === 'pilgrim_arabic_excel') {
    // 24 Columns Official Domestic Pilgrims Arabic Excel
    const arabicRows = customers.map((c, idx) => ({
      'رقم الحجز': c.reservation_no || ('1447' + String(idx + 1).padStart(6, '0')),
      'رقم الهوية': c.national_id || c.vat || '',
      'رقم الجوال': c.mobile || c.phone || '',
      'نوع الحجز': c.reservation_type || (c.is_company ? 'منشأة' : 'مفرد'),
      'رمز الشركة': c.company_code || '23486',
      'نقطة التجمع': c.assembly_point || c.city || 'مكة المكرمة',
      'اسم الحاج': c.name,
      'الجنس': c.gender || 'ذكر',
      'تاريخ الميلاد': c.birth_date || '1990-01-01',
      'الجنسية': c.nationality || c.country_name || 'السعودية',
      'نوع الباقة': c.hajj_package || 'باقة 1 - ضيافة بلس (مخيمات منى)',
      'فئة الضيافة': c.hospitality_tier || 'منى أبراج',
      'وسيلة النقل': c.transport_mode || 'طيران',
      'رقم المخيم': c.camp_number || '10041',
      'اسم المنشأة': c.service_provider_name || 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
      'موقع المشاعر': c.sites_location || 'مشعر منى - مخيم 10041',
      'تاريخ الحجز': c.reservation_date_hijri || '15-09-1447',
      'حالة الحجز': c.reservation_status || 'مؤكد',
      'تصنيف الحاج': c.pilgrim_category || 'حجاج الداخل',
      'صفة الحاج': c.pilgrim_role || 'حاج رئيسي',
      'حالة السداد': c.payment_status || 'تم دفع الرسوم',
      'بطاقة نسك': c.nusuk_card_issued ? 'true' : '-',
      'رقم المقعد': c.seat_bus_allocation || (c.bus_number ? `حافلة ${c.bus_number}` : '-'),
      'المطابقة والتفويج': c.tafweej_ready ? 'true' : '-',
    }));

    const ws = XLSX.utils.json_to_sheet(arabicRows);
    ws['!cols'] = [
      { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 16 },
      { wch: 28 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 30 }, { wch: 16 },
      { wch: 12 }, { wch: 12 }, { wch: 32 }, { wch: 24 }, { wch: 14 }, { wch: 12 },
      { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 12 }, { wch: 16 }, { wch: 16 }
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'كشف حجاج الداخل 24 حقل');

  } else if (format === 'odoo_excel') {
    // Exact Odoo res.partner Import Structure
    const activeFields = options.selectedFieldKeys
      ? ODOO_PARTNER_FIELDS.filter(f => options.selectedFieldKeys?.includes(f.odooKey as string))
      : ODOO_PARTNER_FIELDS;

    const headers = activeFields.map(f => f.odooHeaderName);
    const rows = customers.map(c => {
      return activeFields.map(field => {
        const val = (c as any)[field.odooKey];
        if (field.type === 'boolean') {
          return val ? '1' : '0';
        }
        if (field.type === 'array') {
          return Array.isArray(val) ? val.join(',') : val || '';
        }
        if (val === undefined || val === null) return '';
        return String(val);
      });
    });

    const wsData = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    const colWidths = headers.map((h, i) => {
      let maxLen = h.length;
      rows.forEach(r => {
        const cellVal = String(r[i] || '');
        if (cellVal.length > maxLen) maxLen = cellVal.length;
      });
      return { wch: Math.min(Math.max(maxLen + 3, 12), 45) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'res.partner (Odoo Import)');
  } else {
    // Clean formatted Business Directory
    const cleanRows = customers.map((c, idx) => ({
      '#': idx + 1,
      'Reference': c.ref || `HJ-1448-${String(idx + 1).padStart(4, '0')}`,
      'Full Name': c.name,
      'National ID': c.national_id || '',
      'Reservation No': c.reservation_no || '',
      'Mobile': c.mobile || '',
      'Package': c.hajj_package || '',
      'Camp No': c.camp_number || '',
      'Payment Status': c.payment_status || '',
      'Status': c.status.toUpperCase(),
    }));

    const ws = XLSX.utils.json_to_sheet(cleanRows);
    XLSX.utils.book_append_sheet(wb, ws, 'Pilgrim Directory');
  }

  // Write file and download
  XLSX.writeFile(wb, `${baseFilename}.xlsx`);
}

export function generateTemplateExcel(): void {
  const wb = XLSX.utils.book_new();

  // 24-Column Official Template
  const samplePilgrims = [
    {
      'رقم الحجز': '1447162468',
      'رقم الهوية': '2561076445',
      'رقم الجوال': '0542131416',
      'نوع الحجز': 'عائلة',
      'رمز الشركة': '23486',
      'نقطة التجمع': 'مكة المكرمة',
      'اسم الحاج': 'ماجد خضر عيسى ادريس',
      'الجنس': 'ذكر',
      'تاريخ الميلاد': '1995-01-19',
      'الجنسية': 'يمن',
      'نوع الباقة': 'باقة 1 - ضيافة بلس',
      'فئة الضيافة': 'منى أبراج',
      'وسيلة النقل': 'طيران',
      'رقم المخيم': '10041',
      'اسم المنشأة': 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
      'موقع المشاعر': 'منى وأبراج / عرفات موقع',
      'تاريخ الحجز': '15-09-1447',
      'حالة الحجز': 'مؤكد',
      'تصنيف الحاج': 'حجاج الداخل',
      'صفة الحاج': 'حاج رئيسي',
      'حالة السداد': 'تم دفع الرسوم',
      'بطاقة نسك': 'true',
      'رقم المقعد': 'حافلة 14 / مقعد 1',
      'المطابقة والتفويج': 'true',
    },
    {
      'رقم الحجز': '1447179452',
      'رقم الهوية': '2008068021',
      'رقم الجوال': '0502939203',
      'نوع الحجز': 'مفرد',
      'رمز الشركة': '23486',
      'نقطة التجمع': 'الرياض',
      'اسم الحاج': 'MUNEER ABDULLAH HAYEEYEH',
      'الجنس': 'ذكر',
      'تاريخ الميلاد': '1985-09-14',
      'الجنسية': 'الأردن',
      'نوع الباقة': 'باقة 1 - ضيافة بلس',
      'فئة الضيافة': 'منى أبراج',
      'وسيلة النقل': 'طيران',
      'رقم المخيم': '10041',
      'اسم المنشأة': 'شركة الرسالة لخدمات حجاج الداخل المحدودة',
      'موقع المشاعر': 'منى وأبراج / عرفات موقع',
      'تاريخ الحجز': '18-09-1447',
      'حالة الحجز': 'مؤكد',
      'تصنيف الحاج': 'حجاج الداخل',
      'صفة الحاج': 'حاج رئيسي',
      'حالة السداد': 'تم دفع الرسوم',
      'بطاقة نسك': 'true',
      'رقم المقعد': 'حافلة 08 / مقعد 12',
      'المطابقة والتفويج': 'true',
    }
  ];

  const ws = XLSX.utils.json_to_sheet(samplePilgrims);
  XLSX.utils.book_append_sheet(wb, ws, 'نموذج كشف حجاج الداخل (24 حقل)');
  XLSX.writeFile(wb, 'نموذج_استيراد_حجاج_الداخل_24_حقل.xlsx');
}

export function generateOdooCSV(customers: CustomerPartner[], selectedFields?: string[]): string {
  const fields = selectedFields
    ? ODOO_PARTNER_FIELDS.filter(f => selectedFields.includes(f.odooKey as string))
    : ODOO_PARTNER_FIELDS;

  const headerLine = fields.map(f => escapeCSV(f.odooHeaderName)).join(',');
  const lines = customers.map(c => {
    return fields.map(f => {
      const val = (c as any)[f.odooKey];
      if (f.type === 'boolean') {
        return val ? '1' : '0';
      }
      if (f.type === 'array') {
        return escapeCSV(Array.isArray(val) ? val.join(',') : val || '');
      }
      return escapeCSV(val === undefined || val === null ? '' : String(val));
    }).join(',');
  });

  return '\uFEFF' + [headerLine, ...lines].join('\r\n');
}

function escapeCSV(val: string): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseUploadedExcelFile(file: File): Promise<{
  sheets: string[];
  selectedSheet: string;
  headers: string[];
  rows: Record<string, any>[];
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheets = workbook.SheetNames;
        if (!sheets || sheets.length === 0) {
          throw new Error('No sheets found in workbook');
        }

        const selectedSheet = sheets[0];
        const worksheet = workbook.Sheets[selectedSheet];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
          defval: '',
          raw: false,
        });

        if (jsonData.length === 0) {
          const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');
          const headers: string[] = [];
          for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell = worksheet[XLSX.utils.encode_cell({ r: range.s.r, c: C })];
            if (cell && cell.v) headers.push(String(cell.v));
          }
          resolve({ sheets, selectedSheet, headers, rows: [] });
          return;
        }

        const headers = Object.keys(jsonData[0] || {});
        resolve({
          sheets,
          selectedSheet,
          headers,
          rows: jsonData,
        });
      } catch (err: any) {
        reject(new Error(`Failed to parse file: ${err.message}`));
      }
    };

    reader.onerror = () => reject(new Error('File reading error'));
    reader.readAsArrayBuffer(file);
  });
}
