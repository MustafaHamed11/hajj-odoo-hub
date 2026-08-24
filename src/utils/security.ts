import { AuditLogEntry } from '../types';

/**
 * Security & Performance Utilities
 * Comprehensive input sanitization, XSS defense, validation, rate-limiting, and Audit Logging
 * Developed by Mostafa Hamed @TDM-Tech
 */

const STORAGE_KEY_AUDIT_LOGS = 'tdm_secure_audit_logs_v1';
const MAX_AUDIT_LOGS = 250;

// 1. HTML Sanitization to prevent XSS in customer inputs
export function sanitizeInput(input: string | undefined | null): string {
  if (!input) return '';
  return String(input)
    .replace(/[<>]/g, '') // strip raw HTML tags
    .replace(/javascript:/gi, '') // strip javascript protocol
    .replace(/on\w+=/gi, '') // strip inline event handlers like onclick=
    .trim();
}

// 2. Validate Saudi National ID or Iqama (10 digits starting with 1 or 2)
export function validateNationalId(id: string): { isValid: boolean; type: 'saudi' | 'iqama' | 'other' } {
  const clean = id.trim();
  if (!/^\d{10}$/.test(clean)) {
    return { isValid: false, type: 'other' };
  }
  if (clean.startsWith('1')) {
    return { isValid: true, type: 'saudi' };
  }
  if (clean.startsWith('2')) {
    return { isValid: true, type: 'iqama' };
  }
  return { isValid: true, type: 'other' };
}

// 3. Mask Sensitive National ID for UI Privacy (e.g. 104****789)
export function maskSensitiveId(id: string | undefined | null): string {
  if (!id) return '';
  const clean = id.trim();
  if (clean.length <= 4) return clean;
  if (clean.length === 10) {
    return `${clean.slice(0, 3)}****${clean.slice(7)}`;
  }
  return `${clean.slice(0, 2)}***${clean.slice(-2)}`;
}

// 4. Rate Limiter for client-side actions to prevent request flooding
class ClientRateLimiter {
  private timestamps: Map<string, number[]> = new Map();

  public isAllowed(actionKey: string, maxCalls: number = 5, windowMs: number = 2000): boolean {
    const now = Date.now();
    const calls = this.timestamps.get(actionKey) || [];
    const recentCalls = calls.filter(t => now - t < windowMs);
    
    if (recentCalls.length >= maxCalls) {
      return false;
    }
    
    recentCalls.push(now);
    this.timestamps.set(actionKey, recentCalls);
    return true;
  }
}

export const rateLimiter = new ClientRateLimiter();

// 5. Debounce utility for high performance search inputs
export function debounce<T extends (...args: any[]) => void>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

// 6. Hidden Lightweight Audit Log System
export function logAuditEvent(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  const fullEntry: AuditLogEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    ipOrOrigin: typeof window !== 'undefined' ? window.location.hostname || 'Client Session' : 'Server',
    ...entry,
  };

  try {
    const existing = getAuditLogs();
    const updated = [fullEntry, ...existing].slice(0, MAX_AUDIT_LOGS);
    localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify(updated));
  } catch (err) {
    console.warn('[Audit Logger] Failed to write audit event:', err);
  }

  return fullEntry;
}

export function getAuditLogs(): AuditLogEntry[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_AUDIT_LOGS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[Audit Logger] Failed to read audit logs:', err);
  }
  return [];
}

export function clearAuditLogs(performedBy: string = 'admin'): void {
  try {
    const wipeRecord: AuditLogEntry = {
      id: `audit_${Date.now()}_wipe`,
      timestamp: new Date().toISOString(),
      action: 'SECURITY_ALERT',
      category: 'ADMIN',
      severity: 'HIGH',
      titleAr: 'تفريغ وتصفير سجل الرقابة والأمان (Audit Log Cleared)',
      titleEn: 'Audit Log Cleared by Administrator',
      performedBy,
      userRole: 'admin',
      details: { reason: 'Manual Log Rotation / Clear by Admin' },
      status: 'SUCCESS',
      ipOrOrigin: typeof window !== 'undefined' ? window.location.hostname : 'Client',
    };
    localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify([wipeRecord]));
  } catch (err) {
    console.warn('[Audit Logger] Failed to clear audit logs:', err);
  }
}

export function exportAuditLogsJson(): void {
  const logs = getAuditLogs();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Hajj_Audit_Log_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportAuditLogsTxt(): void {
  const logs = getAuditLogs();
  let textContent = `=========================================================================\n`;
  textContent += `      DOMESTIC HAJJ MANAGEMENT HUB - SECURE AUDIT LOG REPORT\n`;
  textContent += `      Developed by Mostafa Hamed @TDM-Tech | Exported: ${new Date().toLocaleString('ar-SA')}\n`;
  textContent += `=========================================================================\n\n`;

  logs.forEach((log, index) => {
    textContent += `[${index + 1}] ID: ${log.id} | ${log.timestamp}\n`;
    textContent += `    ACTION: ${log.action} | CATEGORY: ${log.category} | SEVERITY: ${log.severity}\n`;
    textContent += `    TITLE: ${log.titleAr} (${log.titleEn})\n`;
    textContent += `    USER: ${log.performedBy} (${log.userRole || 'admin'})\n`;
    textContent += `    STATUS: ${log.status} | ORIGIN: ${log.ipOrOrigin || 'Local'}\n`;
    if (log.details) {
      textContent += `    DETAILS: ${JSON.stringify(log.details)}\n`;
    }
    textContent += `-------------------------------------------------------------------------\n`;
  });

  const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(textContent);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Hajj_Audit_Log_${new Date().toISOString().slice(0, 10)}.txt`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
