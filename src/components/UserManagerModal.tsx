import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  User, 
  UserPlus, 
  Users, 
  KeyRound, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Sliders, 
  ArrowRightLeft,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Sparkles,
  Copy,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Upload,
  Database,
  Radio,
  BarChart3,
  RefreshCw,
  ShieldAlert,
  Download,
  FileText,
  Lock,
  Filter,
  ListFilter,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  UserCog
} from 'lucide-react';
import { AuthUser, UserRole, UserPermissions, AuditLogEntry } from '../types';
import { Language } from '../utils/i18n';
import { getAuditLogs, clearAuditLogs, exportAuditLogsJson, exportAuditLogsTxt, logAuditEvent } from '../utils/security';

interface UserManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onUserSwitched?: (user: AuthUser) => void;
  lang: Language;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const STORAGE_KEY_USERS_BACKUP = 'odoo_hub_users_backup_v3';

// Permission Definition Reference
export interface PermissionDefinition {
  key: keyof UserPermissions;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  category: 'pilgrims' | 'imports' | 'integrations' | 'system';
}

export const ALL_PERMISSION_KEYS: PermissionDefinition[] = [
  // 1. Pilgrims Management
  {
    key: 'canCreatePilgrim',
    labelAr: 'إضافة حجاج جدد',
    labelEn: 'Create Pilgrims',
    descAr: 'إمكانية إدخال وإضافة حجاج جدد عبر النماذج أو الإضافة السريعة',
    descEn: 'Allow creating new pilgrim records via forms',
    category: 'pilgrims',
  },
  {
    key: 'canEditPilgrim',
    labelAr: 'تعديل بيانات الحجاج',
    labelEn: 'Edit Pilgrim Records',
    descAr: 'تحديث بيانات الحاج، المخيم، الحافلة، ورقم التصريح وحالة السداد',
    descEn: 'Update pilgrim information, packages, and statuses',
    category: 'pilgrims',
  },
  {
    key: 'canDeletePilgrim',
    labelAr: 'حذف سجلات الحجاج',
    labelEn: 'Delete Pilgrims',
    descAr: 'حذف حاج منفرد أو مجموعة حجاج محددين من الكشف',
    descEn: 'Delete individual or batch selected pilgrim records',
    category: 'pilgrims',
  },
  {
    key: 'canDeleteAllData',
    labelAr: 'مسح وتفريغ قاعدة البيانات بالكامل',
    labelEn: 'Wipe All Database Records',
    descAr: 'صلاحية تفريغ الكشف بالكامل (حساسة جداً وتتطلب حذر)',
    descEn: 'Wipe all database records (High privilege)',
    category: 'pilgrims',
  },

  // 2. Import & Export
  {
    key: 'canImportExcel',
    labelAr: 'استيراد كشوف الإكسل و CSV',
    labelEn: 'Import Excel / CSV Files',
    descAr: 'رفع كشوفات الحجاج بصيغ xlsx/csv ومطابقة الأعمدة الـ24',
    descEn: 'Upload and map Excel spreadsheets with 24-column parser',
    category: 'imports',
  },
  {
    key: 'canExportExcel',
    labelAr: 'تصدير الكشوف إلى Excel',
    labelEn: 'Export Excel Spreadsheets',
    descAr: 'تنزيل كشوف الحجاج وجداول التفويج بصيغة Excel معتمدة',
    descEn: 'Download pilgrim lists and tafweej schedules',
    category: 'imports',
  },
  {
    key: 'canScanAI',
    labelAr: 'مسح البطاقات بالذكاء الاصطناعي (Gemini AI)',
    labelEn: 'AI Card Scanner (Gemini)',
    descAr: 'استخراج بيانات الحجاج من صور الهويات والجوازات تلقائياً',
    descEn: 'OCR scanning of pilgrim IDs and passports via AI',
    category: 'imports',
  },

  // 3. Portals & Integrations
  {
    key: 'canAccessNusuk',
    labelAr: 'بوابة منصة نسك المباشرة (Live Webhook)',
    labelEn: 'Nusuk Live Integration Hub',
    descAr: 'استقبال وتدفق حجوزات الحجاج فور صدورها من منصة نسك',
    descEn: 'Access live Nusuk webhooks and real-time stream',
    category: 'integrations',
  },
  {
    key: 'canAccessMinistryDR',
    labelAr: 'مركز معلومات وزارة الحج (OCI DR)',
    labelEn: 'Ministry OCI DR Hub',
    descAr: 'مركز التعافي من الكوارث والمطابقة الرسمية مع سحابة أوراكل للوزارة',
    descEn: 'Access Oracle Cloud Ministry Disaster Recovery portal',
    category: 'integrations',
  },
  {
    key: 'canSyncOdoo',
    labelAr: 'المزامنة السحابية وقاعدة البيانات',
    labelEn: 'Cloud Database Synchronization',
    descAr: 'إدارة الربط والمزامنة السحابية مع Odoo / PostgreSQL',
    descEn: 'Trigger and monitor cloud database sync',
    category: 'integrations',
  },

  // 4. System & Oversight
  {
    key: 'canViewAnalytics',
    labelAr: 'لوحة المؤشرات والتقارير التحليلية',
    labelEn: 'Analytics & Tafweej Dashboard',
    descAr: 'استعراض الإحصائيات، مؤشرات السداد، ونسب تسكين الحافلات',
    descEn: 'View interactive charts, payment KPIs, and metrics',
    category: 'system',
  },
  {
    key: 'canManageUsers',
    labelAr: 'إدارة المستخدمين والأدوار والصلاحيات (RBAC)',
    labelEn: 'Manage Users & Permissions',
    descAr: 'إضافة المشرفين، تعديل الصلاحيات، وإعادة تعيين كلمات المرور',
    descEn: 'Create users, assign roles, and grant permissions',
    category: 'system',
  },
];

// Preset role configurations
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
  admin: {
    canCreatePilgrim: true,
    canEditPilgrim: true,
    canDeletePilgrim: true,
    canDeleteAllData: true,
    canExportExcel: true,
    canImportExcel: true,
    canSyncOdoo: true,
    canAccessMinistryDR: true,
    canAccessNusuk: true,
    canViewAnalytics: true,
    canScanAI: true,
    canManageUsers: true,
  },
  supervisor: {
    canCreatePilgrim: true,
    canEditPilgrim: true,
    canDeletePilgrim: true,
    canDeleteAllData: false,
    canExportExcel: true,
    canImportExcel: true,
    canSyncOdoo: true,
    canAccessMinistryDR: true,
    canAccessNusuk: true,
    canViewAnalytics: true,
    canScanAI: true,
    canManageUsers: false,
  },
  data_entry: {
    canCreatePilgrim: true,
    canEditPilgrim: true,
    canDeletePilgrim: false,
    canDeleteAllData: false,
    canExportExcel: true,
    canImportExcel: true,
    canSyncOdoo: false,
    canAccessMinistryDR: false,
    canAccessNusuk: false,
    canViewAnalytics: false,
    canScanAI: true,
    canManageUsers: false,
  },
  viewer: {
    canCreatePilgrim: false,
    canEditPilgrim: false,
    canDeletePilgrim: false,
    canDeleteAllData: false,
    canExportExcel: true,
    canImportExcel: false,
    canSyncOdoo: false,
    canAccessMinistryDR: false,
    canAccessNusuk: false,
    canViewAnalytics: true,
    canScanAI: false,
    canManageUsers: false,
  },
  custom: {
    canCreatePilgrim: true,
    canEditPilgrim: true,
    canDeletePilgrim: false,
    canDeleteAllData: false,
    canExportExcel: true,
    canImportExcel: false,
    canSyncOdoo: false,
    canAccessMinistryDR: false,
    canAccessNusuk: false,
    canViewAnalytics: true,
    canScanAI: true,
    canManageUsers: false,
  },
};

