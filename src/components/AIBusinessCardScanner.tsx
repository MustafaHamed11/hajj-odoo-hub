import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Check, 
  RefreshCw, 
  AlertTriangle,
  Building2,
  User
} from 'lucide-react';
import { CustomerPartner } from '../types';

interface AIBusinessCardScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomers: (customers: CustomerPartner[]) => void;
}

const PRESET_EXAMPLES = [
  {
    title: 'Business Card / Signature',
    text: `Alexander Wright
Chief Technology Officer
Quantum Cloud Dynamics Inc.
1200 Avenue of the Americas, 18th Floor
New York, NY 10036, United States
Direct: +1 (212) 555-0149 | Mobile: +1 (917) 555-0822
Email: a.wright@quantumcloud.com
Web: https://quantumcloud.com
Tax ID: US13-9482710
Terms: Net 30`,
  },
  {
    title: 'Multi-Client Text List',
    text: `1. Lumina Retail Group SAS
Contact: Claire Dubois
Rue de la Paix 15, 75002 Paris, France
Phone: +33 1 42 68 55 00
Email: procurement@lumina-retail.fr
VAT: FR82910293847
Tags: Retail, B2B

2. Tokyo Robotics & Automation Ltd
Chiyoda-ku Marunouchi 1-1, Tokyo 100-0005, Japan
Email: contact@tokyorobotics.jp
Phone: +81 3 3210 9900
Payment Terms: 60 Days`,
  },
  {
    title: 'Invoice / Order Header',
    text: `BILL TO:
Acme Industrial Fasteners LLC
Attn: Accounts Payable
450 North Michigan Ave, Suite 600
Chicago, Illinois 60611, USA
Tax Exempt No / EIN: US36-8192049
Phone: (312) 555-7744
Email: ap@acmefasteners.com
Payment Term: 30 Days`,
  },
];

export const AIBusinessCardScanner: React.FC<AIBusinessCardScannerProps> = ({
  isOpen,
  onClose,
  onAddCustomers,
}) => {
  const [inputText, setInputText] = useState(PRESET_EXAMPLES[0].text);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedCustomers, setExtractedCustomers] = useState<CustomerPartner[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExtract = async () => {
    if (!inputText.trim()) return;

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/gemini/parse-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        throw new Error('Failed to extract customer information');
      }

      const data = await response.json();
      const rawList = data.customers || [];

      const formatted: CustomerPartner[] = rawList.map((c: any, i: number) => ({
        id: `ai_${Date.now()}_${i}`,
        ref: `CUST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        name: c.name || 'Extracted Customer',
        is_company: c.is_company !== undefined ? c.is_company : true,
        parent_name: c.parent_name || '',
        type: 'contact',
        email: c.email || '',
        phone: c.phone || '',
        mobile: c.mobile || '',
        website: c.website || '',
        vat: c.vat || '',
        street: c.street || '',
        street2: c.street2 || '',
        city: c.city || '',
        state_name: c.state_name || '',
        zip: c.zip || '',
        country_name: c.country_name || 'United States',
        customer_rank: 1,
        supplier_rank: 0,
        property_payment_term_id: c.property_payment_term_id || '30 Days',
        credit_limit: Number(c.credit_limit) || 10000,
        tags: c.tags && Array.isArray(c.tags) && c.tags.length > 0 ? c.tags : ['Client'],
        user_id: c.user_id || 'Mitchell Admin',
        comment: c.comment || `Extracted via Gemini AI on ${new Date().toLocaleDateString()}`,
        status: 'ready',
        validationErrors: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      setExtractedCustomers(formatted);
    } catch (err: any) {
      setError(err.message || 'Error processing AI extraction');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAdd = () => {
    if (extractedCustomers && extractedCustomers.length > 0) {
      onAddCustomers(extractedCustomers);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs font-sans">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-gray-300 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#714B67] text-white">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-purple-200" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                AI Customer & Signature Extractor
              </h2>
              <p className="text-[11px] text-purple-200">
                Parse raw emails, business cards, invoice headers, and client notes into Odoo res.partner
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
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          
          {/* Quick Presets */}
          <div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">
              Quick Test Presets:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_EXAMPLES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputText(preset.text);
                    setExtractedCustomers(null);
                  }}
                  className="text-xs px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded border border-gray-300 transition"
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea Input */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-700 mb-1">
              Raw Text / Unstructured Contact Data:
            </label>
            <textarea
              rows={6}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Paste email signature, customer contact details, or invoice text..."
              className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#714B67] bg-gray-50/50"
            />
          </div>

          {/* Action trigger */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleExtract}
              disabled={isLoading || !inputText.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#714B67] hover:bg-[#5a3c52] text-white text-xs font-semibold rounded shadow-2xs transition disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Gemini AI is parsing fields...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-purple-200" />
                  <span>Extract Odoo Records</span>
                </>
              )}
            </button>
          </div>

          {/* Error display */}
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Extracted Preview List */}
          {extractedCustomers && extractedCustomers.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                  Extracted Records ({extractedCustomers.length} detected)
                </h3>
                <span className="text-[10px] text-green-700 bg-green-50 px-2 py-0.5 rounded font-bold border border-green-200">
                  Ready to add
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {extractedCustomers.map((cust, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-gray-50 border border-gray-200 rounded flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <div className={`p-1.5 rounded mt-0.5 ${cust.is_company ? 'bg-purple-100 text-[#714B67]' : 'bg-blue-100 text-blue-700'}`}>
                        {cust.is_company ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-bold text-gray-900">{cust.name}</p>
                        <p className="text-gray-600">
                          {[cust.email, cust.phone || cust.mobile].filter(Boolean).join(' • ')}
                        </p>
                        <p className="text-gray-500 text-[11px]">
                          {[cust.street, cust.city, cust.state_name, cust.country_name].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 font-semibold text-gray-600 hover:text-gray-800 rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          {extractedCustomers && extractedCustomers.length > 0 && (
            <button
              type="button"
              onClick={handleConfirmAdd}
              className="flex items-center gap-1 px-4 py-1.5 bg-[#714B67] hover:bg-[#5a3c52] text-white font-semibold rounded shadow-2xs transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Add {extractedCustomers.length} Customer(s) to Database</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
