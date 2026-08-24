import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  AlertCircle,
  Cloud,
  Lock,
  Radio
} from 'lucide-react';
import { CustomerPartner, OdooConnectionConfig, AuthUser } from './types';
import { INITIAL_CUSTOMERS } from './data/sampleCustomers';
import { Navbar } from './components/Navbar';
import { CustomerTable } from './components/CustomerTable';
import { CustomerFormModal } from './components/CustomerFormModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { ExcelExportModal } from './components/ExcelExportModal';
import { AIBusinessCardScanner } from './components/AIBusinessCardScanner';
import { OdooSyncModal } from './components/OdooSyncModal';
import { SystemProfileGuideModal } from './components/SystemProfileGuideModal';
import { Footer } from './components/Footer';
import { MinistryIntegrationModal } from './components/MinistryIntegrationModal';
import { CloudDeployModal } from './components/CloudDeployModal';
import { LoginModal } from './components/LoginModal';
import { BatchActionToolbar } from './components/BatchActionToolbar';
import { QuickEntryBar } from './components/QuickEntryBar';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { NusukSyncModal } from './components/NusukSyncModal';
import { UserManagerModal } from './components/UserManagerModal';
import { UserProfileModal } from './components/UserProfileModal';
import { validateCustomerRecord } from './utils/odooSchema';
import { Language, translations } from './utils/i18n';
import { UserPermissions } from './types';
import { logAuditEvent } from './utils/security';

const STORAGE_KEY_CUSTOMERS = 'odoo_hub_customers_v2';
const STORAGE_KEY_CONFIG = 'odoo_hub_config_v2';
const STORAGE_KEY_LANG = 'odoo_hub_lang_v1';
const STORAGE_KEY_AUTH_USER = 'hajj_auth_user_v1';
const STORAGE_KEY_AUTH_TOKEN = 'hajj_auth_token_v1';
const STORAGE_KEY_THEME = 'hajj_theme_mode_v1';

