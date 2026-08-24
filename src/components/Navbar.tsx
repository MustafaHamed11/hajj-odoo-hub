import React, { useState, useRef, useEffect } from 'react';
import { 
  Building2, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Sparkles, 
  HelpCircle, 
  Plus, 
  Database,
  Search,
  LayoutList,
  LayoutGrid,
  CheckCircle2,
  AlertCircle,
  Languages,
  Layers,
  FileDown,
  Cloud,
  LogOut,
  Shield,
  UserCheck,
  Globe,
  BarChart3,
  Users,
  Radio,
  Zap,
  BookOpen,
  ChevronDown,
  User,
  Settings,
  Crown,
  ShieldCheck,
  FileEdit,
  Eye,
  UserCog,
  Edit3,
  Sun,
  Moon
} from 'lucide-react';
import { CustomerPartner, OdooConnectionConfig, AuthUser, UserRole } from '../types';
import { Language, translations } from '../utils/i18n';

interface NavbarProps {
  customers: CustomerPartner[];
  odooConfig: OdooConnectionConfig;
  onOpenNewCustomer: () => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
  onOpenAIExtract: () => void;
  onOpenOdooSync: () => void;
  onOpenGuide: () => void;
  onOpenMinistryDR?: () => void;
  onOpenNusukSync?: () => void;
  onOpenCloudDeploy?: () => void;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  viewMode?: 'list' | 'kanban';
  onViewModeChange?: (mode: 'list' | 'kanban') => void;
  lang: Language;
  onToggleLang: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  onOpenUserManager?: () => void;
  onOpenEditProfile?: () => void;
  currentTab?: 'table' | 'analytics';
  onTabChange?: (tab: 'table' | 'analytics') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  customers,
  odooConfig,
  onOpenNewCustomer,
  onOpenImport,
  onOpenExport,
  onOpenAIExtract,
  onOpenOdooSync,
  onOpenGuide,
  onOpenMinistryDR,
  onOpenNusukSync,
  onOpenCloudDeploy,
  onOpenUserManager,
  onOpenEditProfile,
  searchTerm = '',
  onSearchChange,
  viewMode = 'list',
  onViewModeChange,
  lang,
  onToggleLang,
  isDarkMode = false,
  onToggleTheme,
  currentUser,
  onLogout,
  currentTab = 'table',
  onTabChange,
}) => {
  const t = translations[lang];
  const totalCount = customers.length;
  const isRtl = lang === 'ar';

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const settingsMenuRef = useRef<HTMLDivElement>(null);

  const getRoleIcon = (role?: UserRole, className: string = "w-4 h-4") => {
    switch (role) {
      case 'admin':
        return <Crown className={className} />;
      case 'supervisor':
        return <UserCheck className={className} />;
      case 'data_entry':
        return <FileEdit className={className} />;
      case 'viewer':
        return <Eye className={className} />;
      default:
        return <UserCog className={className} />;
    }
  };

  const getRoleAvatarStyle = (role?: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-amber-400 text-amber-950 border-amber-300';
      case 'supervisor':
        return 'bg-emerald-400 text-emerald-950 border-emerald-300';
      case 'data_entry':
        return 'bg-sky-400 text-sky-950 border-sky-300';
      case 'viewer':
        return 'bg-slate-200 text-slate-800 border-slate-300';
      default:
        return 'bg-purple-300 text-purple-950 border-purple-200';
    }
  };

  const getRoleLabel = (role?: UserRole) => {
    if (isRtl) {
      switch (role) {
        case 'admin': return 'مدير النظام';
        case 'supervisor': return 'مشرف عمليات';
        case 'data_entry': return 'مدخل بيانات';
        case 'viewer': return 'مستعرض';
        default: return 'مستخدم';
      }
    }
    switch (role) {
      case 'admin': return 'System Admin';
      case 'supervisor': return 'Supervisor';
      case 'data_entry': return 'Data Entry';
      case 'viewer': return 'Viewer';
      default: return 'User';
    }
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(event.target as Node)) {
        setIsSettingsMenuOpen(false);
      }
    };
    if (isProfileMenuOpen || isSettingsMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileMenuOpen, isSettingsMenuOpen]);

  return (
    <div className="shrink-0 font-sans select-none" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* 1. Main Header Bar */}
      <header className="flex items-center justify-between px-3.5 sm:px-4 h-13 bg-[#714B67] text-white shrink-0 shadow-md z-30 border-b border-black/10">
        
        {/* Left Side: Brand Logo & Title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 font-bold shadow-inner">
              <span className="text-base">🕋</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xs sm:text-sm tracking-tight text-white whitespace-nowrap">
                {lang === 'ar' ? 'نظام إدارة وتفويج حجاج الداخل' : 'Domestic Hajj & Tafweej Hub'}
              </span>
              <span className="text-[10px] text-purple-200 hidden md:block whitespace-nowrap">
                {lang === 'ar' ? 'شركة حملة الرسالة لخدمات حجاج الداخل' : 'Alresalah Hajj Services Company'}
              </span>
            </div>
          </div>

          {/* Primary View Switcher (Segmented Pill) */}
          <div className="flex items-center bg-black/25 p-1 rounded-xl border border-white/10 shrink-0">
            <button
              onClick={() => onTabChange?.('table')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                currentTab === 'table'
                  ? 'bg-white text-purple-950 shadow-sm'
                  : 'text-purple-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{t.customers}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                currentTab === 'table' ? 'bg-purple-100 text-purple-950' : 'bg-white/20 text-white'
              }`}>
                {totalCount}
              </span>
            </button>

            <button
              onClick={() => onTabChange?.('analytics')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                currentTab === 'analytics'
                  ? 'bg-white text-purple-950 shadow-sm'
                  : 'text-purple-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{t.analytics}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500 text-white font-bold">
                {lang === 'ar' ? 'مؤشرات' : 'Live'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Side: System Settings & User Profile Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* System Settings Dropdown (Includes: Nusuk Link, Ministry OCI DR, Cloud Sync, Dark Theme, Guide, RBAC) */}
          <div className="relative" ref={settingsMenuRef}>
            <button
              type="button"
              onClick={() => setIsSettingsMenuOpen(!isSettingsMenuOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition cursor-pointer text-xs font-semibold ${
                isSettingsMenuOpen
                  ? 'bg-white/25 border-white/30 text-white shadow-inner'
                  : 'bg-black/25 hover:bg-black/40 border-white/15 text-white'
              }`}
              title={lang === 'ar' ? 'إعدادات النظام والربط السحابي' : 'System Settings & Cloud Integrations'}
              id="navbar-settings-dropdown-btn"
            >
              <Settings className={`w-4 h-4 text-amber-300 transition-transform duration-200 ${isSettingsMenuOpen ? 'rotate-90' : ''}`} />
              <span>{lang === 'ar' ? 'إعدادات النظام' : 'System Settings'}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-purple-200 transition-transform duration-150 ${isSettingsMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Settings Popover Dropdown Card */}
            {isSettingsMenuOpen && (
              <div 
                className={`absolute mt-2 w-72 bg-white dark:bg-[#131b2e] text-gray-800 dark:text-gray-100 rounded-2xl shadow-2xl border border-gray-200 dark:border-[#263352] py-2 z-50 animate-in fade-in zoom-in-95 duration-100 ${
                  isRtl ? 'left-0' : 'right-0'
                }`}
              >
                {/* Header */}
                <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-[#263352] bg-gray-50/80 dark:bg-[#1a233a] rounded-t-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-[#714B67]/10 dark:bg-purple-900/40 text-[#714B67] dark:text-purple-300">
                      <Settings className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100">
                        {lang === 'ar' ? 'إعدادات النظام والربط' : 'System & Cloud Settings'}
                      </h4>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        {lang === 'ar' ? 'منصات الربط والمزامنة والمظهر' : 'Integrations, Sync & Appearance'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Group 1: Integrations & Cloud Sync */}
                <div className="p-1.5 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    {lang === 'ar' ? 'الربط السحابي والمنصات الحكومية' : 'Cloud & Government Links'}
                  </div>

                  {/* 1. Nusuk Live Link */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsMenuOpen(false);
                      onOpenNusukSync?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-gray-800 dark:text-gray-200 hover:text-emerald-900 dark:hover:text-emerald-300 transition text-start cursor-pointer border border-transparent hover:border-emerald-200 dark:hover:border-emerald-800/40"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Radio className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs">{lang === 'ar' ? 'ربط منصة نسك (Webhooks)' : 'Nusuk Live Link'}</span>
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {lang === 'ar' ? 'مزامنة لحظية مع المسار الإلكتروني' : 'Real-time Nusuk portal sync'}
                      </p>
                    </div>
                  </button>

                  {/* 2. Ministry OCI DR */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsMenuOpen(false);
                      onOpenMinistryDR?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/30 text-gray-800 dark:text-gray-200 hover:text-amber-900 dark:hover:text-amber-300 transition text-start cursor-pointer border border-transparent hover:border-amber-200 dark:hover:border-amber-800/40"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs">{lang === 'ar' ? 'وزارة الحج (OCI DR Cloud)' : 'Ministry Hajj DR'}</span>
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      </div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {lang === 'ar' ? 'التعافي السحابي والطوارئ OCI' : 'Disaster Recovery node'}
                      </p>
                    </div>
                  </button>

                  {/* 3. Cloud Database Sync (Odoo & Sheets) */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsMenuOpen(false);
                      onOpenOdooSync?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/30 text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-300 transition text-start cursor-pointer border border-transparent hover:border-blue-200 dark:hover:border-blue-800/40"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-xs block">{lang === 'ar' ? 'المزامنة السحابية وقاعدة Odoo' : 'Cloud Database Sync'}</span>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {lang === 'ar' ? 'ربط PostgreSQL و Odoo و Sheets' : 'PostgreSQL, Odoo & live feeds'}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Group 2: System Preferences & Appearance */}
                <div className="p-1.5 border-t border-gray-100 dark:border-[#263352] space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    {lang === 'ar' ? 'المظهر واللغة' : 'Appearance & Preferences'}
                  </div>

                  {/* Theme Toggle Button */}
                  {onToggleTheme && (
                    <button
                      type="button"
                      onClick={() => {
                        onToggleTheme();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/30 text-gray-800 dark:text-gray-200 transition text-start cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-[#714B67] dark:text-purple-300 flex items-center justify-center shrink-0">
                          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-purple-700 dark:text-purple-300" />}
                        </div>
                        <div>
                          <span className="font-bold text-xs block">{lang === 'ar' ? 'مظهر النظام' : 'Theme Mode'}</span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            {isDarkMode ? (lang === 'ar' ? 'الوضع الداكن مفعّل' : 'Dark Mode Active') : (lang === 'ar' ? 'الوضع الفاتح مفعّل' : 'Light Mode Active')}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#1a233a] border border-gray-200 dark:border-[#2b395b] font-bold text-gray-700 dark:text-gray-200">
                        {isDarkMode ? (lang === 'ar' ? '☀️ فاتح' : '☀️ Light') : (lang === 'ar' ? '🌙 ليلي' : '🌙 Dark')}
                      </span>
                    </button>
                  )}

                  {/* Language Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleLang();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a233a] text-gray-800 dark:text-gray-200 transition text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-[#232f4c] text-gray-700 dark:text-gray-300 flex items-center justify-center shrink-0">
                        <Languages className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block">{lang === 'ar' ? 'لغة الواجهة' : 'Interface Language'}</span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          {lang === 'ar' ? 'العربية (Arabic)' : 'English'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#1a233a] border border-gray-200 dark:border-[#2b395b] font-mono font-bold text-gray-700 dark:text-gray-200">
                      {lang === 'ar' ? 'English' : 'العربية'}
                    </span>
                  </button>
                </div>

                {/* Group 3: Administration & Guide */}
                <div className="p-1.5 border-t border-gray-100 dark:border-[#263352] space-y-1">
                  {onOpenUserManager && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        onOpenUserManager();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/30 text-gray-800 dark:text-gray-200 hover:text-[#714B67] dark:hover:text-purple-300 font-semibold transition text-start cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-xs block">{lang === 'ar' ? 'إدارة المستخدمين والصلاحيات (RBAC)' : 'User Permissions & RBAC'}</span>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                          {lang === 'ar' ? 'الأدوار وحسابات الموظفين' : 'Roles & Access Control'}
                        </p>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsMenuOpen(false);
                      onOpenGuide();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/30 text-gray-800 dark:text-gray-200 hover:text-amber-900 dark:hover:text-amber-300 font-semibold transition text-start cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-xs block">{lang === 'ar' ? 'دليل النظام والملف التعريفي' : 'System Guide & Profile'}</span>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {lang === 'ar' ? 'شرح الحقول والتعليمات' : 'Field Reference & Docs'}
                      </p>
                    </div>
                  </button>
                </div>

              </div>
            )}
          </div>

          {/* User Profile Dropdown Menu */}
          {currentUser && (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={`flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-xl border transition cursor-pointer ${
                  isProfileMenuOpen 
                    ? 'bg-white/25 border-white/30 text-white' 
                    : 'bg-black/25 hover:bg-black/40 border-white/15 text-white'
                }`}
                title={lang === 'ar' ? `حساب: ${currentUser.name} (${getRoleLabel(currentUser.role)})` : `Account: ${currentUser.name} (${getRoleLabel(currentUser.role)})`}
              >
                {/* Role Icon Avatar */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-xs border ${getRoleAvatarStyle(currentUser.role)}`}>
                  {getRoleIcon(currentUser.role, "w-3.5 h-3.5")}
                </div>
                
                {/* User Full Name & Role */}
                <div className="hidden sm:flex flex-col text-start">
                  <span className="font-bold text-xs text-white leading-tight max-w-[130px] md:max-w-[180px] lg:max-w-[220px] truncate" title={currentUser.name}>
                    {currentUser.name}
                  </span>
                  <span className="text-[9.5px] text-purple-200 leading-tight font-medium">
                    {getRoleLabel(currentUser.role)}
                  </span>
                </div>

                <ChevronDown className={`w-3.5 h-3.5 text-purple-200 transition-transform duration-150 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Popover Dropdown Card */}
              {isProfileMenuOpen && (
                <div 
                  className={`absolute mt-2 w-64 bg-white dark:bg-[#131b2e] text-gray-800 dark:text-gray-100 rounded-2xl shadow-2xl border border-gray-200 dark:border-[#263352] py-2 z-50 animate-in fade-in zoom-in-95 duration-100 ${
                    isRtl ? 'left-0' : 'right-0'
                  }`}
                >
                  {/* User Info Header */}
                  <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-[#263352] bg-gray-50/80 dark:bg-[#1a233a] rounded-t-xl">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-xs border ${getRoleAvatarStyle(currentUser.role)}`}>
                        {getRoleIcon(currentUser.role, "w-4.5 h-4.5")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate" title={currentUser.name}>
                          {currentUser.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono truncate">
                          @{currentUser.username}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                        {lang === 'ar' ? 'الدور والصلاحية:' : 'Role:'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-900 dark:text-purple-200 text-[10px] font-bold border border-purple-200 dark:border-purple-700/50 flex items-center gap-1">
                        {getRoleIcon(currentUser.role, "w-3 h-3 text-purple-700 dark:text-purple-300")}
                        <span>{getRoleLabel(currentUser.role)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1 text-xs">
                    {/* Edit Personal Profile Button */}
                    {onOpenEditProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenEditProfile();
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-gray-800 dark:text-gray-200 hover:text-[#714B67] dark:hover:text-purple-300 font-bold transition text-start cursor-pointer"
                        id="navbar-edit-profile-btn"
                      >
                        <Edit3 className="w-4 h-4 text-[#714B67] dark:text-purple-400" />
                        <span className="flex-1">{lang === 'ar' ? 'تعديل بيانات الحساب (الملف الشخصي)' : 'Edit Profile & Details'}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-[#714B67] dark:text-purple-300 font-semibold">
                          {lang === 'ar' ? 'بياناتي' : 'My Account'}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Logout Item */}
                  {onLogout && (
                    <div className="pt-1 border-t border-gray-100 dark:border-[#263352]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold transition text-start cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500 dark:text-red-400" />
                        <span>{lang === 'ar' ? 'تسجيل الخروج من النظام' : 'Sign Out / Logout'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>
      </header>

      {/* 2. High Density Action Sub-bar */}
      <div className="flex flex-wrap items-center justify-between px-3.5 sm:px-4 py-1.5 bg-white dark:bg-[#131b2e] border-b border-gray-300 dark:border-[#263352] shrink-0 shadow-2xs gap-2 text-xs">
        
        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          
          {/* CREATE Button */}
          <button
            onClick={onOpenNewCustomer}
            className="bg-[#714B67] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#5a3c52] transition flex items-center gap-1 shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة حاج / عميل' : 'Add Record'}</span>
          </button>

          {/* IMPORT Button */}
          <button
            onClick={onOpenImport}
            className="bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-50 dark:hover:bg-[#232f4c] transition flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
            <span>{t.importBtn}</span>
          </button>

          {/* EXPORT TO EXCEL Button */}
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 bg-white dark:bg-[#1a233a] border border-gray-300 dark:border-[#2b395b] text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-50 dark:hover:bg-[#232f4c] transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.exportBtn}</span>
          </button>
        </div>

        {/* Search and View Mode Controls */}
        <div className="flex items-center gap-3">
          
          {/* Search */}
          {onSearchChange && (
            <div className="relative">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={e => onSearchChange(e.target.value)}
                className={`py-1.5 border border-gray-300 dark:border-[#2b395b] rounded-lg text-xs w-48 sm:w-72 focus:outline-none focus:ring-1 focus:ring-[#714B67] bg-gray-50/50 dark:bg-[#1a233a] focus:bg-white dark:focus:bg-[#1e293b] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 ${
                  isRtl ? 'pr-7 pl-3' : 'pl-7 pr-3'
                }`}
              />
              <Search className={`w-3.5 h-3.5 absolute top-2.5 text-gray-400 dark:text-gray-500 ${isRtl ? 'right-2' : 'left-2'}`} />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange('')}
                  className={`absolute top-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 font-bold ${isRtl ? 'left-2' : 'right-2'}`}
                >
                  ×
                </button>
              )}
            </div>
          )}

          {/* View Mode Toggle */}
          {onViewModeChange && (
            <div className="flex border border-gray-300 dark:border-[#2b395b] rounded-lg overflow-hidden">
              <button
                onClick={() => onViewModeChange('list')}
                className={`p-1.5 ${viewMode === 'list' ? 'bg-gray-200 dark:bg-[#2b395b] text-gray-800 dark:text-gray-100 font-bold' : 'bg-white dark:bg-[#1a233a] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#232f4c]'} transition cursor-pointer`}
                title="List View"
              >
                <LayoutList className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onViewModeChange('kanban')}
                className={`p-1.5 ${isRtl ? 'border-r' : 'border-l'} border-gray-300 dark:border-[#2b395b] ${viewMode === 'kanban' ? 'bg-gray-200 dark:bg-[#2b395b] text-gray-800 dark:text-gray-100 font-bold' : 'bg-white dark:bg-[#1a233a] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#232f4c]'} transition cursor-pointer`}
                title="Kanban View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

