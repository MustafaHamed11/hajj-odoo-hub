import React from 'react';
import { 
  X, 
  HelpCircle, 
  FileSpreadsheet, 
  Database, 
  CheckCircle2, 
  ArrowRight,
  ExternalLink,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';

interface OdooSetupGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenExport: () => void;
  onOpenImport: () => void;
  onOpenOdooSync: () => void;
}

export const OdooSetupGuide: React.FC<OdooSetupGuideProps> = ({
  isOpen,
  onClose,
  onOpenExport,
  onOpenImport,
  onOpenOdooSync,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-gray-300 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#714B67] text-white">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-purple-200" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                Odoo Customer Data Import & Setup Blueprint
              </h2>
              <p className="text-[11px] text-purple-200">
                Step-by-step instructions to load customers into your Odoo database via Excel or API
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          
          {/* METHOD 1: Excel Import (Easiest & Standard) */}
          <div className="p-4 bg-gray-50 rounded border border-gray-300 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                Method 1 • Recommended
              </span>
              <span className="text-[11px] text-gray-500 font-semibold">100% Native to Odoo Standard & Enterprise</span>
            </div>

            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-[#714B67]" />
              Import Customers into Odoo via Excel (.xlsx / .csv)
            </h3>

            <ol className="list-decimal list-inside space-y-2 text-gray-700 leading-relaxed text-xs">
              <li>
                <strong className="text-gray-900">Enter & Cleanse Contacts:</strong> Add contacts here, use <em>AI Business Card Extractor</em> or <em>Quick Add</em>, then click <em>AI Cleanse</em> to fix phone numbers and tax formatting.
              </li>
              <li>
                <strong className="text-gray-900">Export Odoo Excel:</strong> Click <strong>"EXPORT TO EXCEL"</strong> and select <em>"Odoo res.partner (.xlsx)"</em>. This generates an Excel file pre-formatted with Odoo's exact internal column names (<code>name</code>, <code>is_company</code>, <code>email</code>, <code>phone</code>, <code>street</code>, <code>city</code>, <code>country_id</code>, <code>vat</code>, <code>property_payment_term_id</code>).
              </li>
              <li>
                <strong className="text-gray-900">Open Odoo Contacts App:</strong> Log into your Odoo database, go to the <strong>Contacts</strong> (or <strong>Sales → Customers</strong> / <strong>CRM → Customers</strong>) application.
              </li>
              <li>
                <strong className="text-gray-900">Click Import Records:</strong> Click the gear icon <span className="font-mono bg-white px-1 border border-gray-300 rounded">⚙️</span> (or click <strong>Favorites / Actions → Import records</strong>).
              </li>
              <li>
                <strong className="text-gray-900">Upload & Test:</strong> Click <strong>"Upload File"</strong> and pick the downloaded Excel file. Click <strong>"Test"</strong> — Odoo will show <em>"Everything seems valid"</em> in green. Then click <strong>"Import"</strong>!
              </li>
            </ol>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenExport();
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#714B67] hover:bg-[#5a3c52] text-white text-xs font-semibold rounded shadow-2xs transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Current Customers to Excel</span>
              </button>
            </div>
          </div>

          {/* METHOD 2: Direct API Bridge */}
          <div className="p-4 bg-gray-50 rounded border border-gray-300 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                Method 2 • Direct Sync
              </span>
              <span className="text-[11px] text-gray-500 font-semibold">Live XML-RPC / JSON-RPC</span>
            </div>

            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-blue-600" />
              Push Direct to Odoo Database via API
            </h3>

            <p className="text-gray-700 leading-relaxed text-xs">
              If your Odoo database is hosted on Odoo Online (SaaS), Odoo.sh, or your own server, you can generate an API Key in your Odoo user profile and push customer records directly with zero file handling.
            </p>

            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOdooSync();
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded shadow-2xs transition"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Configure Live Odoo Sync</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
          <span className="text-[11px] text-gray-500">
            Compatible with Odoo 14, 15, 16, 17, and 18 Community & Enterprise.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#714B67] hover:bg-[#5a3c52] text-white text-xs font-semibold rounded shadow-2xs transition"
          >
            Got It
          </button>
        </div>

      </div>
    </div>
  );
};
