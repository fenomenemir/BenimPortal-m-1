import React, { useState } from 'react';
import { Customer, ConnectionProfile } from '../types';
import { 
  Search, Plus, Key, FileText, Upload, Trash2, Globe, Monitor, 
  Database, ShieldCheck, CheckCircle, AlertTriangle, ArrowLeft,
  Copy, Check, ExternalLink, Laptop, Network, Shield, Cpu, Tag, 
  ListPlus, User, Phone, Mail, MapPin, Building2, Layers, Play, Save, Info, Settings2
} from 'lucide-react';

interface CustomerModuleProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  selectedCustomerId: string;
  setSelectedCustomerId: (id: string) => void;
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
  imageUrl?: string;
}

const COMMON_NEBIM_MODULES = [
  "Nebim V3 ERP Merkez",
  "Nebim V3 Muhasebe ve Finans",
  "Nebim V3 Satış ve Pazarlama",
  "Nebim V3 Depo ve Lojistik Yönetimi",
  "Nebim V3 Mağazacılık (POS)",
  "Nebim V3 İnsan Kaynakları",
  "Nebim V3 E-Fatura / E-Defter / E-Arşiv",
  "Nebim V3 Üretim Yönetimi",
  "Nebim V3 E-Ticaret Entegrasyonu",
  "Nebim V3 İş Analitiği (BI)",
  "Nebim V3 Müşteri İlişkileri (CRM)"
];

