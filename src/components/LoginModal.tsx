import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  KeyRound, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Languages,
  CheckCircle2,
  UserPlus,
  Mail,
  Phone,
} from 'lucide-react';
import { AuthUser, UserRole } from '../types';
import { Language, translations } from '../utils/i18n';
import { Sun, Moon } from 'lucide-react';

interface LoginModalProps {
  onLoginSuccess: (user: AuthUser, token: string) => void;
  lang: Language;
  onToggleLang: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  onLoginSuccess,
  lang,
  onToggleLang,
  isDarkMode = false,
  onToggleTheme,
}) => {
  const isRtl = lang === 'ar';
  const t = translations[lang];

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register Form State
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('data_entry');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const handleLogin = async (e?: React.FormEvent, customUser?: string, customPass?: string) => {
    if (e) e.preventDefault();
    const uName = (customUser !== undefined ? customUser : username).trim();
    const pWord = (customPass !== undefined ? customPass : password).trim();

    if (!uName || !pWord) {
      setError(lang === 'ar' ? 'يرجى إدخال اسم المستخدم وكلمة المرور' : 'Please enter username and password');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccessMsg(null);

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: uName, 
          password: pWord,
          sessionDuration: '24h',
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.user) {
        setFailedAttempts(0);
        onLoginSuccess(data.user, data.token);
      } else {
        setFailedAttempts(prev => prev + 1);
        setError(data.error || (lang === 'ar' ? 'اسم المستخدم أو كلمة المرور غير صحيحة' : 'Invalid username or password'));
      }
    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'تعذر الاتصال بخادم المصادقة' : 'Failed to connect to authentication server'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regUsername.trim() || !regPassword.trim()) {
      setError(lang === 'ar' ? 'يرجى استكمال الحقول المطلوبة (الاسم الكامل، اسم المستخدم، كلمة المرور)' : 'Please fill all required fields');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccessMsg(null);

      const createRes = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          username: regUsername.trim().toLowerCase().replace(/\s+/g, '_'),
          password: regPassword.trim(),
          role: regRole,
          email: regEmail.trim() || `${regUsername.trim()}@alresalahajj.sa`,
          phone: regPhone.trim(),
          notes: 'حساب مسجل عبر بوابة التسجيل الذاتي',
        }),
      });

      const createData = await createRes.json();

      if (!createRes.ok || !createData.success) {
        setError(createData.error || (lang === 'ar' ? 'فشل إنشاء الحساب، يرجى المحاولة مرة أخرى' : 'Failed to register account'));
        return;
      }

      setSuccessMsg(lang === 'ar' ? 'تم إنشاء الحساب بنجاح! جارٍ تسجيل الدخول...' : 'Account created! Signing in...');
      await handleLogin(undefined, regUsername.trim().toLowerCase().replace(/\s+/g, '_'), regPassword.trim());

    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'تعذر الاتصال بالخادم' : 'Server connection failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-gradient-to-br from-slate-950 via-[#372332] to-slate-900 backdrop-blur-lg font-sans overflow-y-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white dark:bg-[#131b2e] text-gray-900 dark:text-gray-100 rounded-3xl shadow-2xl max-w-lg w-full border border-purple-200/40 dark:border-[#263352] overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto">
        
        {/* Top Header */}
        <div className="bg-[#714B67] dark:bg-purple-950 text-white p-6 text-center relative shadow-sm">
          
          {/* Top Controls: Theme & Language Switchers */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex items-center gap-1 text-xs font-semibold bg-black/25 hover:bg-black/40 text-amber-200 px-2.5 py-1.5 rounded-full transition cursor-pointer"
                title={isDarkMode ? (lang === 'ar' ? 'الوضع الفاتح' : 'Light Mode') : (lang === 'ar' ? 'الوضع الداكن' : 'Dark Mode')}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-purple-200" />}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center gap-1.5 text-xs font-semibold bg-black/25 hover:bg-black/40 text-amber-200 px-3 py-1.5 rounded-full transition cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{t.switchLang}</span>
            </button>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/25 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Lock className="w-7 h-7 text-amber-300" />
          </div>

          <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {lang === 'ar' ? 'بوابة الدخول لنظام إدارة حجاج الداخل' : 'Domestic Hajj Operations Hub'}
          </h1>
          <p className="text-xs text-purple-200 mt-1">
            {lang === 'ar' ? 'منظومة حجاج الداخل المعتمدة • منصة نسك والمسار الإلكتروني' : 'Domestic Pilgrims Operations & Nusuk Portal'}
          </p>

          {/* Mode Switch Tabs (Login / Register) */}
          <div className="flex items-center justify-center gap-2 mt-4 bg-black/25 p-1 rounded-xl max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setError(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                authMode === 'login' 
                  ? 'bg-white dark:bg-[#1a233a] text-[#714B67] dark:text-purple-300 shadow-sm' 
                  : 'text-purple-100 hover:text-white'
              }`}
            >
              {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setError(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                authMode === 'register' 
                  ? 'bg-white dark:bg-[#1a233a] text-[#714B67] dark:text-purple-300 shadow-sm' 
                  : 'text-purple-100 hover:text-white'
              }`}
            >
              {lang === 'ar' ? 'إنشاء حساب جديد' : 'New Account'}
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 bg-white dark:bg-[#131b2e]">
          
          {/* Alerts */}
          {error && (
            <div className="p-3 mb-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl flex items-start gap-2 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{error}</span>
                {failedAttempts >= 2 && (
                  <p className="text-[10px] text-red-800 dark:text-red-300 font-semibold mt-1">
                    {lang === 'ar' 
                      ? `عدد المحاولات غير الناجحة: (${failedAttempts})`
                      : `Failed attempts: (${failedAttempts})`}
                  </p>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-3 mb-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 rounded-xl flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold">{successMsg}</span>
            </div>
          )}

          {/* 1. SIGN IN FORM */}
          {authMode === 'login' && (
            <form onSubmit={e => handleLogin(e)} className="space-y-4 text-xs">
              
              {/* Username Field */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  {lang === 'ar' ? 'اسم المستخدم (Username)' : 'Username'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={lang === 'ar' ? 'أدخل اسم المستخدم (مثال: admin)' : 'Enter username (e.g. admin)'}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-300 dark:border-[#2b395b] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#714B67] bg-gray-50/50 dark:bg-[#1a233a] focus:bg-white dark:focus:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                  <User className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  {lang === 'ar' ? 'كلمة المرور (Password)' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-9 py-2.5 border border-gray-300 dark:border-[#2b395b] rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#714B67] bg-gray-50/50 dark:bg-[#1a233a] focus:bg-white dark:focus:bg-[#1a233a] text-gray-900 dark:text-gray-100"
                  />
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none cursor-pointer"
                    title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#714B67] dark:text-purple-400" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Option */}
              <div className="flex items-center justify-between pt-1 text-[11px] text-gray-600 dark:text-gray-400">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 text-[#714B67] focus:ring-[#714B67]"
                  />
                  <span>{lang === 'ar' ? 'حفظ الجلسة على هذا المتصفح' : 'Remember session'}</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#714B67] hover:bg-[#593b52] dark:bg-purple-800 dark:hover:bg-purple-900 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 text-xs disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <span>{lang === 'ar' ? 'جارٍ التحقق من البيانات...' : 'Verifying Credentials...'}</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    <span>{lang === 'ar' ? 'تسجيل الدخول للنظام' : 'Sign In'}</span>
                  </>
                )}
              </button>

            </form>
          )}

          {/* 2. REGISTRATION FORM */}
          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
              
              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {lang === 'ar' ? 'الاسم الكامل للمستخدم *' : 'Full Name *'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: مصطفى حامد' : 'e.g. Mostafa Hamed'}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded-xl font-semibold focus:ring-2 focus:ring-[#714B67]"
                  />
                  <User className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'اسم المستخدم (Username) *' : 'Username *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                    placeholder="e.g. user_ops"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded-xl font-mono font-bold focus:ring-2 focus:ring-[#714B67]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'الدور الوظيفي المطلوب *' : 'Assigned Role *'}
                  </label>
                  <select
                    value={regRole}
                    onChange={e => setRegRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-[#2b395b] rounded-xl font-bold bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-[#714B67]"
                  >
                    <option value="data_entry">{lang === 'ar' ? '✍️ مدخل بيانات الحجاج' : 'Data Entry'}</option>
                    <option value="supervisor">{lang === 'ar' ? '🛡️ مشرف العمليات والتفويج' : 'Supervisor'}</option>
                    <option value="viewer">{lang === 'ar' ? '👁️ مستعرض / تدقيق' : 'Viewer'}</option>
                    <option value="admin">{lang === 'ar' ? '👑 مدير النظام (Admin)' : 'System Admin'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {lang === 'ar' ? 'كلمة المرور *' : 'Password *'}
                </label>
                <div className="relative">
                  <input
                    type={regShowPassword ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-9 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded-xl font-mono font-bold focus:ring-2 focus:ring-[#714B67]"
                  />
                  <KeyRound className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setRegShowPassword(!regShowPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {regShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="user@alresalahajj.sa"
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded-xl text-xs"
                    />
                    <Mail className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'ar' ? 'رقم الجوال' : 'Phone'}
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={e => setRegPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-[#2b395b] bg-white dark:bg-[#1a233a] text-gray-900 dark:text-gray-100 rounded-xl text-xs font-mono"
                    />
                    <Phone className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-400" />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 text-xs cursor-pointer mt-2"
              >
                {isLoading ? (
                  <span>{lang === 'ar' ? 'جارٍ تسجيل الحساب...' : 'Creating Account...'}</span>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'تسجيل الحساب والدخول المباشر' : 'Register & Sign In'}</span>
                  </>
                )}
              </button>

            </form>
          )}

        </div>

        {/* Footer info & Copyright */}
        <div className="p-3.5 bg-gray-50 dark:bg-[#1a233a] border-t border-gray-200 dark:border-[#263352] text-center text-xs text-gray-500 dark:text-gray-400">
          <div className="text-[11px] text-purple-900/80 dark:text-purple-300/80 font-mono font-semibold">
            © 2026 Mostafa Hamed @TDM-Tech
          </div>
        </div>

      </div>
    </div>
  );
};