export default function App() {
  const serverVersionRef = useRef<number>(0);
  const [isServerConnected, setIsServerConnected] = useState<boolean>(true);

  // Theme Mode State ('light' or 'dark')
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
      if (savedTheme !== null) {
        return savedTheme === 'dark';
      }
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem(STORAGE_KEY_THEME, 'dark');
      } catch (e) {}
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem(STORAGE_KEY_THEME, 'light');
      } catch (e) {}
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // 1. Language State ('ar' Arabic by default)
  const [lang, setLang] = useState<Language>(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEY_LANG);
      if (savedLang === 'en' || savedLang === 'ar') {
        return savedLang;
      }
    } catch (e) {
      console.warn('Failed to parse saved lang');
    }
    return 'ar';
  });

  const toggleLanguage = () => {
    setLang(prev => {
      const nextLang = prev === 'ar' ? 'en' : 'ar';
      try {
        localStorage.setItem(STORAGE_KEY_LANG, nextLang);
      } catch (e) {
        console.warn('Failed to store lang');
      }
      return nextLang;
    });
  };

  // 2. Authentication & 24/7 Security State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTH_USER);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved user');
    }
    return null;
  });

  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_AUTH_TOKEN);
    } catch (e) {
      return null;
    }
  });

  const handleLoginSuccess = (user: AuthUser, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    try {
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEY_AUTH_TOKEN, token);
    } catch (e) {
      console.warn('Failed to save session to localStorage');
    }
    showToast(
      lang === 'ar' 
        ? `أهلاً بك، ${user.name}! تم تسجيل الدخول بنجاح.` 
        : `Welcome, ${user.name}! Successfully signed in.`
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH_USER);
      localStorage.removeItem(STORAGE_KEY_AUTH_TOKEN);
    } catch (e) {
      console.warn('Failed to clear session');
    }
    showToast(lang === 'ar' ? 'تم تسجيل الخروج بنجاح.' : 'Logged out successfully.', 'info');
  };

  // 3. Core Customers State (Loaded from Central Shared Server Database)
  const [customers, setCustomers] = useState<CustomerPartner[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CUSTOMERS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse cached customers');
    }
    return [];
  });

  // Central Database Initial Load & Real-Time Sync
  useEffect(() => {
    let isMounted = true;
    const fetchInitialSharedData = async () => {
      try {
        const res = await fetch('/api/pilgrims');
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.pilgrims && Array.isArray(data.pilgrims)) {
            setCustomers(data.pilgrims);
            serverVersionRef.current = data.version || 1;
            setIsServerConnected(true);
          }
        }
      } catch (err) {
        console.warn('Could not fetch shared database on load, using local cache:', err);
        setIsServerConnected(false);
      }
    };

    fetchInitialSharedData();

    // Verify and refresh current user profile from server if session exists
    if (authToken) {
      fetch('/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })
        .then(res => res.json())
        .then(data => {
          if (isMounted && data.authenticated && data.user) {
            setCurrentUser(data.user);
            try {
              localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(data.user));
            } catch (e) {}
          }
        })
        .catch(() => {});
    }

    // 2.5s Real-Time Multi-User Polling Sync
    const syncInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/pilgrims/sync?version=${serverVersionRef.current}`);
        if (res.ok) {
          const data = await res.json();
          setIsServerConnected(true);
          if (data.upToDate === false && data.pilgrims && Array.isArray(data.pilgrims)) {
            setCustomers(data.pilgrims);
            serverVersionRef.current = data.version;
          }
        }
      } catch (err) {
        // network blip
        setIsServerConnected(false);
      }
    }, 2500);

    return () => {
      isMounted = false;
      clearInterval(syncInterval);
    };
  }, []);

  const [odooConfig, setOdooConfig] = useState<OdooConnectionConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved Odoo config');
    }
    return {
      url: 'https://mycompany.odoo.com',
      db: 'production-db',
      username: 'admin@alresala.sa',
      apiKey: '',
      version: 'v18',
      isConnected: false,
    };
  });

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCleaning, setIsCleaning] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [showQuickEntry, setShowQuickEntry] = useState(true);
  const [currentTab, setCurrentTab] = useState<'table' | 'analytics'>('table');

  // 4. Modals State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerPartner | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAIExtractOpen, setIsAIExtractOpen] = useState(false);
  const [isOdooSyncOpen, setIsOdooSyncOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isMinistryDROpen, setIsMinistryDROpen] = useState(false);
  const [isNusukSyncOpen, setIsNusukSyncOpen] = useState(false);
  const [isCloudDeployOpen, setIsCloudDeployOpen] = useState(false);
  const [isUserManagerOpen, setIsUserManagerOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [deleteModalConfig, setDeleteModalConfig] = useState<{
    isOpen: boolean;
    isAllData: boolean;
    count: number;
  }>({
    isOpen: false,
    isAllData: false,
    count: 0,
  });

  // Permission Check Helper
  const hasPerm = (key: keyof UserPermissions): boolean => {
    if (!currentUser) return true;
    if (currentUser.role === 'admin') return true;
    if (!currentUser.permissions) return true;
    return Boolean(currentUser.permissions[key]);
  };

  const handleUserSwitched = (switchedUser: AuthUser) => {
    setCurrentUser(switchedUser);
    try {
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(switchedUser));
    } catch (e) {
      console.warn('Failed to save switched user');
    }
  };

  const handleProfileUpdated = (updatedUser: AuthUser) => {
    setCurrentUser(updatedUser);
    try {
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updatedUser));
    } catch (e) {
      console.warn('Failed to save updated profile');
    }
  };

  // 5. Toast Notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Auto-Sync Helper for Live Odoo Push
  const autoPushToOdoo = (items: CustomerPartner[]) => {
    if (!odooConfig.url || !odooConfig.db || !odooConfig.apiKey || !odooConfig.autoSyncToOdoo || items.length === 0) {
      return;
    }
    fetch('/api/odoo/push-customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config: odooConfig,
        customers: items,
      }),
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        console.log(`[Auto-Sync to Odoo] Successfully synced ${items.length} records.`);
      }
    })
    .catch(err => {
      console.warn('[Auto-Sync to Odoo] Push failed:', err);
    });
  };

  // Handler for receiving a new pilgrim directly from Nusuk Webhook
  const handleNusukPilgrimReceived = (newPilgrim: CustomerPartner) => {
    setCustomers(prev => {
      const exists = prev.some(c => c.id === newPilgrim.id || (newPilgrim.national_id && c.national_id === newPilgrim.national_id));
      if (exists) {
        return prev.map(c => (c.id === newPilgrim.id || c.national_id === newPilgrim.national_id ? { ...c, ...newPilgrim } : c));
      }
      return [newPilgrim, ...prev];
    });

    // Save to shared database
    fetch('/api/pilgrims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pilgrim: newPilgrim }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    // Auto-sync to Odoo if enabled
    autoPushToOdoo([newPilgrim]);

    logAuditEvent({
      action: 'NUSUK_SYNC',
      category: 'SYNC',
      severity: 'INFO',
      titleAr: `استقبال حجز فوري من منصة نسك (${newPilgrim.name})`,
      titleEn: `Live Nusuk booking received: ${newPilgrim.name}`,
      performedBy: 'Nusuk Webhook Gateway',
      userRole: 'system',
      details: {
        pilgrimId: newPilgrim.id,
        nationalId: newPilgrim.national_id,
        name: newPilgrim.name,
        package: newPilgrim.hajj_package,
        reservationNo: newPilgrim.reservation_no,
      },
      status: 'SUCCESS',
    });

    showToast(
      lang === 'ar'
        ? `🕋 تم استقبال حجز فوري من منصة نسك: الحاج (${newPilgrim.name}) - باقة (${newPilgrim.hajj_package || 'باقة نسك'})`
        : `🕋 Live booking received from Nusuk: ${newPilgrim.name} (${newPilgrim.hajj_package || 'Nusuk Package'})`,
      'success'
    );
  };

  // Cache to LocalStorage for offline resilience
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOMERS, JSON.stringify(customers));
    } catch (e) {
      console.warn('Failed to save customers to localStorage');
    }
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(odooConfig));
    } catch (e) {
      console.warn('Failed to save config to localStorage');
    }
  }, [odooConfig]);

  // Customer Management Handlers (All backed by Shared Central Database)
  const handleSaveCustomer = (customer: CustomerPartner) => {
    setCustomers(prev => {
      const exists = prev.some(c => c.id === customer.id);
      if (exists) {
        return prev.map(c => (c.id === customer.id ? customer : c));
      } else {
        return [customer, ...prev];
      }
    });

    // Sync to shared central server
    fetch(`/api/pilgrims/${customer.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    // Auto-sync to Odoo if configured
    autoPushToOdoo([customer]);

    showToast(lang === 'ar' ? `تم حفظ ومزامنة سجل الحاج: "${customer.name}"` : `Saved & synced customer "${customer.name}"`);
    setEditingCustomer(null);
  };

  const handleDeleteCustomer = (id: string) => {
    const target = customers.find(c => c.id === id);
    setCustomers(prev => prev.filter(c => c.id !== id));
    setSelectedIds(prev => prev.filter(i => i !== id));

    // Sync to shared central server
    fetch(`/api/pilgrims/${id}`, {
      method: 'DELETE',
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    logAuditEvent({
      action: 'SINGLE_DELETE',
      category: 'DELETE',
      severity: 'MEDIUM',
      titleAr: `حذف سجل حاج (${target?.name || id})`,
      titleEn: `Single pilgrim deletion: ${target?.name || id}`,
      performedBy: currentUser?.name || 'admin',
      userRole: currentUser?.role || 'admin',
      details: { id, name: target?.name, nationalId: target?.national_id },
      status: 'SUCCESS',
    });

    showToast(lang === 'ar' ? 'تم حذف السجل بنجاح من قاعدة البيانات المشتركة.' : 'Customer record removed from shared database.');
  };

  const handleDuplicateCustomer = (cust: CustomerPartner) => {
    const duplicated: CustomerPartner = {
      ...cust,
      id: `pilgrim_${Date.now()}`,
      ref: `${cust.ref || 'HJ'}-COPY`,
      name: `${cust.name} (نسخة)`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'ready',
    };
    setCustomers(prev => [duplicated, ...prev]);

    // Sync to shared central server
    fetch('/api/pilgrims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pilgrim: duplicated }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    showToast(lang === 'ar' ? `تم تكرار السجل لـ ${cust.name}` : `Duplicated record for ${cust.name}`);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleToggleSelectPage = (pageIds: string[]) => {
    const allSelected = pageIds.length > 0 && pageIds.every(id => selectedIds.includes(id));
    if (allSelected) {
      // Deselect current page items
      setSelectedIds(prev => prev.filter(id => !pageIds.includes(id)));
    } else {
      // Select all current page items
      setSelectedIds(prev => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleSelectAllRecords = () => {
    setSelectedIds(customers.map(c => c.id));
    showToast(
      lang === 'ar'
        ? `تم تحديد جميع السجلات في قاعدة البيانات بالكامل (${customers.length} سجل)`
        : `Selected all ${customers.length} database records`
    );
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === customers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(customers.map(c => c.id));
    }
  };

  const handleImportComplete = (newCustomers: CustomerPartner[]) => {
    setCustomers(prev => [...newCustomers, ...prev]);

    // Push to shared central database
    fetch('/api/pilgrims/batch-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pilgrims: newCustomers }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    // Auto-sync batch to Odoo
    autoPushToOdoo(newCustomers);

    logAuditEvent({
      action: 'BULK_EXCEL_IMPORT',
      category: 'IMPORT',
      severity: 'MEDIUM',
      titleAr: `استيراد كشف إكسل جديد (${newCustomers.length} حاج)`,
      titleEn: `Bulk Excel Import (${newCustomers.length} records)`,
      performedBy: currentUser?.name || 'admin',
      userRole: currentUser?.role || 'admin',
      details: {
        count: newCustomers.length,
        sampleNames: newCustomers.slice(0, 3).map(c => c.name),
      },
      status: 'SUCCESS',
    });

    showToast(lang === 'ar' ? `تم استيراد ${newCustomers.length} سجل حاج وحفظها في قاعدة البيانات المشتركة!` : `Imported ${newCustomers.length} records to shared database!`);
  };

  const handleAddAIExtracted = (newCustomers: CustomerPartner[]) => {
    setCustomers(prev => [...newCustomers, ...prev]);

    fetch('/api/pilgrims/batch-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pilgrims: newCustomers }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    // Auto-sync AI records to Odoo
    autoPushToOdoo(newCustomers);

    logAuditEvent({
      action: 'AI_CLEANSE',
      category: 'ADMIN',
      severity: 'INFO',
      titleAr: `استخراج وإضافة ${newCustomers.length} سجل بالذكاء الاصطناعي`,
      titleEn: `AI Scanner extracted ${newCustomers.length} records`,
      performedBy: currentUser?.name || 'admin',
      userRole: currentUser?.role || 'admin',
      details: { count: newCustomers.length },
      status: 'SUCCESS',
    });

    showToast(lang === 'ar' ? `تمت إضافة ${newCustomers.length} سجل مستخرج بالذكاء الاصطناعي!` : `Added ${newCustomers.length} AI-extracted customer(s)!`);
  };

  const handleCustomersSynced = (updatedCustomers: CustomerPartner[]) => {
    setCustomers(updatedCustomers);

    fetch('/api/pilgrims/batch-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customers: updatedCustomers }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    logAuditEvent({
      action: 'ODOO_SYNC_TRIGGER',
      category: 'SYNC',
      severity: 'HIGH',
      titleAr: `مزامنة وتحديث سجلات الحجاج مع أودو (${updatedCustomers.length} سجل)`,
      titleEn: `Batch sync with Odoo ERP (${updatedCustomers.length} records)`,
      performedBy: currentUser?.name || 'admin',
      userRole: currentUser?.role || 'admin',
      details: {
        count: updatedCustomers.length,
        odooDb: odooConfig.db,
        odooUrl: odooConfig.url,
      },
      status: 'SUCCESS',
    });

    showToast(lang === 'ar' ? `تمت مزامنة السجلات بنجاح مع Odoo res.partner!` : `Synchronized records with Odoo res.partner!`);
  };

  // Bulk Actions
  const handleBulkAICleanse = async () => {
    const targets = customers.filter(c => selectedIds.includes(c.id));
    if (targets.length === 0) return;

    try {
      setIsCleaning(true);
      const res = await fetch('/api/gemini/cleanse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customers: targets }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.customers && Array.isArray(data.customers)) {
          const cleanedMap = new Map<string, Partial<CustomerPartner>>(
            data.customers.map((c: any) => [c.id || c.ref, c])
          );
          const updatedList = customers.map(c => {
            if (selectedIds.includes(c.id)) {
              const cleaned = cleanedMap.get(c.id) || (c.ref ? cleanedMap.get(c.ref) : undefined);
              if (cleaned && typeof cleaned === 'object') {
                const merged: CustomerPartner = {
                  ...c,
                  ...cleaned,
                  updated_at: new Date().toISOString(),
                };
                const errs = validateCustomerRecord(merged);
                return {
                  ...merged,
                  status: errs.length === 0 ? 'ready' : 'warning',
                  validationErrors: errs,
                };
              }
            }
            return c;
          });

          setCustomers(updatedList);

          // Push to shared server
          fetch('/api/pilgrims/batch-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customers: updatedList }),
          }).then(r => r.json()).then(d => {
            if (d.version) serverVersionRef.current = d.version;
          }).catch(console.error);

          showToast(lang === 'ar' ? `قام الذكاء الاصطناعي بتنقيح ومطابقة ${targets.length} سجل محدد ومزامنتها للجميع!` : `AI cleaned and standardized ${targets.length} record(s)!`);
        }
      } else {
        showToast(lang === 'ar' ? 'فشلت معالجة التنقيح بالذكاء الاصطناعي' : 'AI Cleansing failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error executing AI cleanse', 'error');
    } finally {
      setIsCleaning(false);
    }
  };

  const handleBulkAddTag = (tag: string) => {
    const updated = customers.map(c => {
      if (selectedIds.includes(c.id)) {
        const currentTags = c.tags || [];
        if (!currentTags.includes(tag)) {
          return { ...c, tags: [...currentTags, tag], updated_at: new Date().toISOString() };
        }
      }
      return c;
    });
    setCustomers(updated);

    fetch('/api/pilgrims/batch-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customers: updated }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    showToast(lang === 'ar' ? `تمت إضافة الوسم "${tag}" إلى ${selectedIds.length} سجل ومزامنتها للجميع` : `Added tag "${tag}" to ${selectedIds.length} customer(s)`);
  };

  const handleBulkSetPaymentTerm = (term: string) => {
    const updated = customers.map(c => {
      if (selectedIds.includes(c.id)) {
        return {
          ...c,
          property_payment_term_id: term,
          updated_at: new Date().toISOString(),
        };
      }
      return c;
    });
    setCustomers(updated);

    fetch('/api/pilgrims/batch-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customers: updated }),
    }).then(res => res.json()).then(data => {
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    showToast(lang === 'ar' ? `تم تحديد شرط السداد "${term}" لـ ${selectedIds.length} سجل ومزامنتها` : `Set payment term to "${term}" for ${selectedIds.length} customer(s)`);
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (!hasPerm('canDeletePilgrim')) {
      showToast(
        lang === 'ar'
          ? 'عفواً، لا تملك صلاحية حذف سجلات الحجاج. يرجى مراجعة إدارة النظام.'
          : 'Unauthorized: You do not have permission to delete pilgrim records.',
        'error'
      );
      return;
    }
    setDeleteModalConfig({
      isOpen: true,
      isAllData: false,
      count: selectedIds.length,
    });
  };

  const handleDeleteAllRecords = () => {
    if (customers.length === 0) return;
    if (!hasPerm('canDeleteAllData')) {
      showToast(
        lang === 'ar'
          ? 'عفواً، عملية مسح وتفريغ قاعدة البيانات بالكامل تتطلب صلاحية المدير العام (Admin).'
          : 'Unauthorized: Wiping the entire database requires Admin privileges.',
        'error'
      );
      return;
    }
    setDeleteModalConfig({
      isOpen: true,
      isAllData: true,
      count: customers.length,
    });
  };

  const executeConfirmDelete = () => {
    if (deleteModalConfig.isAllData) {
      const count = customers.length;
      setCustomers([]);
      setSelectedIds([]);
      setDeleteModalConfig({ isOpen: false, isAllData: false, count: 0 });

      // Wipe server shared database
      fetch('/api/pilgrims/clear-all', {
        method: 'POST',
      }).then(res => res.json()).then(data => {
        if (data.version) serverVersionRef.current = data.version;
      }).catch(console.error);

      logAuditEvent({
        action: 'DELETE_ALL',
        category: 'DELETE',
        severity: 'CRITICAL',
        titleAr: `مسح وتفريغ قاعدة البيانات بالكامل (${count} سجل)`,
        titleEn: `Complete database wipe (${count} records)`,
        performedBy: currentUser?.name || 'admin',
        userRole: currentUser?.role || 'admin',
        details: { recordsDeleted: count },
        status: 'SUCCESS',
      });

      showToast(
        lang === 'ar'
          ? `تم حذف كافة البيانات (${count} سجل) وتفريغ قاعدة البيانات بالكامل للجميع.`
          : `Successfully deleted all ${count} shared database records.`
      );
    } else {
      const count = selectedIds.length;
      if (count === 0) return;
      const idsToDelete = [...selectedIds];
      setCustomers(prev => prev.filter(c => !idsToDelete.includes(c.id)));
      setSelectedIds([]);
      setDeleteModalConfig({ isOpen: false, isAllData: false, count: 0 });

      // Batch delete on server
      fetch('/api/pilgrims/batch-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: idsToDelete }),
      }).then(res => res.json()).then(data => {
        if (data.version) serverVersionRef.current = data.version;
      }).catch(console.error);

      logAuditEvent({
        action: 'MASS_DELETE',
        category: 'DELETE',
        severity: 'HIGH',
        titleAr: `حذف جماعي لـ (${count}) سجل حجاج`,
        titleEn: `Mass deletion of (${count}) pilgrim records`,
        performedBy: currentUser?.name || 'admin',
        userRole: currentUser?.role || 'admin',
        details: { count, recordIds: idsToDelete },
        status: 'SUCCESS',
      });

      showToast(
        lang === 'ar'
          ? `تم حذف ${count} سجل محدد بنجاح من قاعدة البيانات المشتركة.`
          : `Successfully deleted ${count} selected records.`
      );
    }
  };

  const handleResetSampleData = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setSelectedIds([]);

    fetch('/api/pilgrims/reset-sample', {
      method: 'POST',
    }).then(res => res.json()).then(data => {
      if (data.pilgrims) setCustomers(data.pilgrims);
      if (data.version) serverVersionRef.current = data.version;
    }).catch(console.error);

    logAuditEvent({
      action: 'SYSTEM_RESET',
      category: 'ADMIN',
      severity: 'HIGH',
      titleAr: 'استعادة البيانات التجريبية لقاعدة البيانات المشتركة',
      titleEn: 'Restored sample database records',
      performedBy: currentUser?.name || 'admin',
      userRole: currentUser?.role || 'admin',
      details: { sampleCount: INITIAL_CUSTOMERS.length },
      status: 'SUCCESS',
    });

    showToast(lang === 'ar' ? 'تم استعادة بيانات حجاج الداخل التجريبية في قاعدة البيانات المشتركة' : 'Loaded sample records in shared database');
  };

  // 0. Authentication Gate (Require Login if not authenticated)
  if (!currentUser) {
    return (
      <LoginModal
        onLoginSuccess={handleLoginSuccess}
        lang={lang}
        onToggleLang={toggleLanguage}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen w-full bg-[#f0f2f5] dark:bg-[#0c1322] text-gray-900 dark:text-gray-100 font-sans overflow-hidden" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className={`fixed top-14 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${lang === 'ar' ? 'left-4' : 'right-4'}`}>
          <div className={`flex items-center gap-2 px-3.5 py-2 rounded shadow-lg border text-xs font-semibold ${
            toastMessage.type === 'success'
              ? 'bg-[#714B67] text-white border-purple-300'
              : toastMessage.type === 'error'
              ? 'bg-red-900 text-white border-red-700'
              : 'bg-gray-900 text-white border-gray-700'
          }`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* 1. Main Navigation Bar */}
      <Navbar
        customers={customers}
        odooConfig={odooConfig}
        onOpenNewCustomer={() => {
          if (!hasPerm('canCreatePilgrim')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية إضافة حجاج جدد' : 'Unauthorized: Cannot create pilgrims', 'error');
            return;
          }
          setEditingCustomer(null);
          setIsFormModalOpen(true);
        }}
        onOpenImport={() => {
          if (!hasPerm('canImportExcel')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية استيراد كشوف الإكسل' : 'Unauthorized: Cannot import Excel', 'error');
            return;
          }
          setIsImportModalOpen(true);
        }}
        onOpenExport={() => {
          if (!hasPerm('canExportExcel')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية تصدير الكشوف' : 'Unauthorized: Cannot export Excel', 'error');
            return;
          }
          setIsExportModalOpen(true);
        }}
        onOpenAIExtract={() => {
          if (!hasPerm('canScanAI')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية مسح البطاقات بالذكاء الاصطناعي' : 'Unauthorized: Cannot use AI scanner', 'error');
            return;
          }
          setIsAIExtractOpen(true);
        }}
        onOpenOdooSync={() => {
          if (!hasPerm('canSyncOdoo')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية المزامنة السحابية' : 'Unauthorized: Cannot sync cloud database', 'error');
            return;
          }
          setIsOdooSyncOpen(true);
        }}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenMinistryDR={() => {
          if (!hasPerm('canAccessMinistryDR')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية الوصول لمركز معلومات وزارة الحج' : 'Unauthorized: Cannot access Ministry Hub', 'error');
            return;
          }
          setIsMinistryDROpen(true);
        }}
        onOpenNusukSync={() => {
          if (!hasPerm('canAccessNusuk')) {
            showToast(lang === 'ar' ? 'عفواً، لا تملك صلاحية الوصول لمنصة نسك المباشرة' : 'Unauthorized: Cannot access Nusuk live stream', 'error');
            return;
          }
          setIsNusukSyncOpen(true);
        }}
        onOpenCloudDeploy={() => setIsCloudDeployOpen(true)}
        onOpenUserManager={() => setIsUserManagerOpen(true)}
        onOpenEditProfile={() => setIsProfileModalOpen(true)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        lang={lang}
        onToggleLang={toggleLanguage}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        currentUser={currentUser}
        onLogout={handleLogout}
        currentTab={currentTab}
        onTabChange={setCurrentTab}
      />

      {/* 2. Fast Inline Quick Add Row (Only on Table View) */}
      {currentTab === 'table' && showQuickEntry && (
        <QuickEntryBar
          onAddCustomer={handleSaveCustomer}
          onOpenFullModal={() => {
            setEditingCustomer(null);
            setIsFormModalOpen(true);
          }}
          lang={lang}
        />
      )}

      {/* 3. Main View: Table OR Analytics Dashboard */}
      {currentTab === 'analytics' ? (
        <div className="flex-1 overflow-y-auto">
          <AnalyticsDashboard
            customers={customers}
            lang={lang}
            onNavigateToTable={() => setCurrentTab('table')}
            onFilterByQuery={(key, value) => {
              setSearchTerm(value);
              setCurrentTab('table');
            }}
          />
        </div>
      ) : (
        <main className="flex-1 flex overflow-hidden p-2 sm:p-3">
          <CustomerTable
            customers={customers}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectPage={handleToggleSelectPage}
            onSelectAllRecords={handleSelectAllRecords}
            onClearSelection={handleClearSelection}
            onToggleSelectAll={handleToggleSelectAll}
            onEditCustomer={customer => {
              setEditingCustomer(customer);
              setIsFormModalOpen(true);
            }}
            onDeleteCustomer={handleDeleteCustomer}
            onDeleteSelected={handleBulkDelete}
            onDeleteAllRecords={handleDeleteAllRecords}
            onDuplicateCustomer={handleDuplicateCustomer}
            onOpenNewCustomer={() => {
              setEditingCustomer(null);
              setIsFormModalOpen(true);
            }}
            onLoadSamples={handleResetSampleData}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            viewMode={viewMode}
            lang={lang}
          />
        </main>
      )}

      {/* Floating Batch Action Toolbar (Only on Table View) */}
      {currentTab === 'table' && (
        <BatchActionToolbar
          selectedCount={selectedIds.length}
          totalCount={customers.length}
          onClearSelection={() => setSelectedIds([])}
          onExportSelected={() => setIsExportModalOpen(true)}
          onBulkAddTag={handleBulkAddTag}
          onBulkSetPaymentTerm={handleBulkSetPaymentTerm}
          onDeleteSelected={handleBulkDelete}
          onDeleteAll={handleDeleteAllRecords}
          lang={lang}
        />
      )}

      {/* Modals */}
      <ConfirmDeleteModal
        isOpen={deleteModalConfig.isOpen}
        onClose={() => setDeleteModalConfig({ isOpen: false, isAllData: false, count: 0 })}
        onConfirm={executeConfirmDelete}
        count={deleteModalConfig.count}
        isAllData={deleteModalConfig.isAllData}
        lang={lang}
      />
      <CustomerFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingCustomer(null);
        }}
        onSave={handleSaveCustomer}
        initialCustomer={editingCustomer}
        lang={lang}
      />

      <ExcelImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportComplete={handleImportComplete}
        existingCustomers={customers}
        lang={lang}
      />

      <ExcelExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        customers={customers}
        selectedCustomerIds={selectedIds}
        lang={lang}
      />

      <AIBusinessCardScanner
        isOpen={isAIExtractOpen}
        onClose={() => setIsAIExtractOpen(false)}
        onAddCustomers={handleAddAIExtracted}
      />

      <OdooSyncModal
        isOpen={isOdooSyncOpen}
        onClose={() => setIsOdooSyncOpen(false)}
        config={odooConfig}
        onSaveConfig={setOdooConfig}
        customers={customers}
        onCustomersSynced={handleCustomersSynced}
      />

      {/* System Profile & Comprehensive User Guide Modal */}
      <SystemProfileGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        lang={lang}
        currentUser={currentUser}
        onOpenExport={() => setIsExportModalOpen(true)}
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenNusuk={() => setIsNusukSyncOpen(true)}
        onOpenAnalytics={() => setCurrentTab('analytics')}
        onOpenUserManager={() => setIsUserManagerOpen(true)}
        onOpenOdooSync={() => setIsOdooSyncOpen(true)}
      />

      <MinistryIntegrationModal
        isOpen={isMinistryDROpen}
        onClose={() => setIsMinistryDROpen(false)}
        customers={customers}
      />

      <NusukSyncModal
        isOpen={isNusukSyncOpen}
        onClose={() => setIsNusukSyncOpen(false)}
        onNewPilgrimReceived={handleNusukPilgrimReceived}
        lang={lang}
      />

      <CloudDeployModal
        isOpen={isCloudDeployOpen}
        onClose={() => setIsCloudDeployOpen(false)}
        lang={lang}
      />

      <UserManagerModal
        isOpen={isUserManagerOpen}
        onClose={() => setIsUserManagerOpen(false)}
        currentUser={currentUser}
        onUserSwitched={handleUserSwitched}
        lang={lang}
        onShowToast={showToast}
      />

      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        onProfileUpdated={handleProfileUpdated}
        lang={lang}
        onShowToast={showToast}
      />

      {/* Persistent Bottom Footer with Copyright, Sync Status & Stats */}
      <Footer
        lang={lang}
        onOpenNusuk={() => setIsNusukSyncOpen(true)}
        onOpenMinistryDR={() => setIsMinistryDROpen(true)}
        onOpenOdooSync={() => setIsOdooSyncOpen(true)}
        odooConfig={odooConfig}
        totalPilgrimsCount={customers.length}
        currentUser={currentUser}
        isServerConnected={isServerConnected}
      />

    </div>
  );
}
