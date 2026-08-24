import React, { useState } from 'react';
import { 
  X, 
  Cloud, 
  Server, 
  ShieldCheck, 
  Terminal, 
  Copy, 
  Check, 
  ExternalLink, 
  Cpu, 
  Layers, 
  Globe, 
  KeyRound, 
  Lock,
  Zap,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Settings,
  ShieldAlert,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Workflow,
  Rocket,
  CheckCircle2,
  CreditCard
} from 'lucide-react';
import { Language, translations } from '../utils/i18n';

interface CloudDeployModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const CloudDeployModal: React.FC<CloudDeployModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<'free_cloud_render' | 'github_workflow' | 'vps_pm2' | 'cloudflare'>('free_cloud_render');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const isRtl = lang === 'ar';

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 3000);
  };

  const gitPushCommands = `# 1. افتح مجلد المشروع في الـ Terminal أو Command Prompt
cd hajj-odoo-hub

# 2. تجهيز ورفع الكود إلى مستودع GitHub الخاص بك
git init
git add .
git commit -m "Initial commit: Domestic Hajj Management Hub"
git branch -M main
git remote add origin https://github.com/MustafaHamed11/hajj-odoo-hub.git
git push -u origin main`;

  const renderConfig = `Build Command:  npm install && npm run build
Start Command:  npm start
Node Version:   20.x
Environment:    NODE_ENV=production`;

  const pm2Snippet = `# 1. تثبيت Node.js و PM2 على سيرفر VPS (Ubuntu / Debian)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git
sudo npm install -g pm2

# 2. استنساخ المشروع
git clone https://github.com/MustafaHamed11/hajj-odoo-hub.git /var/www/hajj-hub
cd /var/www/hajj-hub

# 3. التثبيت والبناء والتشغيل 24 ساعة
npm install
npm run build
pm2 start dist/server.cjs --name "hajj-hub" --env production
pm2 startup
pm2 save`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col border border-gray-300 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#714B67] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/10 border border-white/20">
              <Rocket className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>{lang === 'ar' ? 'دليل الاستضافة السحابية المجانية 24/7 (بدون بطاقة بنكية / No Credit Card)' : 'Free 24/7 Cloud Hosting (No Credit Card Required)'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 font-mono font-bold">
                  100% FREE • ZERO BILLING
                </span>
              </h2>
              <p className="text-xs text-purple-200">
                {lang === 'ar' ? 'استضافة سريعة في 3 دقائق عبر Render.com أو Railway أو Cloudflare مجاناً ومدى الحياة' : 'Deploy in 3 minutes on Render.com, Railway, or Cloudflare with zero billing friction'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zero Billing Highlight Banner */}
        <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-emerald-900 font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {lang === 'ar' 
                ? 'لا تحتاج إلى حساب Google Cloud أو بطاقة ائتمانية - تم تجهيز طرق استضافة مجانية 100% برابط مباشر دائم!' 
                : 'No Google Cloud billing account or credit card required! 100% free cloud alternatives with custom HTTPS URLs.'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono bg-white px-2.5 py-0.5 rounded border border-emerald-300 text-emerald-800 font-bold">
            <span>COST: $0.00 / FREE FOREVER</span>
          </div>
        </div>

        {/* Cloud Options Tabs */}
        <div className="flex border-b border-gray-200 px-6 bg-gray-50 text-xs overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('free_cloud_render')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
              activeTab === 'free_cloud_render'
                ? 'border-[#714B67] text-[#714B67] bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Rocket className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'ar' ? '1. استضافة Render.com (الخيار المجاني الأسرع ⭐)' : '1. Render.com (Recommended Free ⭐)'}</span>
          </button>

          <button
            onClick={() => setActiveTab('github_workflow')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
              activeTab === 'github_workflow'
                ? 'border-[#714B67] text-[#714B67] bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-purple-600" />
            <span>{lang === 'ar' ? '2. رفع الكود على GitHub' : '2. Push to GitHub'}</span>
          </button>

          <button
            onClick={() => setActiveTab('cloudflare')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
              activeTab === 'cloudflare'
                ? 'border-[#714B67] text-[#714B67] bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Globe className="w-4 h-4 text-orange-600" />
            <span>{lang === 'ar' ? '3. نفق Cloudflare المجاني' : '3. Cloudflare Tunnel'}</span>
          </button>

          <button
            onClick={() => setActiveTab('vps_pm2')}
            className={`py-3 px-4 font-bold border-b-2 transition flex items-center gap-2 shrink-0 ${
              activeTab === 'vps_pm2'
                ? 'border-[#714B67] text-[#714B67] bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Server className="w-4 h-4 text-blue-600" />
            <span>{lang === 'ar' ? '4. سيرفر VPS خاص (PM2)' : '4. Private VPS (PM2)'}</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-gray-800">
          
          {/* TAB 1: RENDER.COM 100% FREE CLOUD HOSTING */}
          {activeTab === 'free_cloud_render' && (
            <div className="space-y-5">
              
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-emerald-950 mb-1 flex items-center gap-2">
                      <Rocket className="w-4 h-4 text-emerald-600" />
                      <span>{lang === 'ar' ? 'منصة Render.com - الاستضافة السحابية المجانية الأفضل لـ Node.js' : 'Render.com - Best 100% Free Hosting for Full-Stack Node.js'}</span>
                    </h3>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      {lang === 'ar' 
                        ? 'تتيح منصة Render ربط مستودع GitHub الخاص بك مباشرة، وبناء التطبيق وتشغيله أونلاين 24/7 مع رابط مشفر HTTPS مجاني بدون أي بطاقة بنكية وبدون تعقيدات Google Cloud!'
                        : 'Render connects directly to your GitHub repo, auto-builds, and hosts your app 24/7 with a free HTTPS URL. No credit card or billing account needed.'}
                    </p>
                  </div>
                  <a
                    href="https://dashboard.render.com"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded text-xs flex items-center gap-1.5 shadow-xs shrink-0"
                  >
                    <span>{lang === 'ar' ? 'فتح موقع Render.com' : 'Open Render.com'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* 3 Simple Steps for Render */}
              <div className="space-y-3">
                
                {/* Step 1 */}
                <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-2xs space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#714B67] text-white flex items-center justify-center text-xs font-bold">1</span>
                    <h4 className="font-bold text-sm text-gray-900">
                      {lang === 'ar' ? 'الخطوة الأولى: تسجيل حساب مجاني على Render.com' : 'Step 1: Sign up on Render.com with GitHub'}
                    </h4>
                  </div>
                  <p className="text-gray-600 pl-2">
                    {lang === 'ar' 
                      ? 'ادخل على <a href="https://render.com" target="_blank" class="text-blue-600 underline font-bold">render.com</a> واضغط على <strong>Sign Up</strong> واختر <strong>GitHub</strong> لتسجيل الدخول بضغطة زر واحدة بدون بطاقة بنكية.' 
                      : 'Go to render.com and click "Sign Up with GitHub".'}
                  </p>
                </div>

                {/* Step 2 */}
                <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-2xs space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#714B67] text-white flex items-center justify-center text-xs font-bold">2</span>
                    <h4 className="font-bold text-sm text-gray-900">
                      {lang === 'ar' ? 'الخطوة الثانية: إنشاء Web Service واختيار مستودع GitHub' : 'Step 2: Create Web Service & Select Your GitHub Repo'}
                    </h4>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-gray-700 pl-2">
                    <li>{lang === 'ar' ? 'من لوحة تحكم Render، اضغط على زر <strong>+ New</strong> ثم اختر <strong>Web Service</strong>.' : 'In Render Dashboard, click "+ New" -> "Web Service".'}</li>
                    <li>{lang === 'ar' ? 'اختر مستودعك من القائمة: <code>MustafaHamed11/hajj-odoo-hub</code> واضغط <strong>Connect</strong>.' : 'Select your GitHub repo (hajj-odoo-hub) and click "Connect".'}</li>
                    <li>{lang === 'ar' ? 'ضع اسماً للخدمة (مثال: <code>hajj-hub</code>).' : 'Choose a service name (e.g. hajj-hub).'}</li>
                    <li>{lang === 'ar' ? 'اختر الخطة: <strong>Free (مجانية 100%)</strong>.' : 'Select Instance Type: Free ($0/month).'}</li>
                  </ol>
                </div>

                {/* Step 3 */}
                <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#714B67] text-white flex items-center justify-center text-xs font-bold">3</span>
                      <h4 className="font-bold text-sm text-gray-900">
                        {lang === 'ar' ? 'الخطوة الثالثة: إعداد أوامر البناء والتشغيل (Build & Start Commands)' : 'Step 3: Build & Start Settings'}
                      </h4>
                    </div>
                    <button
                      onClick={() => copyToClipboard(renderConfig, 'render')}
                      className="text-[#714B67] hover:underline font-bold text-xs flex items-center gap-1"
                    >
                      {copiedKey === 'render' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'render' ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : (lang === 'ar' ? 'نسخ الإعدادات' : 'Copy')}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-slate-900 text-emerald-400 rounded font-mono text-[11px] space-y-1">
                    <div><strong>Build Command:</strong> <code>npm install && npm run build</code></div>
                    <div><strong>Start Command:</strong> <code>npm start</code></div>
                  </div>

                  <p className="text-gray-600 pl-2 pt-1">
                    {lang === 'ar' 
                      ? 'اضغط على زر <strong>Create Web Service</strong> بالأسفل، وسيبدأ البناء تلقائياً وستحصل على رابطك المباشر مثل: <code>https://hajj-hub.onrender.com</code> يعمل 24 ساعة يومياً!'
                      : 'Click "Create Web Service". In 2 minutes, your live URL will be ready!'}
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: GITHUB PUSH COMMANDS */}
          {activeTab === 'github_workflow' && (
            <div className="space-y-4">
              <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-lg">
                <h3 className="font-bold text-sm text-purple-950 mb-1 flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-[#714B67]" />
                  <span>{lang === 'ar' ? 'أوامر رفع المشروع إلى GitHub' : 'Git Commands to Push Project to GitHub'}</span>
                </h3>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {lang === 'ar' 
                    ? 'نفذ هذه الأوامر في شاشة الأوامر (Terminal) على جهازك لرفع أحدث نسخة من التطبيق إلى مستودعك على GitHub:'
                    : 'Run these commands in your project directory to push the latest codebase to GitHub:'}
                </p>
              </div>

              <div className="relative">
                <pre className="p-3.5 bg-slate-900 text-emerald-400 rounded-lg font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
                  {gitPushCommands}
                </pre>
                <button
                  onClick={() => copyToClipboard(gitPushCommands, 'gitpush')}
                  className="absolute top-2.5 right-2.5 flex items-center gap-1 text-[10px] bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded font-semibold transition"
                >
                  {copiedKey === 'gitpush' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'gitpush' ? (lang === 'ar' ? 'تم النسخ!' : 'Copied!') : (lang === 'ar' ? 'نسخ أوامر Git' : 'Copy Commands')}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CLOUDFLARE TUNNEL */}
          {activeTab === 'cloudflare' && (
            <div className="space-y-4">
              <div className="p-4 bg-orange-50/50 border border-orange-200 rounded-lg">
                <h3 className="font-bold text-sm text-orange-950 mb-1 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-orange-700" />
                  <span>{lang === 'ar' ? 'تشغيل جهازك المكتبي أو سيرفرك الداخلي 24/7 عبر Cloudflare Tunnel المجاني' : 'Cloudflare Tunnel (Run Local Machine 24/7)'}</span>
                </h3>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {lang === 'ar'
                    ? 'أداة مجانية 100% تتيح لك تشغيل المشروع على جهازك أو سيرفر الشركة وإتاحته للعالم عبر رابط https:// آمن بدون فتح بورتات في الراوتر.'
                    : 'Provides a free secure tunnel from your local machine to the internet without port forwarding.'}
                </p>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-white border border-gray-200 rounded-lg">
                  <h5 className="font-bold text-gray-900 mb-1">1. {lang === 'ar' ? 'تثبيت أداة Cloudflared' : 'Install Cloudflared'}</h5>
                  <p className="text-gray-600 text-[11px]">
                    {lang === 'ar' ? 'قم بتنزيل أداة cloudflared من موقع Cloudflare الرسمي لنظام Windows أو Linux أو Mac.' : 'Download cloudflared from Cloudflare website.'}
                  </p>
                </div>

                <div className="p-3 bg-white border border-gray-200 rounded-lg">
                  <h5 className="font-bold text-gray-900 mb-1">2. {lang === 'ar' ? 'تشغيل النفق السحابي الدائم' : 'Start Tunnel'}</h5>
                  <pre className="p-2 bg-slate-900 text-emerald-400 rounded font-mono text-[10px] mt-1">
                    cloudflared tunnel --url http://localhost:3000
                  </pre>
                  <p className="text-gray-600 text-[11px] mt-1">
                    {lang === 'ar' ? 'ستحصل فوراً على رابط https://... متاح من أي مكان في العالم 24/7 مع حماية كاملة للدخول.' : 'You get an instant secure https link accessible worldwide.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: VPS PM2 */}
          {activeTab === 'vps_pm2' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-lg">
                <h3 className="font-bold text-sm text-blue-950 mb-1 flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-700" />
                  <span>{lang === 'ar' ? 'استضافة على سيرفر VPS (DigitalOcean / Hetzner / Contabo)' : 'Cloud VPS with PM2'}</span>
                </h3>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {lang === 'ar'
                    ? 'باستخدام مدير العمليات PM2، سيعمل التطبيق في الخلفية 24/7 مع إعادة التشغيل التلقائي عند أي انقطاع.'
                    : 'PM2 keeps your Node.js server alive 24/7.'}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-gray-700 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-gray-500" />
                    <span>{lang === 'ar' ? 'أوامر التثبيت والتشغيل على سيرفر VPS:' : 'Commands for VPS:'}</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(pm2Snippet, 'pm2')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#714B67] hover:underline"
                  >
                    {copiedKey === 'pm2' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'pm2' ? (lang === 'ar' ? 'تم النسخ!' : 'Copied!') : (lang === 'ar' ? 'نسخ الأوامر' : 'Copy Commands')}</span>
                  </button>
                </div>
                <pre className="p-3.5 bg-slate-900 text-emerald-400 rounded-lg font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
                  {pm2Snippet}
                </pre>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-gray-50 border-t border-gray-300 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'ar' ? 'حماية مشفرة ومصادقة جلسات مدمجة' : 'Encrypted access and session authentication enabled'}</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-[#714B67] hover:bg-[#593b52] text-white font-bold rounded-lg text-xs transition"
          >
            {lang === 'ar' ? 'تم، إغلاق الدليل' : 'Close Guide'}
          </button>
        </div>

      </div>
    </div>
  );
};
