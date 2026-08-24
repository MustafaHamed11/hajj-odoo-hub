import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Shield, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  UserCheck, 
  Sparkles, 
  Lock,
  Crown,
  ShieldCheck,
  Eye as EyeIcon,
  UserCog
} from 'lucide-react';
import { AuthUser, UserRole } from '../types';
import { Language } from '../utils/i18n';
import { logAuditEvent } from '../utils/security';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onProfileUpdated: (updatedUser: AuthUser) => void;
  lang: Language;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
  lang,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync state when modal opens or currentUser changes
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangingPassword(false);
      setFormError(null);
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return isRtl ? 'المدير العام (System Admin)' : 'System Admin';
      case 'supervisor':
        return isRtl ? 'مشرف العمليات والتفويج (Supervisor)' : 'Operations Supervisor';
      case 'data_entry':
        return isRtl ? 'مدخل بيانات الحجاج (Data Entry)' : 'Data Entry Specialist';
      case 'viewer':
        return isRtl ? 'مستعلم / تدقيق (Auditor & Viewer)' : 'Auditor & Viewer';
      case 'custom':
        return isRtl ? 'مخصص (Custom RBAC)' : 'Custom RBAC Role';
      default:
        return role;
    }
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'supervisor':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      case 'data_entry':
        return 'bg-purple-100 text-[#714B67] border-purple-300';
      case 'viewer':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'custom':
        return 'bg-teal-100 text-teal-900 border-teal-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <Crown className="w-4 h-4 text-amber-700" />;
      case 'supervisor':
        return <ShieldCheck className="w-4 h-4 text-indigo-700" />;
      case 'data_entry':
        return <User className="w-4 h-4 text-[#714B67]" />;
      case 'viewer':
        return <EyeIcon className="w-4 h-4 text-sky-700" />;
      case 'custom':
        return <UserCog className="w-4 h-4 text-teal-700" />;
      default:
        return <User className="w-4 h-4 text-gray-700" />;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      const err = isRtl ? 'يرجى كتابة الاسم الكامل' : 'Full name is required';
      setFormError(err);
      if (onShowToast) onShowToast(err, 'error');
      return;
    }

    // Password validation if change requested
    if (isChangingPassword) {
      if (!currentPassword) {
        const err = isRtl ? 'يرجى إدخال كلمة المرور الحالية لتأكيد التغيير' : 'Current password is required to set new password';
        setFormError(err);
        if (onShowToast) onShowToast(err, 'error');
        return;
      }
      if (!newPassword || newPassword.length < 4) {
        const err = isRtl ? 'يجب أن تتكون كلمة المرور الجديدة من 4 أحرف/أرقام على الأقل' : 'New password must be at least 4 characters';
        setFormError(err);
        if (onShowToast) onShowToast(err, 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        const err = isRtl ? 'كلمتا المرور غير متطابقتين' : 'New passwords do not match';
        setFormError(err);
        if (onShowToast) onShowToast(err, 'error');
        return;
      }
    }

    try {
      setIsLoading(true);

      // 1. If password change requested, change password first
      if (isChangingPassword && newPassword) {
        const pwdRes = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: currentUser.username,
            currentPassword,
            newPassword,
          }),
        });

        const pwdData = await pwdRes.json();
        if (!pwdRes.ok || !pwdData.success) {
          throw new Error(pwdData.error || (isRtl ? 'فشل تحديث كلمة المرور، يرجى التأكد من كلمة المرور الحالية' : 'Failed to change password'));
        }
      }

      // 2. Update user profile details (name, phone, email)
      const res = await fetch(`/api/auth/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || (isRtl ? 'فشل تحديث بيانات الحساب' : 'Failed to update profile'));
      }

      const updatedUser: AuthUser = {
        ...currentUser,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
      };

      // Notify parent & audit log
      onProfileUpdated(updatedUser);

      logAuditEvent({
        action: 'USER_ROLE_SWITCH',
        category: 'ADMIN',
        severity: 'INFO',
        titleAr: `تحديث البيانات الشخصية للحساب (${trimmedName})`,
        titleEn: `Updated personal profile for: ${currentUser.username}`,
        performedBy: trimmedName,
        userRole: currentUser.role,
        details: { userId: currentUser.id, username: currentUser.username, email: trimmedEmail, phone: trimmedPhone },
        status: 'SUCCESS',
      });

      if (onShowToast) {
        onShowToast(
          isRtl ? 'تم تحديث بياناتك الشخصية بنجاح!' : 'Your profile has been updated successfully!',
          'success'
        );
      }

      onClose();
    } catch (err: any) {
      console.error('Error updating user profile:', err);
      const errMsg = err.message || (isRtl ? 'حدث خطأ أثناء حفظ البيانات' : 'An error occurred while updating profile');
      setFormError(errMsg);
      if (onShowToast) {
        onShowToast(errMsg, 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans animate-in fade-in duration-150"
      dir={isRtl ? 'rtl' : 'ltr'}
      id="user-profile-modal"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-300 animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#714B67] text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white shadow-xs">
              <UserCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight flex items-center gap-2">
                <span>{isRtl ? 'الملف الشخصي وتعديل البيانات' : 'My Profile & Account Details'}</span>
              </h3>
              <p className="text-[11px] text-purple-200 mt-0.5 font-medium">
                {isRtl ? 'تحديث الاسم ورقم الجوال والبريد الإلكتروني وكلمة المرور' : 'Update your name, phone number, email, and password'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title={isRtl ? 'إغلاق النافذة' : 'Close'}
            id="close-profile-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Error Alert */}
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 font-semibold text-xs flex items-center gap-2 animate-in fade-in">
              <X className="w-4 h-4 text-red-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Account Snapshot Bar */}
          <div className="p-3.5 bg-purple-50/70 border border-purple-200/80 rounded-xl flex items-center justify-between flex-wrap gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center shadow-2xs">
                {getRoleIcon(currentUser.role)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">{currentUser.name}</span>
                  <span className="text-[11px] font-mono text-purple-800 bg-purple-100 px-1.5 py-0.5 rounded font-semibold">
                    @{currentUser.username}
                  </span>
                </div>
                <span className="text-[10.5px] text-gray-500 block mt-0.5">
                  {isRtl ? 'حساب نشط ومصرح في نظام حجاج الداخل' : 'Active authenticated system account'}
                </span>
              </div>
            </div>

            <div className={`px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1.5 shadow-2xs ${getRoleBadgeStyle(currentUser.role)}`}>
              {getRoleIcon(currentUser.role)}
              <span>{getRoleLabel(currentUser.role)}</span>
            </div>
          </div>

          {/* Primary Editable Fields */}
          <div className="space-y-3.5">
            {/* Full Name */}
            <div>
              <label className="block font-bold text-gray-800 mb-1.5" htmlFor="profile-name-input">
                {isRtl ? 'الاسم الكامل الظاهر في النظام' : 'Full Display Name'} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="profile-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={isRtl ? 'مثال: مصطفى حامد' : 'e.g. Mostafa Hamed'}
                  className="w-full pl-3 pr-9 py-2 border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#714B67] focus:border-[#714B67] bg-white transition shadow-2xs"
                />
                <User className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Phone Number */}
              <div>
                <label className="block font-bold text-gray-800 mb-1.5" htmlFor="profile-phone-input">
                  {isRtl ? 'رقم الجوال / الواتساب' : 'Phone / Mobile Number'}
                </label>
                <div className="relative">
                  <input
                    id="profile-phone-input"
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full pl-3 pr-9 py-2 border border-gray-300 rounded-lg text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-[#714B67] focus:border-[#714B67] bg-white transition shadow-2xs text-start"
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block font-bold text-gray-800 mb-1.5" htmlFor="profile-email-input">
                  {isRtl ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <div className="relative">
                  <input
                    id="profile-email-input"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="user@alresala.sa"
                    className="w-full pl-3 pr-9 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-[#714B67] focus:border-[#714B67] bg-white transition shadow-2xs"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Fixed Username Note */}
            <div>
              <label className="block font-bold text-gray-500 mb-1">
                {isRtl ? 'اسم المستخدم (معرف الدخول الثابت)' : 'System Username (Fixed ID)'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  disabled
                  value={currentUser.username}
                  className="w-full pl-3 pr-9 py-2 border border-gray-200 bg-gray-100 rounded-lg text-xs text-gray-500 font-mono font-semibold cursor-not-allowed"
                />
                <Lock className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
              </div>
              <span className="text-[10px] text-gray-400 mt-1 block">
                {isRtl ? 'اسم المستخدم مرتبط بسجلات التدقيق والعمليات ولا يمكن تعديله.' : 'Username is immutable and tied to audit trails.'}
              </span>
            </div>
          </div>

          {/* Optional Password Change Accordion */}
          <div className="pt-2 border-t border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="flex items-center gap-1.5 text-amber-800 hover:text-amber-900 font-bold text-xs cursor-pointer py-1"
                id="toggle-change-password-btn"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span>{isRtl ? 'تغيير كلمة المرور الخاصة بي' : 'Change My Password'}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200 font-semibold">
                  {isChangingPassword ? (isRtl ? 'مفتوح' : 'Active') : (isRtl ? 'اختياري' : 'Optional')}
                </span>
              </button>

              {isChangingPassword && (
                <button
                  type="button"
                  onClick={() => {
                    const prefixes = ['Hajj', 'Safwa', 'Nusuk', 'Noor', 'Barakah', 'Makkah'];
                    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
                    const n = Math.floor(1000 + Math.random() * 9000);
                    const generated = `${p}@${n}`;
                    setNewPassword(generated);
                    setConfirmPassword(generated);
                    setShowNewPassword(true);
                  }}
                  className="text-[10.5px] font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>{isRtl ? 'توليد كلمة سر قوية' : 'Generate Strong Password'}</span>
                </button>
              )}
            </div>

            {isChangingPassword && (
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/90 rounded-xl space-y-3 animate-in fade-in duration-150">
                {/* Current Password */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1" htmlFor="current-password-input">
                    {isRtl ? 'كلمة المرور الحالية للتأكيد' : 'Current Password'} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="current-password-input"
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      placeholder={isRtl ? 'أدخل كلمة المرور الحالية...' : 'Enter your current password...'}
                      className="w-full pl-3 pr-9 py-1.5 border border-amber-300 rounded-lg text-xs font-mono font-bold bg-white focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* New Password & Confirmation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1" htmlFor="new-password-input">
                      {isRtl ? 'كلمة المرور الجديدة' : 'New Password'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="new-password-input"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-3 pr-9 py-1.5 border border-amber-300 rounded-lg text-xs font-mono font-bold bg-white focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1" htmlFor="confirm-password-input">
                      {isRtl ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="confirm-password-input"
                      type={showNewPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 border border-amber-300 rounded-lg text-xs font-mono font-bold bg-white focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100 cursor-pointer text-xs transition disabled:opacity-50"
              id="cancel-profile-btn"
            >
              {isRtl ? 'إلغاء' : 'Cancel'}
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 bg-[#714B67] hover:bg-[#593951] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
              id="save-profile-btn"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isRtl ? 'جاري الحفظ...' : 'Saving...'}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isRtl ? 'حفظ وتحديث بياناتي' : 'Save Profile Changes'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