export default function CustomerModule({
  customers,
  setCustomers,
  selectedCustomerId,
  setSelectedCustomerId,
  onShowToast,
  imageUrl
}: CustomerModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [activeTab, setActiveTab] = useState<'general' | 'contact' | 'license' | 'notes'>('general');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [customModule, setCustomModule] = useState('');
  
  // Connection simulation states
  const [simulatingType, setSimulatingType] = useState<'AnyDesk' | 'VPN' | 'SQL' | null>(null);
  const [simulationStep, setSimulationStep] = useState(0);

  // Find active customer
  const activeCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0] || null;

  // Local edit form state
  const [editForm, setEditForm] = useState<Partial<Customer>>({});

  // Sync form when customer changes
  React.useEffect(() => {
    if (activeCustomer) {
      setEditForm({ ...activeCustomer });
    }
  }, [activeCustomer]);

  const handleFormChange = (field: keyof Customer, value: any) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!editForm.id) return;
    setCustomers(prev => prev.map(c => c.id === editForm.id ? { ...c, ...editForm } as Customer : c));
    onShowToast(`${editForm.name} bilgileri başarıyla güncellendi.`, 'success');
    setViewMode('list');
  };

  const handleAddCustomer = () => {
    const newId = `cust-${Date.now()}`;
    const newCust: Customer = {
      id: newId,
      name: 'Yeni Müşteri Gıda San. Tic. A.Ş.',
      taxNo: '1234567890',
      taxOffice: 'Ankara Kurumlar V.D.',
      authorizedPerson: 'Ahmet Yılmaz',
      phone: '0555 123 45 67',
      email: 'ahmet@yenimusteri.com',
      registrationDate: new Date().toLocaleDateString('tr-TR'),
      address: 'İvedik OSB Mah. 1354. Cad. No: 45, Yenimahalle, Ankara',
      notes: 'Nebim V3 ERP geçiş sürecinde yeni müşteri.',
      vpnHost: 'vpn.yenimusteri.com',
      vpnUser: 'support_user',
      vpnPass: 'VpnPass2026*',
      vpnIp: '10.8.0.1',
      anydeskId: '123 456 789',
      anydeskPass: 'ndPass89',
      anydeskDeviceName: 'SRV-NEBIM',
      sqlHost: '10.8.0.10',
      sqlDb: 'V3_YENI_DB',
      sqlUser: 'sa',
      sqlPass: 'saPass_99!',
      sqlPort: '1433',
      erpLicenseStatus: 'Active',
      maintenanceAgreement: 'Active',
      modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans"],
      files: []
    };
    setCustomers(prev => [...prev, newCust]);
    setSelectedCustomerId(newId);
    setViewMode('detail');
    setActiveTab('general');
    onShowToast('Yeni müşteri taslağı oluşturuldu.', 'success');
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.authorizedPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.taxNo && c.taxNo.includes(searchTerm))
  );

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    onShowToast(`${label} panoya kopyalandı.`, 'info');
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Toggle module selection
  const handleToggleModule = (modName: string) => {
    const currentModules = editForm.modules || [];
    let updated: string[];
    if (currentModules.includes(modName)) {
      updated = currentModules.filter(m => m !== modName);
    } else {
      updated = [...currentModules, modName];
    }
    handleFormChange('modules', updated);
  };

  // Add custom module to the active customer
  const handleAddCustomModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customModule.trim()) return;
    const currentModules = editForm.modules || [];
    if (currentModules.includes(customModule.trim())) {
      onShowToast('Bu modül zaten ekli.', 'error');
      return;
    }
    const updated = [...currentModules, customModule.trim()];
    handleFormChange('modules', updated);
    setCustomModule('');
    onShowToast('Özel Nebim modülü eklendi.', 'success');
  };

  // Run a connection simulation
  const startSimulation = (type: 'AnyDesk' | 'VPN' | 'SQL', targetName: string) => {
    setSimulatingType(type);
    setSimulationStep(1);
    onShowToast(`${type} bağlantı simülasyonu başlatılıyor...`, 'info');
    
    const t1 = setTimeout(() => setSimulationStep(2), 1200);
    const t2 = setTimeout(() => setSimulationStep(3), 2600);
    const t3 = setTimeout(() => {
      setSimulatingType(null);
      setSimulationStep(0);
      onShowToast(`${targetName} bağlantısı başarıyla sağlandı!`, 'success');
    }, 4000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  };

  return (
    <div className="bg-[#0b0f19]/80 backdrop-blur-md rounded-2xl border border-blue-500/20 overflow-hidden font-sans shadow-2xl flex flex-col h-full w-full" id="module-customer">
      
      {/* Module Title Bar */}
      <div className="bg-gradient-to-r from-blue-950/60 to-slate-950/60 px-4 py-3 border-b border-blue-900/30 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2.5">
          {imageUrl && (
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-blue-500/30 bg-slate-950/60 shadow-lg shrink-0">
              <img 
                src={imageUrl} 
                alt="CRM Icon" 
                className="w-full h-full object-cover scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
          <div>
            <h3 className="text-white font-display font-semibold tracking-wider text-[12px] uppercase bg-blue-500/10 border border-blue-500/20 px-3.5 py-1 rounded-full flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              <span>1. MÜŞTERİ BİLGİ MERKEZİ</span>
            </h3>
          </div>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono tracking-wider bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/20 font-bold uppercase animate-pulse">
          ● DESTEK VE ERİŞİM SİSTEMİ
        </span>
      </div>

      {/* Primary Content Container */}
      <div className="flex-1 overflow-hidden min-h-0 relative">
        
        {/* ========================================================= */}
        {/* VIEW 1: CUSTOMER LIST (Müşteri Rehberi - Default View)    */}
        {/* ========================================================= */}
        {viewMode === 'list' && (
          <div className="flex flex-col h-full bg-slate-950/15">
            {/* Search and Action Row */}
            <div className="p-4 border-b border-slate-900/60 flex flex-col sm:flex-row gap-3 items-center justify-between shrink-0 bg-slate-950/30">
              <div className="w-full sm:w-1/2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Müşteri ünvanı, yetkili veya vergi no ile ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-100 pl-9 pr-3 py-2 rounded-xl text-xs focus:outline-none focus:border-blue-500/50 font-mono transition-colors"
                />
              </div>

              <button
                onClick={handleAddCustomer}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-950/50 uppercase font-mono tracking-wider"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Müşteri Ekle</span>
              </button>
            </div>

            {/* Customer Records Table/Grid */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="bg-slate-900/10 border border-slate-900/80 rounded-2xl overflow-hidden shadow-inner">
                {/* Header row for large screens */}
                <div className="hidden md:grid grid-cols-12 gap-2 bg-slate-950/60 border-b border-slate-900 px-4 py-3 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 font-mono">
                  <div className="col-span-4">Firma Ünvanı / Yetkili</div>
                  <div className="col-span-2 text-center">Lisans Durumu</div>
                  <div className="col-span-2 text-center">Bakım Anlaşması</div>
                  <div className="col-span-2 text-center">Nebim Modülleri</div>
                  <div className="col-span-2 text-right">Aksiyonlar</div>
                </div>

                {/* Rows */}
                <div className="divide-y divide-slate-900/60">
                  {filteredCustomers.map(cust => {
                    const isLicenseActive = cust.erpLicenseStatus === 'Active';
                    const isLicenseExpired = cust.erpLicenseStatus === 'Expired';
                    const isMaintActive = cust.maintenanceAgreement === 'Active';
                    const totalModules = cust.modules ? cust.modules.length : 0;

                    return (
                      <div
                        key={cust.id}
                        onClick={() => {
                          setSelectedCustomerId(cust.id);
                          setViewMode('detail');
                        }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-2 items-center px-4 py-4 md:py-3 hover:bg-blue-950/10 cursor-pointer transition-colors group"
                      >
                        {/* Company & Auth Person */}
                        <div className="col-span-1 md:col-span-4 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-center shrink-0 group-hover:border-blue-500/30 transition-colors">
                            <Building2 className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                          </div>
                          <div className="overflow-hidden space-y-0.5">
                            <p className="text-white text-xs font-bold font-sans truncate group-hover:text-blue-300 transition-colors">{cust.name}</p>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500">
                              <span className="truncate">{cust.authorizedPerson}</span>
                              <span className="text-slate-700">•</span>
                              <span className="font-mono text-[9px]">{cust.taxNo || 'VNo Bulunmuyor'}</span>
                            </div>
                          </div>
                        </div>

                        {/* License Status Badge */}
                        <div className="col-span-1 md:col-span-2 flex md:justify-center items-center mt-2 md:mt-0">
                          <span className="md:hidden text-[10px] text-slate-500 mr-2 uppercase font-mono font-bold">Lisans:</span>
                          <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border font-bold ${
                            isLicenseActive 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : isLicenseExpired 
                                ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' 
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {cust.erpLicenseStatus === 'Active' ? 'Aktif' : cust.erpLicenseStatus === 'Expired' ? 'Süresi Doldu' : 'Pasif'}
                          </span>
                        </div>

                        {/* Maintenance Agreement Badge */}
                        <div className="col-span-1 md:col-span-2 flex md:justify-center items-center mt-1 md:mt-0">
                          <span className="md:hidden text-[10px] text-slate-500 mr-2 uppercase font-mono font-bold">Bakım:</span>
                          <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border font-bold ${
                            isMaintActive 
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                              : 'bg-slate-500/10 text-slate-500 border-slate-800'
                          }`}>
                            {isMaintActive ? 'Anlaşmalı' : 'Anlaşmasız'}
                          </span>
                        </div>

                        {/* Modules Count */}
                        <div className="col-span-1 md:col-span-2 flex md:justify-center items-center mt-1 md:mt-0">
                          <span className="md:hidden text-[10px] text-slate-500 mr-2 uppercase font-mono font-bold">Modül:</span>
                          <span className="text-[11px] font-mono text-slate-300 font-bold bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded-lg flex items-center gap-1.5">
                            <Layers className="w-3 h-3 text-blue-400" />
                            {totalModules} Modül
                          </span>
                        </div>

                        {/* Connect Button */}
                        <div className="col-span-1 md:col-span-2 text-right mt-3 md:mt-0">
                          <button
                            type="button"
                            className="w-full md:w-auto bg-blue-600/10 group-hover:bg-blue-600 group-hover:text-white border border-blue-500/20 text-blue-400 font-bold text-[10px] font-mono px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 uppercase"
                          >
                            <span>Detay & Bağlan</span>
                            <Play className="w-3 h-3 text-blue-400 group-hover:text-white animate-pulse" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {filteredCustomers.length === 0 && (
                    <div className="p-8 text-center text-slate-600 text-xs font-mono">
                      Arama kriterlerine uygun müşteri bulunamadı.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: SINGLE SCREEN DETAILED VIEW & TABBED INTERFACE     */}
        {/* ========================================================= */}
        {viewMode === 'detail' && activeCustomer && (
          <div className="flex flex-col h-full">
            
            {/* Top Back Nav & Quick Save Controls */}
            <div className="p-3.5 border-b border-slate-900/60 bg-slate-950/40 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setViewMode('list')}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl transition-all border border-slate-800 text-xs font-mono font-bold flex items-center gap-1.5 group select-none"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:-translate-x-0.5 transition-all" />
                  <span>[ GERİ DÖN ]</span>
                </button>
                <div className="h-4 w-[1px] bg-slate-800"></div>
                <div>
                  <h4 className="text-white text-xs font-extrabold font-mono tracking-wide truncate max-w-[280px] lg:max-w-none">{editForm.name || 'Firma Detay Kartı'}</h4>
                  <p className="text-[9px] text-slate-500 font-mono">Kayıt Tarihi: {editForm.registrationDate || '-'} | VKN: {editForm.taxNo || '-'}</p>
                </div>
              </div>

              <button
                onClick={handleSave}
                className="bg-emerald-600 hover:bg-emerald-500 active:scale-[0.97] text-white font-extrabold text-[10px] px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/30 flex items-center gap-1.5 font-mono uppercase tracking-wider select-none"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Kaydet ve Kapat</span>
              </button>
            </div>

            {/* Simulation overlay status banner */}
            {simulatingType && (
              <div className="bg-blue-950/90 border-b border-blue-500/20 p-2.5 flex items-center justify-between text-[11px] font-mono text-blue-100 animate-pulse shrink-0">
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                  <span>
                    {simulatingType === 'AnyDesk' && `[AnyDesk Bağlantısı]: Müşteri masaüstü oturumu başlatılıyor...`}
                    {simulatingType === 'VPN' && `[VPN Tüneli]: ${editForm.vpnHost} sunucusuna erişim yetkilendiriliyor...`}
                    {simulatingType === 'SQL' && `[SQL Engine]: ${editForm.sqlHost}:${editForm.sqlPort} veritabanı sınanıyor...`}
                  </span>
                </div>
                <span className="text-[9px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded font-extrabold uppercase shrink-0">
                  {simulationStep === 1 && 'EL SIKIŞILIYOR'}
                  {simulationStep === 2 && 'YETKİLENDİRİLİYOR'}
                  {simulationStep === 3 && 'BAĞLANTI BAŞARILI'}
                </span>
              </div>
            )}

            {/* Scrollable Detail Panels */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {/* SECTION A: BAĞLANTI BİLGİLERİ (Horizontally stretched rows) */}
              <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 space-y-3.5 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <span className="text-xs font-mono text-blue-400 uppercase font-extrabold flex items-center gap-1.5">
                    <Network className="w-4 h-4 text-blue-400" />
                    BAĞLANTI BİLGİLERİ
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono italic">
                    Güvenli Uzak Erişim Protokolleri
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  
                  {/* Row 1: AnyDesk Uzak Masaüstü */}
                  <div className="bg-slate-900/30 hover:bg-slate-900/50 border border-rose-950/25 p-3 rounded-xl flex flex-col xl:flex-row xl:items-center justify-between gap-3 transition-colors">
                    <div className="flex items-center gap-2.5 shrink-0 min-w-[160px]">
                      <div className="w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-500/25 flex items-center justify-center">
                        <Monitor className="w-4 h-4 text-rose-400" />
                      </div>
                      <div>
                        <div className="text-[11px] font-extrabold text-slate-200">AnyDesk Bilgileri</div>
                        <div className="text-[9px] text-rose-400 font-mono uppercase font-bold">Masaüstü Erişimi</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 flex-1">
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">AnyDesk ID</span>
                        <input
                          type="text"
                          value={editForm.anydeskId || ''}
                          onChange={(e) => handleFormChange('anydeskId', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-rose-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="ID Girin"
                        />
                        {editForm.anydeskId && (
                          <button 
                            onClick={() => handleCopy(editForm.anydeskId!, 'AnyDesk ID')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                            title="ID Kopyala"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Şifre</span>
                        <input
                          type="text"
                          value={editForm.anydeskPass || ''}
                          onChange={(e) => handleFormChange('anydeskPass', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-rose-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="Şifre Girin"
                        />
                        {editForm.anydeskPass && (
                          <button 
                            onClick={() => handleCopy(editForm.anydeskPass!, 'AnyDesk Şifre')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                            title="Şifre Kopyala"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative col-span-1">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Cihaz Adı</span>
                        <input
                          type="text"
                          value={editForm.anydeskDeviceName || ''}
                          onChange={(e) => handleFormChange('anydeskDeviceName', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-4 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-rose-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="SRV-MAIN vs."
                        />
                      </div>
                    </div>

                    <div className="shrink-0 xl:w-[150px] flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (!editForm.anydeskId) {
                            onShowToast('Herhangi bir AnyDesk ID girilmemiş.', 'error');
                            return;
                          }
                          startSimulation('AnyDesk', 'AnyDesk Uzak Sunucu');
                        }}
                        className="w-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] font-mono py-2.5 rounded-xl border border-rose-500/20 hover:border-rose-500 transition-all flex items-center justify-center gap-1.5 uppercase select-none active:scale-95 shadow-md shadow-rose-950/30"
                      >
                        <Laptop className="w-3.5 h-3.5" />
                        <span>AnyDesk Bağlan⚡</span>
                      </button>
                    </div>
                  </div>

                  {/* Row 2: VPN Ağ Bağlantısı */}
                  <div className="bg-slate-900/30 hover:bg-slate-900/50 border border-blue-950/25 p-3 rounded-xl flex flex-col xl:flex-row xl:items-center justify-between gap-3 transition-colors">
                    <div className="flex items-center gap-2.5 shrink-0 min-w-[160px]">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
                        <Globe className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-[11px] font-extrabold text-slate-200">VPN Bilgileri</div>
                        <div className="text-[9px] text-blue-400 font-mono uppercase font-bold">Özel Ağ Geçidi</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 flex-1">
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">VPN Sunucu / IP</span>
                        <input
                          type="text"
                          value={editForm.vpnHost || ''}
                          onChange={(e) => handleFormChange('vpnHost', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-blue-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="vpn.sunucu.com"
                        />
                        {editForm.vpnHost && (
                          <button 
                            onClick={() => handleCopy(editForm.vpnHost!, 'VPN Host')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Kullanıcı</span>
                        <input
                          type="text"
                          value={editForm.vpnUser || ''}
                          onChange={(e) => handleFormChange('vpnUser', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-blue-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="Kullanıcı Adı"
                        />
                        {editForm.vpnUser && (
                          <button 
                            onClick={() => handleCopy(editForm.vpnUser!, 'VPN Kullanıcı')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Şifre</span>
                        <input
                          type="text"
                          value={editForm.vpnPass || ''}
                          onChange={(e) => handleFormChange('vpnPass', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-blue-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="Şifre"
                        />
                        {editForm.vpnPass && (
                          <button 
                            onClick={() => handleCopy(editForm.vpnPass!, 'VPN Şifre')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Ağ Alt IP</span>
                        <input
                          type="text"
                          value={editForm.vpnIp || ''}
                          onChange={(e) => handleFormChange('vpnIp', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-4 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-blue-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="10.8.0.1"
                        />
                      </div>
                    </div>

                    <div className="shrink-0 xl:w-[150px] flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (!editForm.vpnHost) {
                            onShowToast('VPN Host adresi belirtilmemiş.', 'error');
                            return;
                          }
                          startSimulation('VPN', 'VPN Secure Gateway');
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] font-mono py-2.5 rounded-xl border border-blue-500/20 hover:border-blue-500 transition-all flex items-center justify-center gap-1.5 uppercase select-none active:scale-95 shadow-md shadow-blue-950/30"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>VPN Tüneli Kur⚡</span>
                      </button>
                    </div>
                  </div>

                  {/* Row 3: SQL Sunucu Veritabanı Bilgileri */}
                  <div className="bg-slate-900/30 hover:bg-slate-900/50 border border-purple-950/25 p-3 rounded-xl flex flex-col xl:flex-row xl:items-center justify-between gap-3 transition-colors">
                    <div className="flex items-center gap-2.5 shrink-0 min-w-[160px]">
                      <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
                        <Database className="w-4 h-4 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-[11px] font-extrabold text-slate-200">SQL Sunucu Bilgileri</div>
                        <div className="text-[9px] text-purple-400 font-mono uppercase font-bold">Veritabanı Motoru</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 flex-1">
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Sunucu IP / Host</span>
                        <input
                          type="text"
                          value={editForm.sqlHost || ''}
                          onChange={(e) => handleFormChange('sqlHost', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-purple-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="192.168.1.100"
                        />
                        {editForm.sqlHost && (
                          <button 
                            onClick={() => handleCopy(editForm.sqlHost!, 'SQL IP')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Veritabanı</span>
                        <input
                          type="text"
                          value={editForm.sqlDb || ''}
                          onChange={(e) => handleFormChange('sqlDb', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-purple-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="V3_DB"
                        />
                        {editForm.sqlDb && (
                          <button 
                            onClick={() => handleCopy(editForm.sqlDb!, 'Veritabanı Adı')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Kullanıcı</span>
                        <input
                          type="text"
                          value={editForm.sqlUser || ''}
                          onChange={(e) => handleFormChange('sqlUser', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-purple-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="sa"
                        />
                        {editForm.sqlUser && (
                          <button 
                            onClick={() => handleCopy(editForm.sqlUser!, 'SQL Kullanıcısı')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">SQL Şifre</span>
                        <input
                          type="text"
                          value={editForm.sqlPass || ''}
                          onChange={(e) => handleFormChange('sqlPass', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-10 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-purple-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="şifre"
                        />
                        {editForm.sqlPass && (
                          <button 
                            onClick={() => handleCopy(editForm.sqlPass!, 'SQL Şifresi')}
                            type="button"
                            className="absolute right-3 bottom-2.5 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3 top-1.5 font-mono text-[9px] text-slate-400 uppercase font-bold tracking-wider">Port</span>
                        <input
                          type="text"
                          value={editForm.sqlPort || ''}
                          onChange={(e) => handleFormChange('sqlPort', e.target.value)}
                          className="w-full bg-slate-950/70 border-2 border-slate-800/80 text-white rounded-xl pl-3 pr-4 pt-5 pb-1.5 text-sm font-mono focus:outline-none focus:border-purple-500/50 focus:bg-slate-950/90 transition-all shadow-inner"
                          placeholder="1433"
                        />
                      </div>
                    </div>

                    <div className="shrink-0 xl:w-[150px] flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (!editForm.sqlHost) {
                            onShowToast('SQL Sunucu adresi girilmemiş.', 'error');
                            return;
                          }
                          startSimulation('SQL', 'Nebim MS-SQL Database Server');
                        }}
                        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-[10px] font-mono py-2.5 rounded-xl border border-purple-500/20 hover:border-purple-500 transition-all flex items-center justify-center gap-1.5 uppercase select-none active:scale-95 shadow-md shadow-purple-950/30"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>Sınama Yap⚡</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* SECTION B: TAB NAVIGATION SELECTION SYSTEM */}
              <div className="bg-slate-950/80 border border-slate-900 rounded-2xl overflow-hidden shadow-lg flex flex-col min-h-[300px]">
                {/* Tabs Tab Headers */}
                <div className="bg-slate-950/90 border-b border-slate-900 p-2 flex flex-wrap gap-1">
                  
                  <button
                    type="button"
                    onClick={() => setActiveTab('general')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 select-none ${
                      activeTab === 'general'
                        ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400'
                        : 'border border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>📁 Genel Bilgiler</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 select-none ${
                      activeTab === 'contact'
                        ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400'
                        : 'border border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>📞 İletişim & E-Posta</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('license')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 select-none ${
                      activeTab === 'license'
                        ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400'
                        : 'border border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>🔑 Nebim Lisans & Modüller</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 select-none ${
                      activeTab === 'notes'
                        ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400'
                        : 'border border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>📄 Belgeler & Notlar</span>
                  </button>
                </div>

                {/* Tab Contents Frame */}
                <div className="p-4 flex-1">
                  
                  {/* TAB 1: GENEL BİLGİLER */}
                  {activeTab === 'general' && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Firma Resmi Ünvanı</label>
                          <input
                            type="text"
                            value={editForm.name || ''}
                            onChange={(e) => handleFormChange('name', e.target.value)}
                            className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-500/30"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Vergi Kimlik No (VKN)</label>
                            <input
                              type="text"
                              value={editForm.taxNo || ''}
                              onChange={(e) => handleFormChange('taxNo', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-500/30 font-mono"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Vergi Dairesi</label>
                            <input
                              type="text"
                              value={editForm.taxOffice || ''}
                              onChange={(e) => handleFormChange('taxOffice', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-500/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Firma Genel Adresi</label>
                        <textarea
                          rows={3}
                          value={editForm.address || ''}
                          onChange={(e) => handleFormChange('address', e.target.value)}
                          className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-500/30 resize-none leading-relaxed"
                          placeholder="Müşteri adresi giriniz..."
                        />
                      </div>
                    </div>
                  )}

                  {/* TAB 2: İLETİŞİM & E-POSTA */}
                  {activeTab === 'contact' && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Firma Temsilcisi / Yetkili</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                              type="text"
                              value={editForm.authorizedPerson || ''}
                              onChange={(e) => handleFormChange('authorizedPerson', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-blue-500/30"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Telefon Numarası</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                              type="text"
                              value={editForm.phone || ''}
                              onChange={(e) => handleFormChange('phone', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-blue-500/30 font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">E-Posta Adresi</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                              type="text"
                              value={editForm.email || ''}
                              onChange={(e) => handleFormChange('email', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-blue-500/30 font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-900 text-[11px] text-slate-400 font-mono flex items-start gap-2 leading-relaxed">
                        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>Burada kayıtlı e-posta adresi, uzaktan yardım istekleri onaylandığında veya acil sistem kesintilerinde müşteriye otomatik durum bildirimleri göndermek için kullanılır.</span>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: NEBİM LİSANS & MODÜLLER */}
                  {activeTab === 'license' && (
                    <div className="space-y-5 animate-fadeIn">
                      
                      {/* Sub-group: Nebim License settings */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono block">ERP Lisans Durumu</label>
                          <div className="flex gap-2">
                            <select
                              value={editForm.erpLicenseStatus || 'Active'}
                              onChange={(e) => handleFormChange('erpLicenseStatus', e.target.value as any)}
                              className="flex-1 bg-slate-900 border border-slate-850 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none font-semibold font-mono"
                            >
                              <option value="Active">🟢 Aktif (ERP Sürümü Çalışır Durumda)</option>
                              <option value="Passive">🟡 Pasif (Geçici Askıya Alındı)</option>
                              <option value="Expired">🔴 Süresi Doldu (Lisans Yenileme Gerekiyor)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono block">Bakım ve Güncelleme Anlaşması</label>
                          <select
                            value={editForm.maintenanceAgreement || 'Active'}
                            onChange={(e) => handleFormChange('maintenanceAgreement', e.target.value as any)}
                            className="w-full bg-slate-900 border border-slate-850 text-slate-100 rounded-xl p-2.5 text-xs focus:outline-none font-semibold font-mono"
                          >
                            <option value="Active">🔵 Sürdürülebilir Bakım Anlaşmalı (Aktif)</option>
                            <option value="Passive">⚪ Bakım Sözleşmesiz (Çağrı Bazlı Hizmet)</option>
                          </select>
                        </div>
                      </div>

                      {/* Explicit User Request Header: "Nebim Lisans bilgileri ALTINDA MODÜL İSİMLERİ YAZACAK BİR ALAN YAPALIM" */}
                      <div className="border-t border-slate-900 pt-4 space-y-3">
                        <span className="text-[11px] font-mono text-amber-400 uppercase font-extrabold flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" />
                          NEBİM LİSANS BİLGİLERİ ALTINDAKİ AKTİF MODÜLLER
                        </span>

                        {/* Active module badges container */}
                        <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 min-h-[50px] flex flex-wrap gap-1.5">
                          {editForm.modules && editForm.modules.length > 0 ? (
                            editForm.modules.map((modName, index) => (
                              <div 
                                key={index} 
                                onClick={() => handleToggleModule(modName)}
                                className="text-[10px] font-semibold bg-blue-500/10 hover:bg-red-500/10 text-blue-300 hover:text-red-400 border border-blue-500/20 hover:border-red-500/20 px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                                title="Kaldırmak için tıklayın"
                              >
                                <span>{modName}</span>
                                <span className="text-slate-500 text-[9px] font-bold">×</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-[10px] text-slate-500 italic font-mono p-1">
                              Müşterinin lisanlı modülü bulunmamaktadır. Aşağıdaki seçimlerden ekleme yapabilirsiniz.
                            </div>
                          )}
                        </div>

                        {/* Interactive Selector of commonly purchased Nebim ERP Modules */}
                        <div className="space-y-2">
                          <div className="text-[10px] text-slate-400 font-bold font-mono">Modül Ekle / Düzenle (Hızlı Seçim Listesi):</div>
                          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-1.5 max-h-[110px] overflow-y-auto p-2 bg-slate-900/20 rounded-xl border border-slate-900">
                            {COMMON_NEBIM_MODULES.map((mod, kIdx) => {
                              const isChecked = editForm.modules?.includes(mod);
                              return (
                                <div 
                                  key={kIdx}
                                  onClick={() => handleToggleModule(mod)}
                                  className={`p-2 rounded-lg border text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-2 select-none ${
                                    isChecked 
                                      ? 'bg-blue-600/20 border-blue-500/30 text-blue-300' 
                                      : 'bg-slate-950/50 border-slate-900 text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  <div className={`w-3 h-3 rounded flex items-center justify-center border ${
                                    isChecked ? 'bg-blue-500 border-blue-400' : 'border-slate-800'
                                  }`}>
                                    {isChecked && <Check className="w-2.5 h-2.5 text-white" />}
                                  </div>
                                  <span className="truncate">{mod.replace("Nebim V3 ", "")}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Custom custom module form */}
                        <form onSubmit={handleAddCustomModule} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Seçeneklerde olmayan özel bir Nebim modül ismi yazın..."
                            value={customModule}
                            onChange={(e) => setCustomModule(e.target.value)}
                            className="flex-1 bg-slate-900/60 border border-slate-800 text-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500/40 font-mono"
                          />
                          <button
                            type="submit"
                            className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/20 text-blue-300 font-mono text-[11px] font-bold px-4 rounded-xl transition-all flex items-center gap-1 select-none whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Özel Ekle</span>
                          </button>
                        </form>
                      </div>

                    </div>
                  )}

                  {/* TAB 4: BELGELER & NOTLAR */}
                  {activeTab === 'notes' && (
                    <div className="space-y-4 animate-fadeIn">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Notes Area */}
                        <div className="space-y-1.5 flex flex-col h-full">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Destek Operasyon Notları</label>
                          <textarea
                            rows={6}
                            value={editForm.notes || ''}
                            onChange={(e) => handleFormChange('notes', e.target.value)}
                            className="w-full flex-1 bg-slate-900/60 border border-slate-800 text-slate-100 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500/30 resize-none leading-relaxed font-sans"
                            placeholder="Örn: SQL sunucusunda port değişimi yapıldı, virüs korumasında istisna tanımlandı..."
                          />
                        </div>

                        {/* Files and Attachments area */}
                        <div className="space-y-3 flex flex-col h-full">
                          <label className="text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono">Belgeler & Database Backupları</label>
                          
                          <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 flex-1 overflow-y-auto space-y-1.5 max-h-[140px]">
                            {editForm.files && editForm.files.length > 0 ? (
                              editForm.files.map((file, fileIdx) => (
                                <div key={fileIdx} className="p-2 bg-slate-900/30 border border-slate-850 rounded-lg flex justify-between items-center text-[10px] font-mono text-slate-300">
                                  <div className="flex items-center gap-1.5 truncate">
                                    <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                                    <span className="truncate">{file.name}</span>
                                  </div>
                                  <div className="flex items-center gap-2 font-bold shrink-0">
                                    <span className="text-slate-500">({file.size})</span>
                                    <button
                                      type="button"
                                      onClick={() => onShowToast(`${file.name} yerel bilgisayara indirildi.`, 'success')}
                                      className="text-blue-400 hover:text-white transition-colors"
                                    >
                                      İndir
                                    </button>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-slate-600 font-mono text-[10px] text-center p-4">
                                Kayıtlı lisans sertifikası veya yedek bulunmuyor.
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const newFile = {
                                name: `nebim_yedek_${new Date().toISOString().slice(0,10)}.bak`,
                                size: '145.2 MB',
                                date: new Date().toLocaleDateString('tr-TR'),
                                type: 'Backup'
                              };
                              const currentFiles = editForm.files || [];
                              handleFormChange('files', [...currentFiles, newFile]);
                              onShowToast('Yeni veri tabanı yedeği (.bak) simüle edilerek eklendi!', 'success');
                            }}
                            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-850 rounded-xl text-[10px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 select-none"
                          >
                            <Upload className="w-3.5 h-3.5 text-blue-400" />
                            <span>Yeni Dosya Yükle (.pdf, .bak, .xml)</span>
                          </button>
                        </div>

                      </div>

                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