export const UserManagerModal: React.FC<UserManagerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserSwitched,
  lang,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<'users' | 'add_user' | 'matrix' | 'audit_log'>('users');
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // System Admin Verification (Restricted to system admin only)
  const isSystemAdmin = !currentUser || currentUser.role === 'admin' || currentUser.username === 'admin';

  // Audit Log State
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO'>('ALL');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'DELETE' | 'SYNC' | 'IMPORT' | 'ADMIN' | 'SECURITY'>('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [isConfirmClearLogs, setIsConfirmClearLogs] = useState(false);

  const refreshAuditLogs = () => {
    setAuditLogs(getAuditLogs());
  };

  // Profile Edit Modal State (Edit user profile data: name, phone, email, status, password, etc.)
  const [editingProfileUser, setEditingProfileUser] = useState<AuthUser | null>(null);
  const [editProfileName, setEditProfileName] = useState('');
  const [editProfileEmail, setEditProfileEmail] = useState('');
  const [editProfilePhone, setEditProfilePhone] = useState('');
  const [editProfileRole, setEditProfileRole] = useState<UserRole>('data_entry');
  const [editProfileStatus, setEditProfileStatus] = useState<'active' | 'suspended'>('active');
  const [editProfileNotes, setEditProfileNotes] = useState('');
  const [editProfileNewPassword, setEditProfileNewPassword] = useState('');
  const [showEditProfilePassword, setShowEditProfilePassword] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // New User Form State
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('data_entry');
  const [newNotes, setNewNotes] = useState('');
  const [newPermissions, setNewPermissions] = useState<UserPermissions>(DEFAULT_ROLE_PERMISSIONS.data_entry);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Just Created Success Banner
  const [justCreatedCreds, setJustCreatedCreds] = useState<{
    user: AuthUser;
    passwordPlain: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Custom Delete Confirmation Modal State (replaces window.confirm)
  const [deleteTargetUser, setDeleteTargetUser] = useState<AuthUser | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Password Reset Modal State
  const [resetModalUser, setResetModalUser] = useState<AuthUser | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  // Generate strong easy password
  const generateStrongPassword = () => {
    const prefixes = ['Hajj', 'Noor', 'Safwa', 'Nusuk', 'Resala', 'Barakah'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const symbols = ['@', '#', '$', '!'];
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    const genPass = `${randomPrefix}${randomSymbol}${randomNum}`;
    setNewPassword(genPass);
    setShowNewPassword(true);
  };

  // Fetch Users
  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/users');
      const data = await res.json();
      if (res.ok && data.users) {
        setUsers(data.users);
        try {
          localStorage.setItem(STORAGE_KEY_USERS_BACKUP, JSON.stringify(data.users));
        } catch (e) {
          // ignore
        }
      }
    } catch (e) {
      console.warn('Failed to load users from server, checking local backup', e);
      try {
        const saved = localStorage.getItem(STORAGE_KEY_USERS_BACKUP);
        if (saved) {
          setUsers(JSON.parse(saved));
        }
      } catch (err) {
        // ignore
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      if (activeTab === 'audit_log') {
        refreshAuditLogs();
      }
    }
  }, [isOpen, activeTab]);

  // Handle Role Change for New User Form
  const handleNewRoleChange = (role: UserRole) => {
    setNewRole(role);
    if (role !== 'custom') {
      setNewPermissions(DEFAULT_ROLE_PERMISSIONS[role]);
    }
  };

  // Create User Submit
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim() || !newName.trim()) {
      onShowToast(isRtl ? 'يرجى كتابة اسم المستخدم، كلمة المرور، والاسم الكامل' : 'Please fill all required fields', 'error');
      return;
    }

    try {
      setIsCreatingUser(true);
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newUsername.trim(),
          password: newPassword.trim(),
          name: newName.trim(),
          role: newRole,
          email: newEmail.trim() || `${newUsername.trim()}@alresalahajj.sa`,
          phone: newPhone.trim(),
          permissions: newPermissions,
          notes: newNotes.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        const createdUser: AuthUser = data.user;
        const passPlain = newPassword.trim();

        // Show success credentials
        setJustCreatedCreds({
          user: createdUser,
          passwordPlain: passPlain,
        });

        logAuditEvent({
          action: 'USER_ROLE_SWITCH',
          category: 'ADMIN',
          severity: 'MEDIUM',
          titleAr: `إنشاء حساب مستخدم جديد (${createdUser.name} - ${createdUser.username})`,
          titleEn: `Created new user account: ${createdUser.username} (${createdUser.role})`,
          performedBy: currentUser?.name || 'admin',
          userRole: currentUser?.role || 'admin',
          details: { id: createdUser.id, username: createdUser.username, role: createdUser.role, email: createdUser.email },
          status: 'SUCCESS',
        });

        onShowToast(data.message || (isRtl ? 'تم إنشاء حساب المستخدم بنجاح' : 'User created successfully'));
        
        // Reset form inputs
        setNewUsername('');
        setNewPassword('');
        setNewName('');
        setNewEmail('');
        setNewPhone('');
        setNewNotes('');
        setNewRole('data_entry');
        setNewPermissions(DEFAULT_ROLE_PERMISSIONS.data_entry);

        loadUsers();
      } else {
        onShowToast(data.error || (isRtl ? 'فشل إنشاء المستخدم' : 'Failed to create user'), 'error');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error creating user', 'error');
    } finally {
      setIsCreatingUser(false);
    }
  };

  // Copy newly created credentials
  const handleCopyCredentials = () => {
    if (!justCreatedCreds) return;
    const text = isRtl
      ? `🕋 بيانات الدخول لنظام حجاج الداخل:\n• اسم المستخدم: ${justCreatedCreds.user.username}\n• كلمة المرور: ${justCreatedCreds.passwordPlain}\n• الدور: ${getRoleBadgeLabel(justCreatedCreds.user.role)}\n• الرابط: ${window.location.origin}`
      : `Hajj Hub Login Credentials:\n• Username: ${justCreatedCreds.user.username}\n• Password: ${justCreatedCreds.passwordPlain}\n• Role: ${justCreatedCreds.user.role}`;

    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 3000);
    onShowToast(isRtl ? 'تم نسخ بيانات الدخول إلى الحافظة' : 'Credentials copied to clipboard');
  };

  // Open Edit User Profile Modal (Name, Phone, Email, Status, Password, Role)
  const handleOpenEditProfile = (user: AuthUser) => {
    setEditingProfileUser(user);
    setEditProfileName(user.name || '');
    setEditProfileEmail(user.email || '');
    setEditProfilePhone(user.phone || '');
    setEditProfileRole(user.role || 'data_entry');
    setEditProfileStatus(user.status || 'active');
    setEditProfileNotes(user.notes || '');
    setEditProfileNewPassword('');
    setShowEditProfilePassword(false);
  };

  // Save User Profile Changes
  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingProfileUser) return;
    if (!editProfileName.trim()) {
      onShowToast(isRtl ? 'يرجى إدخال اسم المستخدم' : 'Name is required', 'error');
      return;
    }

    try {
      setIsSavingProfile(true);
      const res = await fetch(`/api/auth/users/${editingProfileUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editProfileName.trim(),
          role: editProfileRole,
          email: editProfileEmail.trim(),
          phone: editProfilePhone.trim(),
          status: editProfileStatus,
          notes: editProfileNotes.trim(),
          // Preserve their existing permissions or default if role changed
          permissions: editingProfileUser.permissions || DEFAULT_ROLE_PERMISSIONS[editProfileRole] || DEFAULT_ROLE_PERMISSIONS.data_entry,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        // If password was also changed
        if (editProfileNewPassword.trim()) {
          await fetch(`/api/auth/users/${editingProfileUser.id}/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ newPassword: editProfileNewPassword.trim() }),
          });
        }

        logAuditEvent({
          action: 'USER_ROLE_SWITCH',
          category: 'ADMIN',
          severity: 'HIGH',
          titleAr: `تحديث البيانات الشخصية للمستخدم (${editProfileName})`,
          titleEn: `Updated user profile: ${editingProfileUser.username}`,
          performedBy: currentUser?.name || 'admin',
          userRole: currentUser?.role || 'admin',
          details: { id: editingProfileUser.id, username: editingProfileUser.username, email: editProfileEmail, phone: editProfilePhone },
          status: 'SUCCESS',
        });

        onShowToast(data.message || (isRtl ? 'تم تحديث بيانات المستخدم بنجاح' : 'User profile updated successfully'));
        setEditingProfileUser(null);
        setEditProfileNewPassword('');
        loadUsers();
      } else {
        onShowToast(data.error || (isRtl ? 'فشل تحديث بيانات المستخدم' : 'Failed to update user profile'), 'error');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error updating user profile', 'error');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Execute User Deletion (Called from custom modal)
  const executeDeleteUser = async () => {
    if (!deleteTargetUser) return;

    try {
      setIsDeletingUser(true);
      const res = await fetch(`/api/auth/users/${deleteTargetUser.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        logAuditEvent({
          action: 'SINGLE_DELETE',
          category: 'ADMIN',
          severity: 'HIGH',
          titleAr: `حذف حساب المستخدم نهائياً (${deleteTargetUser.name} - ${deleteTargetUser.username})`,
          titleEn: `Deleted user account permanently: ${deleteTargetUser.username}`,
          performedBy: currentUser?.name || 'admin',
          userRole: currentUser?.role || 'admin',
          details: { id: deleteTargetUser.id, username: deleteTargetUser.username, role: deleteTargetUser.role },
          status: 'SUCCESS',
        });

        onShowToast(data.message || (isRtl ? 'تم حذف المستخدم بنجاح' : 'User deleted'));
        setDeleteTargetUser(null);
        loadUsers();
      } else {
        onShowToast(data.error || (isRtl ? 'فشل حذف المستخدم' : 'Failed to delete user'), 'error');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error deleting user', 'error');
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Reset Password Submit
  const handleExecuteResetPassword = async () => {
    if (!resetModalUser || !resetPasswordVal.trim()) return;
    try {
      setIsResetting(true);
      const res = await fetch(`/api/auth/users/${resetModalUser.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: resetPasswordVal.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        logAuditEvent({
          action: 'SECURITY_ALERT',
          category: 'ADMIN',
          severity: 'HIGH',
          titleAr: `إعادة تعيين كلمة مرور المستخدم (${resetModalUser.name} - ${resetModalUser.username})`,
          titleEn: `Admin reset password for user: ${resetModalUser.username}`,
          performedBy: currentUser?.name || 'admin',
          userRole: currentUser?.role || 'admin',
          details: { id: resetModalUser.id, username: resetModalUser.username },
          status: 'SUCCESS',
        });

        onShowToast(data.message || (isRtl ? 'تمت إعادة تعيين كلمة المرور بنجاح' : 'Password reset successfully'));
        setResetModalUser(null);
        setResetPasswordVal('');
      } else {
        onShowToast(data.error || (isRtl ? 'فشل إعادة التعيين' : 'Failed to reset password'), 'error');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error resetting password', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Fast Switch Identity (for testing roles in preview)
  const handleFastSwitch = (user: AuthUser) => {
    if (onUserSwitched) {
      onUserSwitched(user);
      onShowToast(
        isRtl
          ? `تم التبديل بنجاح إلى: ${user.name} (${getRoleBadgeLabel(user.role)})`
          : `Switched identity to: ${user.name} (${user.role})`
      );
      onClose();
    }
  };

  const getRoleBadgeLabel = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return isRtl ? 'المدير العام (Admin)' : 'System Admin';
      case 'supervisor':
        return isRtl ? 'مشرف العمليات والتفويج' : 'Operations Supervisor';
      case 'data_entry':
        return isRtl ? 'مدخل بيانات الحجاج' : 'Data Entry Specialist';
      case 'viewer':
        return isRtl ? 'مستعلم / تدقيق' : 'Auditor / Viewer';
      case 'custom':
        return isRtl ? 'صلاحيات مخصصة' : 'Custom RBAC';
      default:
        return role;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'supervisor':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'data_entry':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'viewer':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'custom':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getUserRoleIcon = (role: UserRole, className: string = 'w-4 h-4') => {
    switch (role) {
      case 'admin':
        return <ShieldCheck className={className} />;
      case 'supervisor':
        return <Shield className={className} />;
      case 'data_entry':
        return <User className={className} />;
      case 'viewer':
        return <Eye className={className} />;
      case 'custom':
        return <UserCog className={className} />;
      default:
        return <User className={className} />;
    }
  };

  const filteredUsers = users.filter(u => {
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      u.role.toLowerCase().includes(q)
    );
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm font-sans select-none text-gray-900 dark:text-gray-100"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col border border-gray-300 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* 1. Modal Header */}
        <div className="bg-[#714B67] dark:bg-[#4a2e43] text-white px-6 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  {isRtl ? 'إدارة المستخدمين والأدوار والصلاحيات (RBAC)' : 'User Management & Access Control'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-purple-100 text-[11px] font-mono font-bold">
                  {users.length} {isRtl ? 'مستخدمين مسجلين' : 'Registered Users'}
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-0.5">
                {isRtl
                  ? 'إنشاء وتخصيص حسابات المشرفين ومدخلي البيانات والتحكم في صلاحياتهم بدقة'
                  : 'Manage system administrators, supervisors, and assign granular operation permissions'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadUsers}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              title={isRtl ? 'تحديث قائمة المستخدمين' : 'Refresh Users'}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. Navigation Tabs & Quick Action */}
        <div className="px-6 py-3 bg-gray-100/90 dark:bg-[#1a233a] border-b border-gray-200 dark:border-[#263352] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-gray-200/80 dark:bg-[#131b2e] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{isRtl ? 'قائمة المستخدمين' : 'Users Directory'}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 dark:bg-gray-800 font-mono">
                {users.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('add_user')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'add_user'
                  ? 'bg-[#714B67] dark:bg-purple-800 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{isRtl ? 'إضافة مستخدم جديد +' : 'Add New User +'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'matrix'
                  ? 'bg-white dark:bg-[#232f4c] text-[#714B67] dark:text-purple-300 shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>{isRtl ? 'مصفوفة الصلاحيات' : 'Permissions Matrix'}</span>
            </button>

            {isSystemAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('audit_log')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeTab === 'audit_log'
                    ? 'bg-red-950 text-red-100 shadow-xs ring-1 ring-red-500'
                    : 'text-red-700 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800'
                }`}
                title={isRtl ? 'سجل الرقابة وتتبع العمليات الحساسة' : 'Security Audit Log'}
              >
                <ShieldAlert className="w-4 h-4 text-red-500" />
                <span>{isRtl ? 'سجل الرقابة والأمان (Audit Log)' : 'Security Audit Log'}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-600 text-white font-mono font-bold">
                  {isRtl ? 'مشرف النظام' : 'Admin'}
                </span>
              </button>
            )}
          </div>

          {activeTab === 'users' && (
            <div className="relative">
              <input
                type="text"
                placeholder={isRtl ? 'بحث باسم المستخدم أو الدور...' : 'Search by name, role...'}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`py-1.5 border border-gray-300 dark:border-[#2b395b] rounded-lg text-xs w-48 sm:w-64 focus:outline-none focus:ring-1 focus:ring-[#714B67] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 ${
                  isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'
                }`}
              />
              <Search className={`w-3.5 h-3.5 text-gray-400 absolute top-2.5 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
            </div>
          )}
        </div>

        {/* 3. Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0 bg-gray-50/40 dark:bg-[#131b2e]">
          
          {/* TAB 1: USERS DIRECTORY */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              
              {/* Info Banner */}
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-xs text-purple-900 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#714B67] shrink-0" />
                  <span>
                    {isRtl
                      ? 'يمكنك التبديل السريع لأي مستخدم لمعاينة الصلاحيات الممنوحة له وتجربتها فوراً، أو تعديل الصلاحيات أو حذف الحساب.'
                      : 'You can test any role instantly via Fast Switch, or modify/delete accounts as needed.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('add_user')}
                  className="bg-[#714B67] text-white px-3 py-1 rounded-lg font-bold text-xs hover:bg-[#583950] transition flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'إضافة مستخدم' : 'Add User'}</span>
                </button>
              </div>

              {/* Users Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map(user => {
                  const isCurrent = currentUser?.id === user.id || currentUser?.username === user.username;
                  const perms = user.permissions || DEFAULT_ROLE_PERMISSIONS[user.role] || DEFAULT_ROLE_PERMISSIONS.data_entry;
                  const grantedCount = Object.values(perms).filter(Boolean).length;

                  return (
                    <div
                      key={user.id}
                      className={`bg-white rounded-xl border p-4 shadow-xs transition hover:shadow-md flex flex-col justify-between relative ${
                        isCurrent ? 'border-[#714B67] ring-2 ring-[#714B67]/20 bg-purple-50/20' : 'border-gray-200'
                      }`}
                    >
                      {/* Top status indicator & role badge */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-xs ${
                            user.role === 'admin'
                              ? 'bg-[#714B67] text-white'
                              : user.role === 'supervisor'
                              ? 'bg-emerald-600 text-white'
                              : user.role === 'data_entry'
                              ? 'bg-blue-600 text-white'
                              : 'bg-amber-600 text-white'
                          }`}>
                            {user.username.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-sm text-gray-900 leading-tight">{user.name}</h3>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 rounded bg-[#714B67] text-white text-[9px] font-bold">
                                  {isRtl ? 'أنت' : 'You'}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 font-mono">@{user.username}</span>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleColor(user.role)}`}>
                          {getRoleBadgeLabel(user.role)}
                        </span>
                      </div>

                      {/* Details & Info */}
                      <div className="space-y-1.5 text-xs text-gray-600 mb-4 bg-gray-50/80 p-2.5 rounded-lg border border-gray-100">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">{isRtl ? 'البريد الإلكتروني:' : 'Email:'}</span>
                          <span className="font-mono text-gray-800 truncate max-w-[150px]">{user.email || '-'}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-gray-500">{isRtl ? 'رقم التواصل:' : 'Phone:'}</span>
                            <span className="font-mono text-gray-800">{user.phone}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">{isRtl ? 'الصلاحيات النشطة:' : 'Permissions:'}</span>
                          <span className="font-bold text-[#714B67]">
                            {grantedCount} / {ALL_PERMISSION_KEYS.length} {isRtl ? 'صلاحية' : 'granted'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">{isRtl ? 'حالة الحساب:' : 'Status:'}</span>
                          <span className={`font-bold inline-flex items-center gap-1 ${
                            user.status === 'active' || !user.status ? 'text-emerald-700' : 'text-red-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' || !user.status ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                            {user.status === 'active' || !user.status ? (isRtl ? 'نشط ومفعل' : 'Active') : (isRtl ? 'معطل / موقوف' : 'Suspended')}
                          </span>
                        </div>
                        {user.notes && (
                          <p className="text-[10px] text-gray-500 italic mt-1 border-t border-gray-200 pt-1">
                            "{user.notes}"
                          </p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
                        <div className="flex items-center gap-1">
                          {/* Edit Profile Data Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditProfile(user)}
                            className="p-1.5 text-gray-700 hover:text-[#714B67] hover:bg-purple-50 rounded-lg border border-gray-200 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            title={isRtl ? 'تعديل البيانات الشخصية (الاسم، الجوال، البريد، كلمة المرور)' : 'Edit Profile Data (Name, Phone, Email, Password)'}
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#714B67]" />
                            <span className="text-[11px] font-bold">{isRtl ? 'تعديل البيانات' : 'Edit Profile'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setResetModalUser(user);
                              setResetPasswordVal('');
                            }}
                            className="p-1.5 text-gray-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg border border-gray-200 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            title={isRtl ? 'تغيير كلمة المرور' : 'Reset Password'}
                          >
                            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                          </button>

                          {/* Delete Button (Opens custom confirm modal) */}
                          <button
                            type="button"
                            onClick={() => setDeleteTargetUser(user)}
                            className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg border border-gray-200 transition cursor-pointer"
                            title={isRtl ? 'حذف المستخدم' : 'Delete User'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Quick switch button */}
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => handleFastSwitch(user)}
                            className="px-2.5 py-1 bg-gray-100 hover:bg-[#714B67] hover:text-white text-gray-700 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title={isRtl ? 'تجربة النظام بهذا الحساب' : 'Switch to this user session'}
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span>{isRtl ? 'دخول سريع' : 'Switch'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredUsers.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                  <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-gray-700">{isRtl ? 'لا يوجد مستخدمين مطابقين للبحث' : 'No users found'}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ADD NEW USER FORM */}
          {activeTab === 'add_user' && (
            <div className="max-w-3xl mx-auto space-y-5">
              
              {/* Success Credential Banner if just created */}
              {justCreatedCreds && (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 shadow-md animate-in zoom-in-95 duration-200 text-emerald-950">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>{isRtl ? 'تم إنشاء حساب المستخدم بنجاح ومتاح للاستخدام الآن!' : 'User Account Created Successfully!'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setJustCreatedCreds(null)}
                      className="text-emerald-700 hover:text-emerald-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3.5 rounded-xl border border-emerald-200 my-3 text-xs">
                    <div>
                      <span className="text-gray-500 block text-[11px]">{isRtl ? 'الاسم الكامل:' : 'Full Name:'}</span>
                      <span className="font-bold text-gray-900 text-sm">{justCreatedCreds.user.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[11px]">{isRtl ? 'الدور الوظيفي:' : 'Role:'}</span>
                      <span className="font-bold text-purple-900">{getRoleBadgeLabel(justCreatedCreds.user.role)}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[11px]">{isRtl ? 'اسم المستخدم (Username):' : 'Username:'}</span>
                      <span className="font-mono font-bold text-emerald-800 text-sm">@{justCreatedCreds.user.username}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[11px]">{isRtl ? 'كلمة المرور (Password):' : 'Password:'}</span>
                      <span className="font-mono font-bold text-emerald-800 text-sm">{justCreatedCreds.passwordPlain}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleCopyCredentials}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedCreds ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ بيانات الدخول' : 'Copy Credentials')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFastSwitch(justCreatedCreds.user)}
                      className="px-3.5 py-1.5 bg-[#714B67] hover:bg-[#583950] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isRtl ? 'تسجيل الدخول بهذا المستخدم فوراً' : 'Log In As This User Immediately'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setJustCreatedCreds(null);
                      }}
                      className="px-3 py-1.5 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 rounded-lg text-xs font-semibold transition cursor-pointer"
                    >
                      {isRtl ? 'إضافة مستخدم آخر' : 'Add Another User'}
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
                <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-200">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#714B67] flex items-center justify-center font-bold">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      {isRtl ? 'إضافة مستخدم وتحديد كلمة المرور والصلاحيات' : 'Create User Credentials & Permissions'}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {isRtl ? 'حدد اسم المستخدم وكلمة السر، ثم اختر الصلاحيات التي ترغب في منحها له' : 'Set username, password, and customize operational capabilities'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-5">
                  
                  {/* 1. Account Credentials */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        {isRtl ? 'اسم المستخدم (Username) *' : 'Username *'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={newUsername}
                          onChange={e => setNewUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                          placeholder={isRtl ? 'مثال: ahmed_ops' : 'e.g. ahmed_ops'}
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67]"
                        />
                        <User className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">{isRtl ? 'يستخدم للدخول للنظام (أحرف إنجليزية بدون مسافات)' : 'Used for login'}</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        {isRtl ? 'الاسم الكامل للمستخدم *' : 'Full Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        placeholder={isRtl ? 'مثال: أحمد محمد القحطاني' : 'Full Name'}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67]"
                      />
                      <span className="text-[10px] text-gray-400 mt-0.5 block">{isRtl ? 'الاسم الظاهر في السجلات والتقارير' : 'Display name'}</span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-gray-700">
                          {isRtl ? 'كلمة المرور (Password) *' : 'Password *'}
                        </label>
                        <button
                          type="button"
                          onClick={generateStrongPassword}
                          className="text-[11px] text-[#714B67] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>{isRtl ? 'توليد كلمة سر' : 'Generate'}</span>
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-8 pr-9 py-2 border border-gray-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-[#714B67]"
                        />
                        <KeyRound className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        {isRtl ? 'الدور الوظيفي الرئيسي *' : 'System Role *'}
                      </label>
                      <select
                        value={newRole}
                        onChange={e => handleNewRoleChange(e.target.value as UserRole)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-[#714B67] bg-white"
                      >
                        <option value="data_entry">{isRtl ? '✍️ مدخل بيانات الحجاج (Data Entry)' : 'Data Entry Specialist'}</option>
                        <option value="supervisor">{isRtl ? '🛡️ مشرف التفويج والعمليات (Supervisor)' : 'Operations Supervisor'}</option>
                        <option value="viewer">{isRtl ? '👁️ مستعلم / تدقيق (Viewer - قراءة وتصدير فقط)' : 'Auditor / Viewer'}</option>
                        <option value="admin">{isRtl ? '👑 المدير العام (Admin) - كامل الصلاحيات' : 'System Admin (Full Access)'}</option>
                        <option value="custom">{isRtl ? '⚙️ مخصص (Custom RBAC - اختيار يدوي)' : 'Custom Role'}</option>
                      </select>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">{isRtl ? 'يحدد الصلاحيات المبدئية ويمكنك تخصيصها بالأسفل' : 'Sets initial preset permissions'}</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        {isRtl ? 'البريد الإلكتروني (اختياري)' : 'Email Address'}
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={newEmail}
                          onChange={e => setNewEmail(e.target.value)}
                          placeholder="user@alresalahajj.sa"
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67]"
                        />
                        <Mail className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        {isRtl ? 'رقم الجوال (اختياري)' : 'Phone Number'}
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          value={newPhone}
                          onChange={e => setNewPhone(e.target.value)}
                          placeholder="05xxxxxxxx"
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67]"
                        />
                        <Phone className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>
                  </div>

                  {/* 2. Granular Permissions Checklist */}
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                          <Sliders className="w-4 h-4 text-[#714B67]" />
                          <span>{isRtl ? 'الصلاحيات المسموح بها لهذا المستخدم' : 'Granular Permissions for this user'}</span>
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {isRtl ? 'حدد بدقة ما يحق للمستخدم القيام به داخل النظام' : 'Check the exact permissions this user will have'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            const allTrue = Object.keys(newPermissions).reduce((acc, k) => ({ ...acc, [k]: true }), {} as UserPermissions);
                            setNewPermissions(allTrue);
                            setNewRole('custom');
                          }}
                          className="text-[#714B67] font-bold hover:underline cursor-pointer"
                        >
                          {isRtl ? 'تحديد الكل' : 'Select All'}
                        </button>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => {
                            const allFalse = Object.keys(newPermissions).reduce((acc, k) => ({ ...acc, [k]: false }), {} as UserPermissions);
                            setNewPermissions(allFalse);
                            setNewRole('custom');
                          }}
                          className="text-gray-500 hover:text-gray-900 cursor-pointer"
                        >
                          {isRtl ? 'إلغاء الكل' : 'Deselect All'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                      {ALL_PERMISSION_KEYS.map(p => {
                        const isChecked = Boolean(newPermissions[p.key]);
                        return (
                          <label
                            key={p.key}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition select-none ${
                              isChecked
                                ? 'bg-purple-50/70 border-[#714B67]/40 text-purple-950 font-semibold shadow-2xs'
                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={e => {
                                setNewPermissions(prev => ({ ...prev, [p.key]: e.target.checked }));
                                setNewRole('custom');
                              }}
                              className="mt-0.5 rounded border-gray-300 text-[#714B67] focus:ring-[#714B67]"
                            />
                            <div className="flex-1">
                              <span className="block font-bold leading-tight">{isRtl ? p.labelAr : p.labelEn}</span>
                              <span className="block text-[10px] text-gray-500 mt-0.5 leading-snug">{isRtl ? p.descAr : p.descEn}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Submit Button */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setActiveTab('users')}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100 text-xs cursor-pointer"
                    >
                      {isRtl ? 'إلغاء والعودة' : 'Cancel'}
                    </button>

                    <button
                      type="submit"
                      disabled={isCreatingUser}
                      className="px-6 py-2.5 bg-[#714B67] hover:bg-[#583950] text-white rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isCreatingUser ? (isRtl ? 'جاري إنشاء المستخدم...' : 'Creating User...') : (isRtl ? 'حفظ وإنشاء المستخدم' : 'Save & Create User')}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: PERMISSIONS MATRIX */}
          {activeTab === 'matrix' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
              <div className="p-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-bold text-gray-900">{isRtl ? 'مصفوفة مقارنة أدوار النظام والصلاحيات' : 'Role Permissions Matrix'}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{isRtl ? 'جدول يوضح الصلاحيات الافتراضية الممنوحة لكل رتبة وظيفية' : 'Default permission breakdown by role'}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right" dir={isRtl ? 'rtl' : 'ltr'}>
                  <thead className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                    <tr>
                      <th className="p-3 text-right">{isRtl ? 'الصلاحية / الوظيفة' : 'Capability'}</th>
                      <th className="p-3 text-center">{isRtl ? 'المدير العام (Admin)' : 'Admin'}</th>
                      <th className="p-3 text-center">{isRtl ? 'مشرف العمليات' : 'Supervisor'}</th>
                      <th className="p-3 text-center">{isRtl ? 'مدخل بيانات' : 'Data Entry'}</th>
                      <th className="p-3 text-center">{isRtl ? 'مستعلم (Viewer)' : 'Viewer'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {ALL_PERMISSION_KEYS.map(p => (
                      <tr key={p.key} className="hover:bg-gray-50/80">
                        <td className="p-3 font-medium text-gray-900">
                          <div className="font-bold">{isRtl ? p.labelAr : p.labelEn}</div>
                          <div className="text-[10px] text-gray-500">{isRtl ? p.descAr : p.descEn}</div>
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.admin[p.key] ? (
                            <span className="inline-block w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">✓</span>
                          ) : (
                            <span className="inline-block w-5 h-5 rounded-full bg-gray-100 text-gray-400">✕</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.supervisor[p.key] ? (
                            <span className="inline-block w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">✓</span>
                          ) : (
                            <span className="inline-block w-5 h-5 rounded-full bg-gray-100 text-gray-400">✕</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.data_entry[p.key] ? (
                            <span className="inline-block w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">✓</span>
                          ) : (
                            <span className="inline-block w-5 h-5 rounded-full bg-gray-100 text-gray-400">✕</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.viewer[p.key] ? (
                            <span className="inline-block w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">✓</span>
                          ) : (
                            <span className="inline-block w-5 h-5 rounded-full bg-gray-100 text-gray-400">✕</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM AUDIT LOG (ADMINISTRATOR ONLY) */}
          {activeTab === 'audit_log' && (
            <div className="space-y-4">
              
              {!isSystemAdmin ? (
                <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-200 space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-red-100 flex items-center justify-center text-red-600 shadow-inner">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-red-950">
                    {isRtl ? 'صلاحية محظورة - سجل الرقابة مخصص لمدير النظام فقط' : 'Access Restricted - Admin Only'}
                  </h4>
                  <p className="text-xs text-red-700 max-w-md mx-auto">
                    {isRtl
                      ? 'هذا السجل مخصص لمشرف النظام العام لمراجعة وتدقيق العمليات الحساسة (الحذف الجماعي، مسح قاعدة البيانات، مزامنات أودو وتعديلات الصلاحيات).'
                      : 'Audit logs contain sensitive system activity records and are restricted exclusively to system administrators.'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Top Security Banner with Storage Object Specs */}
                  <div className="bg-slate-900 text-slate-100 p-4.5 rounded-2xl border border-slate-800 shadow-md space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400">
                          <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-white tracking-tight">
                              {isRtl ? 'سجل الرقابة وتتبع العمليات الحساسة والأمان (Audit Log)' : 'System RBAC & Activity Audit Log'}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                              SYS-ADMIN-PROTECTED
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {isRtl 
                              ? 'سجل مشفر محلياً يرصد عمليات الحذف الجماعي، مسح البيانات، مزامنة أودو ونسك، وتعديلات حسابات المستخدمين.' 
                              : 'Captures and monitors mass deletions, database wipes, Odoo syncs, and RBAC modifications.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                          Storage: <code className="text-amber-300 font-bold">tdm_secure_audit_logs_v1</code>
                        </span>
                      </div>
                    </div>

                    {/* KPI Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-slate-400 block">{isRtl ? 'إجمالي الأحداث المسجلة' : 'Total Events'}</span>
                        <span className="text-base font-mono font-black text-white">{auditLogs.length}</span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-red-300 block">{isRtl ? 'عمليات الحذف والتفريغ' : 'Deletions'}</span>
                        <span className="text-base font-mono font-black text-red-400">
                          {auditLogs.filter(l => l.category === 'DELETE').length}
                        </span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-purple-300 block">{isRtl ? 'مزامنات أودو ونسك' : 'Sync Triggers'}</span>
                        <span className="text-base font-mono font-black text-purple-300">
                          {auditLogs.filter(l => l.category === 'SYNC').length}
                        </span>
                      </div>
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-amber-300 block">{isRtl ? 'عمليات إدارة المستخدمين' : 'RBAC / Admin'}</span>
                        <span className="text-base font-mono font-black text-amber-400">
                          {auditLogs.filter(l => l.category === 'ADMIN' || l.category === 'SECURITY').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Filters Toolbar */}
                  <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      
                      {/* Search Bar */}
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={auditSearch}
                          onChange={e => setAuditSearch(e.target.value)}
                          placeholder={isRtl ? 'بحث في تفاصيل العمليات، المستخدم، أو نوع الإجراء...' : 'Search logs by title, user, action...'}
                          className="w-full pl-3 pr-8 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#714B67] focus:outline-none"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={refreshAuditLogs}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold border border-gray-300 transition cursor-pointer"
                          title={isRtl ? 'تحديث السجلات' : 'Refresh'}
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{isRtl ? 'تحديث' : 'Refresh'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={exportAuditLogsJson}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-lg text-xs font-semibold border border-purple-200 transition cursor-pointer"
                          title={isRtl ? 'تصدير السجل بتنسيق JSON' : 'Export JSON'}
                        >
                          <Download className="w-3 h-3 text-purple-700" />
                          <span>JSON</span>
                        </button>

                        <button
                          type="button"
                          onClick={exportAuditLogsTxt}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-lg text-xs font-semibold border border-blue-200 transition cursor-pointer"
                          title={isRtl ? 'تصدير تقرير نصي TXT' : 'Export TXT'}
                        >
                          <FileText className="w-3 h-3 text-blue-700" />
                          <span>{isRtl ? 'تقرير نصي' : 'Report TXT'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsConfirmClearLogs(true)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-lg text-xs font-semibold border border-red-200 transition cursor-pointer"
                          title={isRtl ? 'تفريغ وتصفير السجل' : 'Clear Logs'}
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                          <span>{isRtl ? 'تفريغ السجل' : 'Clear'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100 text-xs">
                      <span className="text-gray-500 font-semibold text-[11px] flex items-center gap-1">
                        <Filter className="w-3 h-3" />
                        {isRtl ? 'مستوى الخطورة:' : 'Severity:'}
                      </span>
                      {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'INFO'] as const).map(sev => (
                        <button
                          key={sev}
                          type="button"
                          onClick={() => setFilterSeverity(sev)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            filterSeverity === sev
                              ? sev === 'CRITICAL' ? 'bg-red-800 text-white'
                                : sev === 'HIGH' ? 'bg-amber-600 text-white'
                                : sev === 'MEDIUM' ? 'bg-blue-600 text-white'
                                : sev === 'INFO' ? 'bg-slate-700 text-white'
                                : 'bg-[#714B67] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {sev === 'ALL' ? (isRtl ? 'الكل' : 'All') : sev}
                        </button>
                      ))}

                      <div className="h-3 w-px bg-gray-300 mx-1 hidden sm:block"></div>

                      <span className="text-gray-500 font-semibold text-[11px] flex items-center gap-1">
                        <ListFilter className="w-3 h-3" />
                        {isRtl ? 'النوع:' : 'Category:'}
                      </span>
                      {(['ALL', 'DELETE', 'SYNC', 'IMPORT', 'ADMIN'] as const).map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setFilterCategory(cat)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            filterCategory === cat
                              ? 'bg-slate-900 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {cat === 'ALL' ? (isRtl ? 'الكل' : 'All')
                            : cat === 'DELETE' ? (isRtl ? 'حذف' : 'Delete')
                            : cat === 'SYNC' ? (isRtl ? 'مزامنة' : 'Sync')
                            : cat === 'IMPORT' ? (isRtl ? 'استيراد' : 'Import')
                            : (isRtl ? 'إدارة RBAC' : 'RBAC / Admin')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Safety Confirmation Dialog for Clearing Logs */}
                  {isConfirmClearLogs && (
                    <div className="p-4 rounded-xl bg-red-950 text-white border border-red-800 shadow-lg animate-in fade-in duration-150 space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="w-5 h-5 text-red-400" />
                        <h5 className="font-bold text-xs">
                          {isRtl ? 'تأكيد تفريغ وتصفير سجل الرقابة والأمان' : 'Confirm Clearing Audit Logs'}
                        </h5>
                      </div>
                      <p className="text-[11px] text-red-200">
                        {isRtl
                          ? 'هل أنت متأكد من رغبتك في تفريغ السجل بالكامل؟ سيتم مسح الأحداث الحالية وتدوين عملية تفريغ جديدة باسمك كمدير للنظام.'
                          : 'Are you sure you want to clear all audit logs? This action will replace the log with a log-wipe audit event.'}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            clearAuditLogs(currentUser?.name || 'admin');
                            refreshAuditLogs();
                            setIsConfirmClearLogs(false);
                          }}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                        >
                          {isRtl ? 'نعم، تفريغ السجل' : 'Yes, Clear'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsConfirmClearLogs(false)}
                          className="px-3 py-1 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          {isRtl ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Audit Logs Stream */}
                  <div className="space-y-2">
                    {auditLogs
                      .filter(log => {
                        if (filterSeverity !== 'ALL' && log.severity !== filterSeverity) return false;
                        if (filterCategory !== 'ALL' && log.category !== filterCategory) return false;
                        if (auditSearch.trim()) {
                          const query = auditSearch.toLowerCase();
                          const matchTitle = log.titleAr?.toLowerCase().includes(query) || log.titleEn?.toLowerCase().includes(query);
                          const matchUser = log.performedBy?.toLowerCase().includes(query);
                          const matchAction = log.action?.toLowerCase().includes(query);
                          const matchDetails = JSON.stringify(log.details || {}).toLowerCase().includes(query);
                          return matchTitle || matchUser || matchAction || matchDetails;
                        }
                        return true;
                      })
                      .map((log) => {
                        const isExpanded = expandedLogId === log.id;
                        return (
                          <div
                            key={log.id}
                            className={`rounded-xl border transition p-3 text-xs ${
                              log.severity === 'CRITICAL'
                                ? 'bg-red-50/60 border-red-200 hover:border-red-300'
                                : log.severity === 'HIGH'
                                ? 'bg-amber-50/60 border-amber-200 hover:border-amber-300'
                                : log.severity === 'MEDIUM'
                                ? 'bg-blue-50/50 border-blue-200 hover:border-blue-300'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              
                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Severity Badge */}
                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider ${
                                  log.severity === 'CRITICAL' ? 'bg-red-800 text-white'
                                  : log.severity === 'HIGH' ? 'bg-amber-600 text-white'
                                  : log.severity === 'MEDIUM' ? 'bg-blue-700 text-white'
                                  : 'bg-slate-700 text-white'
                                }`}>
                                  {log.severity}
                                </span>

                                {/* Action Tag */}
                                <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800 font-mono font-semibold text-[10px] border border-gray-300">
                                  {log.action}
                                </span>

                                {/* Status */}
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  log.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : log.status === 'FAILED' ? 'bg-red-100 text-red-800 border border-red-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}>
                                  {log.status}
                                </span>

                                {/* Title */}
                                <span className="font-bold text-gray-900">
                                  {isRtl ? log.titleAr : log.titleEn}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-500 text-[11px]">
                                {/* Timestamp */}
                                <span className="font-mono text-gray-600">
                                  {new Date(log.timestamp).toLocaleString(isRtl ? 'ar-SA' : 'en-US', {
                                    year: 'numeric',
                                    month: '2-digit',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                  })}
                                </span>

                                <span className="text-gray-300">•</span>

                                {/* Performed By */}
                                <span className="font-semibold text-gray-700">
                                  {log.performedBy} ({log.userRole || 'admin'})
                                </span>

                                <button
                                  type="button"
                                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                  className="p-1 text-gray-400 hover:text-gray-700 rounded transition cursor-pointer"
                                  title={isRtl ? 'عرض التفاصيل' : 'Details'}
                                >
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>

                            {/* Expandable Technical Details */}
                            {isExpanded && (
                              <div className="mt-2.5 pt-2.5 border-t border-gray-200/80 space-y-1.5 animate-in fade-in duration-100">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-200">
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'معرف العملية:' : 'Log ID:'}</span>{' '}
                                    <code className="font-mono text-purple-700">{log.id}</code>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'المصدر / النطاق:' : 'Origin:'}</span>{' '}
                                    <code className="font-mono text-gray-800">{log.ipOrOrigin || 'Client Session'}</code>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-gray-500">{isRtl ? 'التصنيف:' : 'Category:'}</span>{' '}
                                    <span className="font-semibold text-slate-800">{log.category}</span>
                                  </div>
                                </div>

                                {log.details && Object.keys(log.details).length > 0 && (
                                  <div>
                                    <span className="text-[10px] font-bold text-gray-500 block mb-1">
                                      {isRtl ? 'البيانات والمعاملات المسجلة (Payload):' : 'Logged Payload Details:'}
                                    </span>
                                    <pre className="p-2 bg-slate-900 text-emerald-300 rounded-lg font-mono text-[11px] overflow-x-auto max-h-40">
                                      {JSON.stringify(log.details, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                    {auditLogs.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-xl border border-gray-200 text-gray-500 space-y-2">
                        <CheckCircle2 className="w-8 h-8 mx-auto text-gray-300" />
                        <p className="text-xs font-semibold">
                          {isRtl ? 'لا توجد أي عمليات حساسة مسجلة في التخزين المحلي حتى الآن.' : 'No audit log entries recorded yet.'}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {isRtl ? 'عند تنفيذ أي عملية حذف جماعي أو مزامنة مع أودو أو تعديل مستخدمين ستظهر السجلات هنا تلقائياً.' : 'Mass deletions, Odoo syncs, and RBAC actions will appear here automatically.'}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

            </div>
          )}

        </div>

        {/* 4. Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs shrink-0">
          <span className="text-gray-500 font-mono text-[11px]">
            © 2026 Mostafa Hamed @TDM-Tech • Domestic Hajj RBAC Security v3.5
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-bold transition cursor-pointer"
          >
            {isRtl ? 'إغلاق النافذة' : 'Close'}
          </button>
        </div>

      </div>

      {/* SUB-MODAL 1: EDIT USER PROFILE DATA (Name, Phone, Email, Status, Password, Role) */}
      {editingProfileUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col border border-gray-300 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#714B67] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center text-amber-300">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight">
                    {isRtl ? `تعديل بيانات المستخدم: ${editingProfileUser.name}` : `Edit User Profile: ${editingProfileUser.name}`}
                  </h3>
                  <p className="text-[11px] text-purple-200 font-mono">
                    @{editingProfileUser.username}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingProfileUser(null)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSaveProfile} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'الاسم الكامل' : 'Full Name'} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={editProfileName}
                      onChange={e => setEditProfileName(e.target.value)}
                      placeholder={isRtl ? 'أدخل الاسم الكامل للمستخدم...' : 'Enter full name...'}
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67] bg-white"
                    />
                    <User className="w-4 h-4 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                  </div>
                </div>

                {/* Username (Fixed) */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'اسم المستخدم (ثابت)' : 'Username (Fixed)'}
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editingProfileUser.username}
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-lg text-xs text-gray-500 font-mono cursor-not-allowed"
                  />
                </div>

                {/* Role */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'الدور والرتبة الوظيفية' : 'Role'}
                  </label>
                  <select
                    value={editProfileRole}
                    onChange={e => setEditProfileRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-[#714B67] bg-white"
                  >
                    <option value="admin">{isRtl ? '👑 المدير العام (Admin)' : 'Admin'}</option>
                    <option value="supervisor">{isRtl ? '🛡️ مشرف العمليات (Supervisor)' : 'Supervisor'}</option>
                    <option value="data_entry">{isRtl ? '✍️ مدخل بيانات (Data Entry)' : 'Data Entry'}</option>
                    <option value="viewer">{isRtl ? '👁️ مستعلم / تدقيق (Viewer)' : 'Viewer'}</option>
                    <option value="custom">{isRtl ? '⚙️ مخصص (Custom RBAC)' : 'Custom'}</option>
                  </select>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'رقم الجوال / التواصل' : 'Phone Number'}
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={editProfilePhone}
                      onChange={e => setEditProfilePhone(e.target.value)}
                      placeholder="05XXXXXXXX"
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-xs font-mono font-semibold focus:ring-2 focus:ring-[#714B67]"
                    />
                    <Phone className="w-4 h-4 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={editProfileEmail}
                      onChange={e => setEditProfileEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#714B67]"
                    />
                    <Mail className="w-4 h-4 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                  </div>
                </div>

                {/* Account Status */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'حالة الحساب' : 'Account Status'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                      editProfileStatus === 'active'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}>
                      <input
                        type="radio"
                        name="editProfileStatus"
                        value="active"
                        checked={editProfileStatus === 'active'}
                        onChange={() => setEditProfileStatus('active')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isRtl ? '🟢 نشط ومفعل' : 'Active'}</span>
                    </label>
                    <label className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                      editProfileStatus === 'suspended'
                        ? 'bg-red-50 border-red-400 text-red-900 font-bold'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}>
                      <input
                        type="radio"
                        name="editProfileStatus"
                        value="suspended"
                        checked={editProfileStatus === 'suspended'}
                        onChange={() => setEditProfileStatus('suspended')}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span>{isRtl ? '🔴 موقوف / معلق' : 'Suspended'}</span>
                    </label>
                  </div>
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">
                    {isRtl ? 'ملاحظات وتفاصيل إضافية' : 'Notes / Remarks'}
                  </label>
                  <input
                    type="text"
                    value={editProfileNotes}
                    onChange={e => setEditProfileNotes(e.target.value)}
                    placeholder={isRtl ? 'مثال: مشرف قطاع العزيزية - وردية الصباح' : 'e.g. Morning shift supervisor'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Password update (Optional) */}
              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                    <KeyRound className="w-4 h-4 text-amber-600" />
                    <span>{isRtl ? 'تغيير كلمة المرور (اختياري)' : 'Change Password (Optional)'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const prefixes = ['Hajj', 'Safwa', 'Nusuk', 'Noor', 'Barakah'];
                      const p = prefixes[Math.floor(Math.random() * prefixes.length)];
                      const n = Math.floor(1000 + Math.random() * 9000);
                      setEditProfileNewPassword(`${p}@${n}`);
                      setShowEditProfilePassword(true);
                    }}
                    className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
                  >
                    {isRtl ? '⚡ توليد كلمة مرور قوية' : 'Generate Strong Password'}
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showEditProfilePassword ? 'text' : 'password'}
                    value={editProfileNewPassword}
                    onChange={e => setEditProfileNewPassword(e.target.value)}
                    placeholder={isRtl ? 'اتركه فارغاً للاحتفاظ بكلمة المرور الحالية أو اكتب كلمة جديدة...' : 'Leave empty to keep current password...'}
                    className="w-full pl-3 pr-9 py-1.5 border border-amber-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditProfilePassword(!showEditProfilePassword)}
                    className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showEditProfilePassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditingProfileUser(null)}
                  disabled={isSavingProfile}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100 cursor-pointer text-xs disabled:opacity-50"
                >
                  {isRtl ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-5 py-2 bg-[#714B67] hover:bg-[#5b3c53] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm transition"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSavingProfile ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : (isRtl ? 'حفظ التعديلات' : 'Save Changes')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-MODAL 2: CUSTOM DELETE CONFIRMATION DIALOG (Works in all browsers & iFrames) */}
      {deleteTargetUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-red-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-200">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">
                  {isRtl ? 'تأكيد حذف حساب المستخدم' : 'Confirm User Deletion'}
                </h3>
                <p className="text-xs text-red-600 font-semibold">
                  {isRtl ? 'إجراء نهائي لا يمكن التراجع عنه' : 'This action is irreversible'}
                </p>
              </div>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <p className="text-gray-700 leading-relaxed">
                {isRtl
                  ? `هل أنت متأكد من رغبتك في حذف حساب المستخدم التالي نهائياً وإلغاء إمكانية وصوله للنظام؟`
                  : `Are you sure you want to permanently delete this user account?`}
              </p>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">{isRtl ? 'الاسم:' : 'Name:'}</span>
                  <span className="font-bold text-gray-900">{deleteTargetUser.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{isRtl ? 'اسم المستخدم:' : 'Username:'}</span>
                  <span className="font-mono font-bold text-purple-900">@{deleteTargetUser.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{isRtl ? 'الدور الوظيفي:' : 'Role:'}</span>
                  <span className="font-semibold text-gray-800">{getRoleBadgeLabel(deleteTargetUser.role)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setDeleteTargetUser(null)}
                disabled={isDeletingUser}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100 cursor-pointer disabled:opacity-50 text-xs"
              >
                {isRtl ? 'إلغاء' : 'Cancel'}
              </button>

              <button
                type="button"
                onClick={executeDeleteUser}
                disabled={isDeletingUser}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeletingUser ? (isRtl ? 'جاري الحذف...' : 'Deleting...') : (isRtl ? 'نعم، حذف المستخدم نهائياً' : 'Yes, Delete Permanently')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL 3: PASSWORD RESET */}
      {resetModalUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-300 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <div className="flex items-center gap-2 text-amber-700">
                <KeyRound className="w-5 h-5" />
                <h3 className="font-bold text-sm text-gray-900">
                  {isRtl ? `إعادة تعيين كلمة المرور (${resetModalUser.name})` : `Reset Password for ${resetModalUser.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetModalUser(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-gray-600">
                {isRtl
                  ? `أدخل كلمة المرور الجديدة للمستخدم (@${resetModalUser.username}). سيتمكن المستخدم من تسجيل الدخول بها فوراً.`
                  : `Enter a new password for @${resetModalUser.username}.`}
              </p>

              <div>
                <label className="block font-bold text-gray-700 mb-1.5">{isRtl ? 'كلمة المرور الجديدة' : 'New Password'}</label>
                <input
                  type="text"
                  value={resetPasswordVal}
                  onChange={e => setResetPasswordVal(e.target.value)}
                  placeholder={isRtl ? 'أدخل كلمة مرور قوية...' : 'Enter new password...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-[#714B67]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100"
                >
                  {isRtl ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleExecuteResetPassword}
                  disabled={isResetting || !resetPasswordVal.trim()}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{isResetting ? (isRtl ? 'جاري التحديث...' : 'Updating...') : (isRtl ? 'تعيين كلمة المرور' : 'Set Password')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
