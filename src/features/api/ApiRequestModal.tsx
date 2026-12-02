import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { X, Code2, Terminal } from 'lucide-react';
import { ApiRequestForm } from '@/features/api/components/ApiRequestForm';
import { ApiRequestSuccess } from '@/features/api/components/ApiRequestSuccess';
import { ApiDocsPanel } from '@/features/api/components/ApiDocsPanel';

interface ApiRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyName?: string;
}

export const ApiRequestModal: React.FC<ApiRequestModalProps> = ({ isOpen, ...props }) =>
  isOpen ? createPortal(<Contenido {...props} />, document.body) : null;

const Contenido: React.FC<Omit<ApiRequestModalProps, 'isOpen'>> = ({
  onClose,
  companyName = ''
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'docs'>('form');
  const [company, setCompany] = useState(companyName);
  const [taxId, setTaxId] = useState('');
  const [website, setWebsite] = useState('');
  const [webhook, setWebhook] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [volume, setVolume] = useState('$20,000 - $50,000 USDT / mes');
  const [stack, setStack] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // 🔌 PENDIENTE DE BACKEND: la clave la emite el servidor.
  const sandboxApiKey = 'Tu clave aparecerá aquí';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 🔌 PENDIENTE DE BACKEND: enviar la solicitud. Sin envío real no se dice 'aprobada'.
    if (!import.meta.env.DEV) {
      toast.info('La integración por API estará disponible próximamente.');
      return;
    }
    setIsSubmitted(true);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(sandboxApiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl my-8 rounded-3xl bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] border border-blue-500/40 shadow-[0_0_50px_rgba(37,99,235,0.25)] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 border border-white/20 text-white/80 hover:text-white hover:bg-black/80 flex items-center justify-center transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="p-6 pb-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E40AF] to-[#2563EB] text-white flex items-center justify-center shadow-lg border border-blue-400/40">
              <Code2 className="w-5 h-5 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white">Integración API B2B Gamer Vault</h2>
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[10px] font-bold">
                  REST v1.4
                </span>
              </div>
              <p className="text-xs text-[#E2E8F0]/70">
                Conecta tu tienda web, bot de Discord o pasarela a nuestra bóveda mayorista.
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center px-6 pt-3 border-b border-white/10 gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('form')}
            className={`pb-2.5 transition-all border-b-2 ${
              activeTab === 'form' ? 'border-[#FFD700] text-[#FFD700]' : 'border-transparent text-[#E2E8F0]/60 hover:text-white'
            }`}
          >
            Formulario de Solicitud
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`pb-2.5 transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'docs' ? 'border-blue-400 text-blue-300' : 'border-transparent text-[#E2E8F0]/60 hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Previsualización Endpoints</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'form' ? (
            !isSubmitted ? (
              <ApiRequestForm
                handleSubmit={handleSubmit}
                company={company}
                setCompany={setCompany}
                taxId={taxId}
                setTaxId={setTaxId}
                website={website}
                setWebsite={setWebsite}
                ipAddress={ipAddress}
                setIpAddress={setIpAddress}
                webhook={webhook}
                setWebhook={setWebhook}
                volume={volume}
                setVolume={setVolume}
                stack={stack}
                setStack={setStack}
                onClose={onClose}
              />
            ) : (
              /* Success Screen */
              <ApiRequestSuccess
                ipAddress={ipAddress}
                sandboxApiKey={sandboxApiKey}
                handleCopyKey={handleCopyKey}
                copiedKey={copiedKey}
                onClose={onClose}
              />
            )
          ) : (
            /* Docs Tab */
            <ApiDocsPanel webhook={webhook} />
          )}
        </div>
      </div>
    </div>
  );
};
