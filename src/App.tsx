import React, { useState, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ModuleCard from './components/ModuleCard';
import QuickStatsRow from './components/QuickStatsRow';
import CustomerModule from './components/CustomerModule';
import TrainingModule from './components/TrainingModule';
import CaseModule from './components/CaseModule';
import AIQueryModule from './components/AIQueryModule';
import SettingsModule from './components/SettingsModule';
import PortalActivityFeed from './components/PortalActivityFeed';
import DailySummaryWidget from './components/DailySummaryWidget';

import { 
  mockCustomers, 
  mockCases, 
  mockVideos, 
  mockNotifications 
} from './data';
import { UserRole } from './types';
import { Users, Video, Briefcase, Database, ChevronRight, Activity, HelpCircle, Shield, Radio, CheckCircle, ArrowLeft, Sparkles } from 'lucide-react';

import crmIcon3d from './assets/images/crm_icon_3d_1782331736655.jpg';
import trainingIcon3d from './assets/images/training_icon_3d_1782331749911.jpg';
import caseIcon3d from './assets/images/case_icon_3d_1782331761807.jpg';
import sqlIcon3d from './assets/images/sql_icon_3d_1782331775827.jpg';

export default function App() {
  // Global States
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Global active theme selection: 'cosmic' | 'cyberpunk' | 'emerald' | 'light'
  const [activeTheme, setActiveTheme] = useState<string>('light');

  // Interactive diagnostic connection checking states
  const [connectionCheckStatus, setConnectionCheckStatus] = useState<'idle' | 'checking' | 'active' | 'passive'>('idle');
  const [connectionLogs, setConnectionLogs] = useState<string[]>([]);

  // Permissions state for the 3 groups: Admin, Support (Destek), Customer (Müşteri)
  const [permissions, setPermissions] = useState({
    Admin: { customer: true, training: true, case: true, sql: true },
    Support: { customer: true, training: true, case: true, sql: false }, // Support sees CRM, Training, Case
    Customer: { customer: false, training: true, case: true, sql: false }, // Customer sees Training, Case only
  });

  // Data States
  const [customers, setCustomers] = useState(mockCustomers);
  const [cases, setCases] = useState(mockCases);
  const [videos, setVideos] = useState(mockVideos);
  const [notifications, setNotifications] = useState(mockNotifications);

  // Selected customer for CRM detail panel sync
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust-abc');

  // Interactive Toast states
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleQuickAccessClick = (actionName: string) => {
    showToast(`'${actionName}' paneline yönlendiriliyorsunuz... (Simüle edildi)`, 'info');
  };

  // Smooth scroll helper for module tiles
  const scrollToModule = (id: string) => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          showToast(`Seçilen modüle odaklanıldı.`, 'success');
        }
      }, 150);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(`Seçilen modüle odaklanıldı.`, 'success');
      }
    }
  };

  // Connection check mechanism triggering diagnostic sequence
  const runConnectionCheck = () => {
    setConnectionCheckStatus('checking');
    setConnectionLogs([]);
    showToast('Tüm servislerin canlı bağlantıları kontrol ediliyor...', 'info');
    
    const logs = [
      'Bağlantı doğrulama motoru başlatılıyor...',
      'Aktif müşteri sunucuları ve portları taranıyor...',
      'VPN Sunucusu (vpn.abcltd.com) sorgulanıyor...',
      'VPN Tüneli bağlantısı kuruldu. [AKTİF, 42ms]',
      'AnyDesk ERP ana bilgisayar cihazı (ABC-ERP-SERVER) aranıyor...',
      'AnyDesk Oturumu: Çevrimiçi ve Doğrulanmış. [AKTİF]',
      'SQL Server Port 1433 dinleme testi yapılıyor (ABC_ERP_PROD)...',
      'SQL Veritabanı sorgulama testi başarılı. [AKTİF]',
      'ERP API Sağlayıcı Core servis durum kontrolü...',
      'Ana sistem API ağ geçidi yanıt verdi. [AKTİF]',
      'Tüm entegrasyonlar başarıyla doğrulandı. Genel durum: AKTİF.'
    ];

    let currentLogIndex = 0;
    
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setConnectionLogs(prev => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setConnectionCheckStatus('active');
        showToast('Tüm bağlantı kontrolleri başarıyla tamamlandı. Tüm sistemler AKTİF durumda.', 'success');
      }
    }, 350);
  };

  // Global theme background class selection
  const getThemeClass = () => {
    switch (activeTheme) {
      case 'cyberpunk':
        return 'theme-cyberpunk bg-[#090514] text-pink-100 selection:bg-pink-500/20';
      case 'emerald':
        return 'theme-emerald bg-[#020604] text-emerald-100 selection:bg-emerald-500/20';
      case 'light':
        return 'theme-light bg-[#f8fafc] text-slate-900 selection:bg-blue-600/20';
      case 'cosmic':
      default:
        return 'theme-cosmic bg-[#0b0f19] text-slate-100 selection:bg-blue-600/30';
    }
  };

  // Global theme background styles (custom radial gradients)
  const getThemeBgStyle = () => {
    switch (activeTheme) {
      case 'cyberpunk':
        return {
          backgroundImage: 'radial-gradient(circle at 15% 15%, rgba(236, 72, 153, 0.15) 0%, transparent 50%), radial-gradient(circle at 85% 85%, rgba(6, 182, 212, 0.15) 0%, transparent 50%), radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 60%)',
          backgroundAttachment: 'fixed' as const
        };
      case 'emerald':
        return {
          backgroundImage: 'radial-gradient(circle at 10% 10%, rgba(16, 185, 129, 0.12) 0%, transparent 40%), radial-gradient(circle at 90% 90%, rgba(5, 150, 105, 0.08) 0%, transparent 45%)',
          backgroundAttachment: 'fixed' as const
        };
      case 'light':
        return {
          backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(219, 234, 254, 0.4) 0%, transparent 50%), radial-gradient(circle at 90% 80%, rgba(243, 232, 255, 0.3) 0%, transparent 50%)',
          backgroundAttachment: 'fixed' as const
        };
      case 'cosmic':
      default:
        return {
          backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(20, 30, 80, 0.3) 0%, transparent 40%), radial-gradient(circle at 90% 10%, rgba(80, 20, 80, 0.25) 0%, transparent 40%), radial-gradient(circle at 50% 80%, rgba(20, 80, 60, 0.15) 0%, transparent 50%)',
          backgroundAttachment: 'fixed' as const
        };
    }
  };

  return (
    <div className={`flex min-h-screen ${getThemeClass()} transition-colors duration-300`} style={getThemeBgStyle()}>
      {/* 1. Left Sidebar with role switcher */}
      <div className={`transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-64 opacity-100'} flex shrink-0`}>
        <Sidebar 
          currentRole={currentRole} 
          setCurrentRole={(role) => {
            // Sync with permissions state mapping if any or just set current role
            setCurrentRole(role);
            // If the new role has no access to active module, clear it
            const mKey = activeModule === 'module-customer' ? 'customer' : activeModule === 'module-training' ? 'training' : activeModule === 'module-case' ? 'case' : activeModule === 'module-sql' ? 'sql' : null;
            if (mKey && !permissions[role]?.[mKey as any]) {
              setActiveModule(null);
            }
            showToast(`Arayüz görünümü '${role}' yetkileriyle güncellendi.`, 'success');
          }}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab !== 'home') {
              setActiveModule(null);
            }
          }}
          permissions={permissions}
          onModuleClick={(moduleId) => {
            setActiveTab('home');
            setActiveModule(moduleId);
            showToast(`${moduleId === 'module-customer' ? 'Müşteri Bilgi Yönetimi' : moduleId === 'module-training' ? 'Eğitim Portalı' : moduleId === 'module-case' ? 'Case Takip Sistemi' : 'Sql & Nebim Rapor Sorguları'} modülüne girildi.`, 'success');
          }}
        />
      </div>

      {/* Main Workspace Column */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        
        {/* 2. Top Header section with welcome, search, toggles */}
        <Header 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
        />

        {/* Content Wrapper */}
        <div className={`flex-1 p-6 space-y-10 w-full mx-auto pb-20 transition-all duration-300 ${
          (isSidebarCollapsed || activeModule !== null) ? 'max-w-full px-8' : 'max-w-7xl'
        }`}>
          {activeTab === 'home' ? (
            activeModule !== null ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                {/* Premium Breadcrumb Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#0b0f19]/60 border border-blue-500/10 rounded-2xl p-4 backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveModule(null)}
                      className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all shadow-md group"
                    >
                      <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-0.5 transition-transform" />
                      <span>Ana Ekran</span>
                    </button>
                    <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-mono">Aktif Modül:</span>
                      <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/15 uppercase tracking-wide">
                        {activeModule === 'module-customer' && 'Müşteri Bilgi Yönetimi'}
                        {activeModule === 'module-training' && 'Eğitim Portalı'}
                        {activeModule === 'module-case' && 'Case Takip Sistemi'}
                        {activeModule === 'module-sql' && 'Sql & Nebim Rapor Sorguları'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono bg-[#0b0f19]/40 border border-blue-500/10 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>TAM EKRAN ODAKLANMA GÖRÜNÜMÜ</span>
                  </div>
                </div>

                {/* Render the single selected module */}
                <div className="w-full">
                  {activeModule === 'module-customer' && permissions[currentRole]?.customer && (
                    <div className="h-[850px] flex flex-col">
                      <CustomerModule
                        customers={customers}
                        setCustomers={setCustomers}
                        selectedCustomerId={selectedCustomerId}
                        setSelectedCustomerId={setSelectedCustomerId}
                        onShowToast={showToast}
                        imageUrl={crmIcon3d}
                      />
                    </div>
                  )}
                  {activeModule === 'module-training' && permissions[currentRole]?.training && (
                    <div className="h-[850px] flex flex-col">
                      <TrainingModule
                        videos={videos}
                        setVideos={setVideos}
                        onShowToast={showToast}
                        imageUrl={trainingIcon3d}
                      />
                    </div>
                  )}
                  {activeModule === 'module-case' && permissions[currentRole]?.case && (
                    <div className="h-[850px] flex flex-col">
                      <CaseModule
                        cases={cases}
                        setCases={setCases}
                        currentRole={currentRole}
                        onShowToast={showToast}
                        imageUrl={caseIcon3d}
                        customers={customers}
                        setCustomers={setCustomers}
                      />
                    </div>
                  )}
                  {activeModule === 'module-sql' && permissions[currentRole]?.sql && (
                    <div className="h-[850px] flex flex-col">
                      <AIQueryModule
                        onShowToast={showToast}
                        imageUrl={sqlIcon3d}
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* 3. Central Home Grid of 4 Modular Tiles */}
              <section className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-white font-display font-bold text-xl tracking-wide">Yönetim Modülleri</h3>
                  </div>
                  <span className="text-xs text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/15 font-semibold">
                    {[permissions[currentRole]?.customer, permissions[currentRole]?.training, permissions[currentRole]?.case, permissions[currentRole]?.sql].filter(Boolean).length} Modül Aktif
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Tile 1: Müşteri Bilgi Yönetimi */}
                  {permissions[currentRole]?.customer && (
                    <ModuleCard
                      id="tile-customer"
                      title="Müşteri Bilgi Yönetimi"
                      description="Ofis içi müşteri bilgilerini kolayca yönetin ve kaydedin."
                      icon={Users}
                      imageUrl={crmIcon3d}
                      badgeText={`${customers.length + 242} Müşteri`}
                      gradientClass="from-blue-600 to-indigo-500"
                      glowClass="glow-blue"
                      iconBgClass="bg-blue-600/15 border border-blue-500/30"
                      iconColorClass="text-blue-400"
                      onClick={() => setActiveModule('module-customer')}
                    />
                  )}

                  {/* Tile 2: Eğitim Portalı */}
                  {permissions[currentRole]?.training && (
                    <ModuleCard
                      id="tile-training"
                      title="Eğitim Portalı"
                      description="Ekran kayıtlı eğitimleri izleyin, analiz edin ve kendinizi geliştirin."
                      icon={Video}
                      imageUrl={trainingIcon3d}
                      badgeText={`${videos.length + 89} İçerik`}
                      gradientClass="from-purple-600 to-violet-500"
                      glowClass="glow-purple"
                      iconBgClass="bg-purple-600/15 border border-purple-500/30"
                      iconColorClass="text-purple-400"
                      onClick={() => setActiveModule('module-training')}
                    />
                  )}

                  {/* Tile 3: Case Takip Sistemi */}
                  {permissions[currentRole]?.case && (
                    <ModuleCard
                      id="tile-case"
                      title="Case Takip Sistemi"
                      description="Destek taleplerini oluşturun, takip edin ve yönetin."
                      icon={Briefcase}
                      imageUrl={caseIcon3d}
                      badgeText={`${cases.length + 33} Açık Case`}
                      gradientClass="from-green-600 to-emerald-500"
                      glowClass="glow-green"
                      iconBgClass="bg-green-600/15 border border-green-500/30"
                      iconColorClass="text-green-400"
                      onClick={() => setActiveModule('module-case')}
                    />
                  )}

                  {/* Tile 4: Sql & Nebim Rapor Sorguları */}
                  {permissions[currentRole]?.sql && (
                    <ModuleCard
                      id="tile-sql"
                      title="Sql & Nebim Rapor Sorguları"
                      description=""
                      icon={Database}
                      imageUrl={sqlIcon3d}
                      badgeText="12 Rapor"
                      gradientClass="from-orange-600 to-amber-500"
                      glowClass="glow-orange"
                      iconBgClass="bg-orange-600/15 border border-orange-500/30"
                      iconColorClass="text-orange-400"
                      onClick={() => setActiveModule('module-sql')}
                    />
                  )}
                </div>
              </section>
            </>
          )
          ) : activeTab === 'settings' ? (
            <SettingsModule 
              currentRole={currentRole}
              onShowToast={showToast}
              activeTheme={activeTheme}
              setActiveTheme={setActiveTheme}
              permissions={permissions}
              setPermissions={setPermissions}
              connectionCheckStatus={connectionCheckStatus}
              onRunConnectionCheck={runConnectionCheck}
              connectionLogs={connectionLogs}
            />
          ) : activeTab === 'favorites' ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <PortalActivityFeed onShowToast={showToast} />
            </div>
          ) : (
            /* Backup/Other Static tab views just in case */
            <div className="text-center p-12 glass-panel rounded-2xl max-w-md mx-auto space-y-3">
              <Shield className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
              <h4 className="text-white font-bold text-lg font-display">'{activeTab}' Ekranı Simülasyonu</h4>
              <p className="text-slate-400 text-xs">Bu sekme şablonu ana sürümde MyPortal işbirliği araçları kapsamında geliştirilmektedir. Lütfen modüllerin ve detay panellerinin tam uyumunu görmek için 'Ana Sayfa' sekmesini tıklayın.</p>
              <button 
                onClick={() => setActiveTab('home')}
                className="bg-blue-600 text-white text-xs px-4 py-2 rounded-xl"
              >
                Ana Sayfa'ya Dön
              </button>
            </div>
          )}

          {/* 6. High-end Footer matching the reference image */}
          <footer className="glass-panel border border-slate-900/60 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4 text-slate-400 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow shadow-blue-500/50"></span>
              <span className="font-semibold text-slate-300">Modern & Kullanıcı Dostu Arayüz</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow shadow-purple-500/50"></span>
              <span className="font-semibold text-slate-300">Tüm Cihazlarla Uyumlu</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow shadow-emerald-500/50"></span>
              <span className="font-semibold text-slate-300">Güvenli & Yetkilendirilmiş Erişim</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow shadow-amber-500/50"></span>
              <span className="font-semibold text-slate-300">Gerçek Zamanlı Bildirimler</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow shadow-rose-500/50"></span>
              <span className="font-semibold text-slate-300">Detaylı Raporlama & Analiz</span>
            </div>
          </footer>

        </div>

        {/* Global Toast Alert */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-350">
            <div className="bg-slate-950 border border-slate-800 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3">
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                toast.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 
                toast.type === 'error' ? 'bg-red-500/20 text-red-400' : 
                'bg-blue-500/20 text-blue-400'
              }`}>
                <CheckCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold leading-tight">{toast.message}</p>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
