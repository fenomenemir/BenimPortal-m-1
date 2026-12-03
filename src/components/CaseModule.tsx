import React, { useState } from 'react';
import { Case, Customer, UserRole, ConnectionProfile } from '../types';
import { 
  Search, Plus, Briefcase, CheckCircle, Clock, ArrowLeft, Send, 
  Paperclip, Download, ExternalLink, RefreshCw, Cpu, Database, 
  Award, ShieldCheck, Mail, AlertTriangle, Eye, User, Phone, 
  MapPin, Edit3, Save, X, Network, Key, Terminal, Laptop, HelpCircle, Trash2
} from 'lucide-react';

interface CaseModuleProps {
  cases: Case[];
  setCases: React.Dispatch<React.SetStateAction<Case[]>>;
  currentRole: UserRole;
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
  imageUrl?: string;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

export default function CaseModule({ 
  cases, 
  setCases, 
  currentRole, 
  onShowToast, 
  imageUrl,
  customers,
  setCustomers 
}: CaseModuleProps) {
  
  // Tab/Screen states
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('Tümü');
  
  // Form / Creation states
  const [showNewTicketModal, setShowNewTicketModal] = useState<boolean>(false);
  const [newTicketSubject, setNewTicketSubject] = useState<string>('');
  const [newTicketCustomer, setNewTicketCustomer] = useState<string>('Harput Holding A.Ş.');
  const [newTicketPriority, setNewTicketPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [newTicketDesc, setNewTicketDesc] = useState<string>('');
  const [newTicketRemote, setNewTicketRemote] = useState<string>('AnyDesk • 000 000 000');

  // Expert routing states
  const [expertRedirectCaseId, setExpertRedirectCaseId] = useState<string | null>(null);

  // Detail screen states
  const [activeDetailTab, setActiveDetailTab] = useState<'lisans' | 'iletisim' | 'diger'>('diger');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [emailReplyText, setEmailReplyText] = useState<string>('');
  
  // Interactive Simulation states
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [emailSendProgress, setEmailSendProgress] = useState<number>(0);
  const [isEditingCustomer, setIsEditingCustomer] = useState<boolean>(false);
  const [editedCustomerState, setEditedCustomerState] = useState<Customer | null>(null);

  // Connection Simulation states
  const [anydeskSession, setAnydeskSession] = useState<{ status: 'idle' | 'connecting' | 'connected' | 'error'; log: string[] }>({ status: 'idle', log: [] });
  const [vpnSession, setVpnSession] = useState<{ status: 'idle' | 'connecting' | 'connected' | 'error'; log: string[] }>({ status: 'idle', log: [] });
  const [sqlSession, setSqlSession] = useState<{ status: 'idle' | 'testing' | 'success' | 'error'; log: string[] }>({ status: 'idle', log: [] });

  // Multiple connection profile states
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [showConnForm, setShowConnForm] = useState<boolean>(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null); // null, 'new', or ID
  
  const [connTitle, setConnTitle] = useState<string>('');
  const [connDesc, setConnDesc] = useState<string>('');
  const [connContact, setConnContact] = useState<string>('');
  const [connType, setConnType] = useState<'VPN' | 'AnyDesk' | 'SQL' | 'RDP'>('VPN');
  
  const [connHost, setConnHost] = useState<string>('');
  const [connIp, setConnIp] = useState<string>('');
  const [connUser, setConnUser] = useState<string>('');
  const [connPass, setConnPass] = useState<string>('');
  const [connPort, setConnPort] = useState<string>('1433');
  const [connDbName, setConnDbName] = useState<string>('');
  const [connAnydeskId, setConnAnydeskId] = useState<string>('');

  // List of Personnel for direct assignment
  const supportPersonnel = ['Elif Yılmaz', 'Murat Başar', 'Hasan Demir', 'Can Özkan'];

  // List of Designated High-Level Experts
  const specializedExperts = [
    { name: 'Dr. Serkan Kaya', role: 'Performans & Veritabanı Uzmanı', spec: 'SQL, Log & Index Optimizasyonu' },
    { name: 'Aylin Bulut', role: 'Nebim V3 Entegrasyon Başuzmanı', spec: 'Lisanslama, API & Mağaza Entegrasyonları' },
    { name: 'Gökhan Şen', role: 'Network & Security Architect', spec: 'VPN, Firewall, Güvenli Erişim Altyapıları' }
  ];

  // Retrieve current active case
  const activeCase = cases.find(c => c.id === selectedCaseId);
  const linkedCustomer = activeCase ? customers.find(c => c.name === activeCase.customerName) : null;

  // Resolve multiple connection profiles with fallback for backward compatibility
  const fallbackConnections = linkedCustomer ? [
    ...(linkedCustomer.anydeskId ? [{
      id: 'conn-fallback-anydesk',
      title: 'AnyDesk Bağlantısı',
      description: 'Müşteri kayıtlarındaki varsayılan AnyDesk bilgisayarı.',
      contactPerson: (linkedCustomer.authorizedPerson || 'Sistem Yöneticisi') + ' - Yetkili',
      type: 'AnyDesk' as const,
      anydeskId: linkedCustomer.anydeskId,
      pass: linkedCustomer.anydeskPass
    }] : []),
    ...(linkedCustomer.vpnHost ? [{
      id: 'conn-fallback-vpn',
      title: 'VPN Ağ Geçidi',
      description: 'Müşteri kayıtlarındaki ana VPN erişim sunucusudur.',
      contactPerson: (linkedCustomer.authorizedPerson || 'Sistem Yöneticisi') + ' - Yetkili',
      type: 'VPN' as const,
      host: linkedCustomer.vpnHost,
      ip: linkedCustomer.vpnIp,
      user: linkedCustomer.vpnUser,
      pass: linkedCustomer.vpnPass
    }] : []),
    ...(linkedCustomer.sqlHost ? [{
      id: 'conn-fallback-sql',
      title: 'SQL Veritabanı',
      description: 'Müşteri kayıtlarındaki ana Nebim V3 SQL veritabanı.',
      contactPerson: (linkedCustomer.authorizedPerson || 'Sistem Yöneticisi') + ' - Yetkili',
      type: 'SQL' as const,
      host: linkedCustomer.sqlHost,
      dbName: linkedCustomer.sqlDb,
      user: linkedCustomer.sqlUser,
      pass: linkedCustomer.sqlPass,
      port: linkedCustomer.sqlPort || '1433'
    }] : [])
  ] : [];

  // Display only primary/fallback connections in the main ticker/sidebar
  const primaryConnectionsList: ConnectionProfile[] = fallbackConnections;
  
  // Custom extra connections (created using "Yeni Profil Ekle" button)
  const extraConnectionsList: ConnectionProfile[] = linkedCustomer?.connections || [];

  // Unified list for backward-compatibility lookup
  const connectionsList: ConnectionProfile[] = linkedCustomer ? [
    ...fallbackConnections,
    ...extraConnectionsList
  ] : [];

  const activeConnection: ConnectionProfile | null = primaryConnectionsList.find(c => c.id === selectedConnectionId) || primaryConnectionsList[0] || null;

  const anydeskConnections = connectionsList.filter(c => c.type === 'AnyDesk');
  const vpnConnections = connectionsList.filter(c => c.type === 'VPN');
  const sqlConnections = connectionsList.filter(c => c.type === 'SQL');
  const rdpConnections = connectionsList.filter(c => c.type === 'RDP');

  // Handler for claim ticket
  const handleClaimTicket = (caseId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        onShowToast(`'${caseId}' talebini üstünüze aldınız.`, 'success');
        return { ...c, assignedTo: 'Murat Başar', status: 'In Progress' }; // Assigns to logged user (simulated)
      }
      return c;
    }));
  };

  // Handler for custom assignment
  const handleAssignTicket = (caseId: string, assignee: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        onShowToast(`Talep '${assignee}' personeline yönlendirildi.`, 'info');
        return { ...c, assignedTo: assignee };
      }
      return c;
    }));
  };

  // Handler for priority change
  const handlePriorityChange = (caseId: string, priority: Case['priority']) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        onShowToast(`Talep önceliği '${priority}' olarak güncellendi.`, 'success');
        return { ...c, priority };
      }
      return c;
    }));
  };

  // Handler for "Uzmana Yönlendir"
  const triggerExpertRouting = (caseId: string) => {
    setExpertRedirectCaseId(caseId);
  };

  const handleRouteToExpert = (expertName: string) => {
    if (!expertRedirectCaseId) return;
    setCases(prev => prev.map(c => {
      if (c.id === expertRedirectCaseId) {
        onShowToast(`Talep üst düzey uzman '${expertName}' kişisine başarıyla yönlendirildi.`, 'success');
        return { 
          ...c, 
          assignedTo: `Uzak Uzman: ${expertName}`,
          status: 'In Progress'
        };
      }
      return c;
    }));
    setExpertRedirectCaseId(null);
  };

  // Create customized new ticket (simulation of email incoming or portal ticket)
  const handleCreateNewTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim()) {
      onShowToast('Lütfen talep başlığını girin.', 'error');
      return;
    }

    const newId = `CAS-2026-${6100 + cases.length + 1}`;
    const freshCase: Case = {
      id: newId,
      customerName: newTicketCustomer,
      issue: newTicketSubject,
      status: 'New',
      priority: newTicketPriority,
      connectionType: newTicketRemote.includes('VPN') ? 'VPN' : 'AnyDesk',
      createdAt: 'Şimdi (Portal)',
      remoteInfo: newTicketRemote,
      description: newTicketDesc || 'Müşteri destek portalından veya sistem email adresinden oluşturulmuş talep içeriğidir.',
      files: [
        { name: 'destek_dokumani.pdf', size: '420 KB', date: '25.06.2026', type: 'PDF' }
      ],
      replies: [
        { id: 'rep-init', sender: `${newTicketCustomer} Yetkilisi`, senderRole: 'Customer', content: newTicketDesc || 'Yeni destek kaydı açıldı.', time: 'Şimdi' }
      ]
    };

    setCases(prev => [freshCase, ...prev]);
    setShowNewTicketModal(false);
    setNewTicketSubject('');
    setNewTicketDesc('');
    onShowToast(`'${newId}' numaralı destek talebi başarıyla oluşturuldu.`, 'success');
  };

  // Send interactive email response back to customer
  const handleSendEmailReply = () => {
    if (!emailReplyText.trim() || !activeCase) {
      onShowToast('Lütfen yanıt içeriğini yazın.', 'error');
      return;
    }

    setIsSendingEmail(true);
    setEmailSendProgress(10);

    const interval = setInterval(() => {
      setEmailSendProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          // Complete sending email
          setCases(prevCases => prevCases.map(c => {
            if (c.id === activeCase.id) {
              const updatedReplies = c.replies ? [...c.replies] : [];
              updatedReplies.push({
                id: `rep-reply-${Date.now()}`,
                sender: 'Destek Operatörü (MyPortal)',
                senderRole: 'Support',
                content: emailReplyText,
                time: 'Şimdi (E-posta ile gönderildi)'
              });
              return { 
                ...c, 
                status: 'Resolved',
                replies: updatedReplies
              };
            }
            return c;
          }));

          setIsSendingEmail(false);
          setEmailReplyText('');
          onShowToast(`Yanıt müşteriye mail olarak iletildi ve talep çözüldü!`, 'success');
          return 0;
        }
        return prev + 30;
      });
    }, 250);
  };

  // Simulate remote connection AnyDesk
  const startAnydeskSimulation = (id: string, contactPerson: string) => {
    setAnydeskSession({ status: 'connecting', log: ['AnyDesk API protokolü başlatılıyor...', 'Hedef ID sorgulanıyor: ' + id] });
    onShowToast('AnyDesk canlı uzak masaüstü bağlantısı başlatılıyor...', 'info');

    setTimeout(() => {
      setAnydeskSession(prev => ({
        ...prev,
        log: [...prev.log, `IP yönlendirmeleri tamamlandı.`, `İstemci onay isteği gönderildi (Müşteri: ${contactPerson})...`]
      }));
    }, 600);

    setTimeout(() => {
      setAnydeskSession(prev => ({
        status: 'connected',
        log: [...prev.log, 'Uzak istemci oturumu kabul etti!', 'CANLI BAĞLANTI AKTİF - PORTALDAN ÇIKMADAN BAĞLANILDI.']
      }));
      onShowToast(`AnyDesk oturumu başarıyla açıldı. ${contactPerson} bilgisayarı yönetiliyor.`, 'success');
    }, 1200);
  };

  // Simulate remote connection VPN
  const startVpnSimulation = (host: string, ip: string) => {
    setVpnSession({ status: 'connecting', log: ['Fortinet/SSTP VPN istemcisi yükleniyor...', `Sunucu aranıyor: ${host} (${ip})`] });
    onShowToast('VPN Güvenli Tünel Bağlantısı kuruluyor...', 'info');

    setTimeout(() => {
      setVpnSession(prev => ({
        ...prev,
        log: [...prev.log, 'Lokal kimlik bilgileri doğrulandı. IPSEC el sıkışması yapılıyor...']
      }));
    }, 700);

    setTimeout(() => {
      setVpnSession(prev => ({
        status: 'connected',
        log: [...prev.log, 'VPN Tüneli başarıyla oluşturuldu. Statik yönlendirmeler aktif.', `Bağlantı Başarılı!`]
      }));
      onShowToast(`VPN tüneli başarıyla kuruldu. Yerel alt ağ (${ip}) artık erişilebilir.`, 'success');
    }, 1400);
  };

  // Test SQL connection and query live
  const startSqlConnectionTest = (host: string, db: string) => {
    setSqlSession({ status: 'testing', log: [`TCP/IP soketi açılıyor: ${host}:1433...`, 'SQL Server handshake yapılıyor...'] });
    onShowToast('Veritabanı bağlantı testi yapılıyor...', 'info');

    setTimeout(() => {
      setSqlSession(prev => ({
        ...prev,
        log: [...prev.log, 'Nebim V3 lisans tablosu kontrol ediliyor...', `Bağlantı kuruldu: DB [${db}]`]
      }));
    }, 600);

    setTimeout(() => {
      setSqlSession(prev => ({
        status: 'success',
        log: [...prev.log, 'SELECT TOP 1 @@VERSION - OK.', 'Sistem Entegrasyon Durumu: MÜKEMMEL.']
      }));
      onShowToast('SQL bağlantısı başarıyla test edildi. Tablolar aktif.', 'success');
    }, 1200);
  };

  // Customer Edit persistence
  const handleStartEditingCustomer = () => {
    if (linkedCustomer) {
      setEditedCustomerState({ ...linkedCustomer });
      setIsEditingCustomer(true);
    }
  };

  const handleSaveCustomerEdits = () => {
    if (!editedCustomerState) return;
    setCustomers(prev => prev.map(c => c.id === editedCustomerState.id ? editedCustomerState : c));
    setIsEditingCustomer(false);
    onShowToast('Müşteri bağlantı ve lisans bilgileri başarıyla güncellendi.', 'success');
  };

  // Open Add Connection Profile Form
  const handleOpenAddConnForm = () => {
    setEditingProfileId('new');
    setConnTitle('');
    setConnDesc('');
    setConnContact(linkedCustomer?.authorizedPerson || '');
    setConnType('VPN');
    setConnHost('');
    setConnIp('');
    setConnUser('');
    setConnPass('');
    setConnPort('1433');
    setConnDbName('');
    setConnAnydeskId('');
    setShowConnForm(true);
  };

  // Open Edit Connection Profile Form
  const handleOpenEditConnForm = (p: any) => {
    setEditingProfileId(p.id);
    setConnTitle(p.title || '');
    setConnDesc(p.description || '');
    setConnContact(p.contactPerson || '');
    setConnType(p.type || 'VPN');
    setConnHost(p.host || '');
    setConnIp(p.ip || '');
    setConnUser(p.user || '');
    setConnPass(p.pass || '');
    setConnPort(p.port || '1433');
    setConnDbName(p.dbName || '');
    setConnAnydeskId(p.anydeskId || '');
    setShowConnForm(true);
  };

  // Save Connection Profile
  const handleSaveConnProfile = () => {
    if (!linkedCustomer) return;
    if (!connTitle.trim()) {
      onShowToast('Lütfen bağlantı için bir başlık (unvan) girin.', 'error');
      return;
    }

    const newProfile = {
      id: editingProfileId === 'new' ? `conn-${Date.now()}` : editingProfileId!,
      title: connTitle,
      description: connDesc,
      contactPerson: connContact,
      type: connType,
      host: connHost,
      ip: connIp,
      user: connUser,
      pass: connPass,
      port: connPort,
      dbName: connDbName,
      anydeskId: connAnydeskId
    };

    let updatedConnections = [...(linkedCustomer.connections || [])];
    if (editingProfileId === 'new') {
      updatedConnections.push(newProfile);
    } else {
      updatedConnections = updatedConnections.map(c => c.id === editingProfileId ? newProfile : c);
    }

    const updatedCustomer = {
      ...linkedCustomer,
      connections: updatedConnections
    };

    setCustomers(prev => prev.map(c => c.id === linkedCustomer.id ? updatedCustomer : c));
    setShowConnForm(false);
    setEditingProfileId(null);
    setSelectedConnectionId(newProfile.id);
    onShowToast(`'${connTitle}' bağlantı profili başarıyla kaydedildi.`, 'success');
  };

  // Delete Connection Profile
  const handleDeleteConnProfile = (profileId: string, profileTitle: string) => {
    if (!linkedCustomer) return;
    
    const updatedConnections = (linkedCustomer.connections || []).filter(c => c.id !== profileId);
    const updatedCustomer = {
      ...linkedCustomer,
      connections: updatedConnections
    };

    setCustomers(prev => prev.map(c => c.id === linkedCustomer.id ? updatedCustomer : c));
    if (selectedConnectionId === profileId) {
      setSelectedConnectionId(null);
    }
    onShowToast(`'${profileTitle}' bağlantı profili silindi.`, 'info');
  };

  return (
    <div className="bg-[#0b0f19]/80 backdrop-blur-md rounded-2xl border border-blue-500/20 overflow-hidden font-sans shadow-2xl flex flex-col h-full w-full" id="module-case">
      {/* 1. Main Table / List View */}
      {!selectedCaseId && (
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Banner Title Area matching reference image */}
          <div className="p-6 bg-gradient-to-r from-[#0b0f19] to-slate-950 border-b border-blue-500/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                <span className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-400">
                  <Briefcase className="w-5 h-5" />
                </span>
                Destek Talep Portalı
              </h2>
            </div>
            
            <button
              onClick={() => setShowNewTicketModal(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:translate-y-0.5 transition-all flex items-center gap-2 border border-blue-400/20"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Destek Talebi Aç</span>
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Live Synchronizer Banner */}
            <div className="bg-[#0f172a]/60 border border-emerald-500/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-emerald-400 tracking-wider uppercase font-mono">
                    Canlı E-posta Entegrasyonu Aktif
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-slate-900/60 border border-slate-800 px-2.5 py-1 rounded-lg self-start sm:self-auto">
                <RefreshCw className="w-3 h-3 text-emerald-400 animate-spin" />
                <span>Son E-posta kontrolü: 1 dk önce</span>
              </div>
            </div>

            {/* Custom Support Grid Panel Card matching image exactly */}
            <div className="bg-[#080c14]/90 rounded-2xl border border-blue-500/10 shadow-2xl overflow-hidden">
              
              {/* Card Sub-Header bar */}
              <div className="px-5 py-4 bg-[#0a0f1d] border-b border-blue-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    Aktif ERP ve Yazılım Destek Talepleri
                  </h3>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto">
                  {/* Status Dropdown Filter */}
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-slate-400 text-[10px] uppercase font-semibold">Durum Filtresi:</span>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="bg-[#0b0f19] border border-blue-500/20 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                    >
                      <option value="Tümü">Tümü</option>
                      <option value="New">Yeni / Bekleyen</option>
                      <option value="In Progress">İşlemde / Devam Eden</option>
                      <option value="Resolved">Çözüldü / Tamamlandı</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => { setFilterStatus('Tümü'); onShowToast('Tüm talepler listeleniyor.', 'info'); }}
                    className="text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap font-mono"
                  >
                    Tüm Talepleri Listele →
                  </button>
                </div>
              </div>

              {/* Redesigned responsive table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#080d17] border-b border-slate-900/80 text-[10px] text-slate-400 font-bold tracking-wider uppercase">
                      <th className="py-4.5 px-5 font-mono">TALEP NO</th>
                      <th className="py-4.5 px-4">MÜŞTERI CARI KURUM</th>
                      <th className="py-4.5 px-4">TALEP BAŞLIĞI / KONU</th>
                      <th className="py-4.5 px-4 text-center">ÖNCELIK</th>
                      <th className="py-4.5 px-4">TALEP SORUMLUSU</th>
                      <th className="py-4.5 px-5 text-right">İŞLEMLER</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-300">
                    {cases
                      .filter(c => {
                        if (filterStatus === 'Tümü') return true;
                        return c.status === filterStatus;
                      })
                      .map((c) => {
                        return (
                          <tr key={c.id} className="hover:bg-blue-500/[0.02] transition-colors">
                            {/* TALEP NO */}
                            <td className="py-4 px-5">
                              <span 
                                onClick={() => setSelectedCaseId(c.id)}
                                className="text-blue-400 hover:text-blue-300 font-mono font-bold hover:underline cursor-pointer tracking-wider text-[11px] bg-blue-500/5 border border-blue-500/10 px-2 py-1 rounded"
                              >
                                {c.id}
                              </span>
                            </td>

                            {/* MÜŞTERİ CARİ KURUM */}
                            <td className="py-4 px-4 font-bold text-slate-200 text-xs">
                              {c.customerName}
                            </td>

                            {/* TALEP BAŞLIĞI / KONU + REMOTE CONNECTION PILL */}
                            <td className="py-4 px-4 max-w-xs sm:max-w-sm">
                              <div className="space-y-1.5">
                                <p className="text-xs font-semibold text-slate-200 line-clamp-1">
                                  {c.issue}
                                </p>
                                {/* Connection Pill Underneath */}
                                {c.remoteInfo && (
                                  <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-slate-300 bg-slate-950 border border-slate-800/80 px-2 py-0.5 rounded">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    <span>{c.remoteInfo}</span>
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* ÖNCELİK DROPDOWN */}
                            <td className="py-4 px-4 text-center">
                              <select
                                value={c.priority}
                                onChange={(e) => handlePriorityChange(c.id, e.target.value as Case['priority'])}
                                className={`text-[10px] font-bold rounded-lg border px-2 py-1.5 focus:outline-none cursor-pointer transition-colors ${
                                  c.priority === 'Critical' ? 'bg-red-500/15 border-red-500/30 text-red-400' :
                                  c.priority === 'High' ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' :
                                  c.priority === 'Medium' ? 'bg-blue-500/15 border-blue-500/30 text-blue-400' :
                                  'bg-slate-500/15 border-slate-500/30 text-slate-400'
                                }`}
                              >
                                <option value="Critical" className="bg-[#0b0f19]">🔴 Kritik</option>
                                <option value="High" className="bg-[#0b0f19]">🟠 Yüksek</option>
                                <option value="Medium" className="bg-[#0b0f19]">🔵 Normal</option>
                                <option value="Low" className="bg-[#0b0f19]">💻 Düşük</option>
                              </select>
                            </td>

                            {/* TALEP SORUMLUSU DROPDOWN */}
                            <td className="py-4 px-4">
                              <select
                                value={c.assignedTo || ''}
                                onChange={(e) => handleAssignTicket(c.id, e.target.value)}
                                className="bg-[#0b0f19]/80 border border-slate-800 text-[11px] text-slate-200 rounded-lg px-2 py-1 focus:outline-none cursor-pointer hover:border-slate-700 transition-colors"
                              >
                                <option value="" className="bg-[#0b0f19] text-slate-500">Atanmadı (Bekliyor)</option>
                                {supportPersonnel.map(person => (
                                  <option key={person} value={person} className="bg-[#0b0f19]">{person}</option>
                                ))}
                                {c.assignedTo && !supportPersonnel.includes(c.assignedTo) && (
                                  <option value={c.assignedTo} className="bg-[#0b0f19]">{c.assignedTo}</option>
                                )}
                              </select>
                            </td>

                            {/* ACTION BUTTONS MATCHING THE MOCKUP IMAGE */}
                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex gap-2">
                                {/* Uzmana Yönlendir Button */}
                                <button
                                  onClick={() => triggerExpertRouting(c.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 hover:border-purple-500/40 text-[10px] font-bold text-purple-300 transition-all flex items-center gap-1 active:scale-95"
                                >
                                  <span>▲ Uzmana Yönlendir</span>
                                </button>
                                {/* Talebe Git Button */}
                                <button
                                  onClick={() => setSelectedCaseId(c.id)}
                                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white transition-all shadow-md active:scale-95"
                                >
                                  Talebe Git
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    {cases.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-slate-500 text-xs font-mono">
                          Herhangi bir destek talebi bulunamadı.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Interactive "Talebe Git" Case Detail View */}
      {selectedCaseId && activeCase && (
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto bg-slate-950/20">
          
          {/* Header Navigation breadcrumb area */}
          <div className="px-6 py-4 bg-gradient-to-r from-[#0b0f19] to-slate-950 border-b border-blue-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setSelectedCaseId(null);
                  setIsEditingCustomer(false);
                  setAnydeskSession({ status: 'idle', log: [] });
                  setVpnSession({ status: 'idle', log: [] });
                  setSqlSession({ status: 'idle', log: [] });
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Portala Geri Dön</span>
              </button>
              <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-500/5 border border-blue-500/15 px-2 py-0.5 rounded uppercase">
                    {activeCase.id}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">•</span>
                  <span className="text-xs font-bold text-slate-200">
                    {activeCase.customerName}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                <span>BAĞLANTI & LİSANS ENTEGRE ÇALIŞMA ALANI</span>
              </span>
            </div>
          </div>

          {/* Core Grid: Left 65% Main detail space, Right 35% Customer info & connections */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto">
            
            {/* Left 65% Column: Original request details, attachments, email responses */}
            <div className="lg:col-span-8 p-6 space-y-6 border-r border-slate-900 overflow-y-auto h-full">
              
              {/* Ticket Details Box */}
              <div className="bg-[#080d17]/90 rounded-2xl border border-blue-500/10 p-5 space-y-4 shadow-xl">
                <div className="flex justify-between items-start border-b border-slate-900/80 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Talep Başlığı / Konu</span>
                    <h3 className="text-base font-bold text-white mt-1">
                      {activeCase.issue}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] text-slate-500 font-mono">{activeCase.createdAt}</span>
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                      activeCase.priority === 'Critical' ? 'bg-red-500/20 border border-red-500/30 text-red-400' :
                      activeCase.priority === 'High' ? 'bg-amber-500/20 border border-amber-500/30 text-amber-400' :
                      'bg-blue-500/20 border border-blue-500/30 text-blue-400'
                    }`}>
                      Öncelik: {activeCase.priority === 'Critical' ? 'Kritik' : activeCase.priority === 'High' ? 'Yüksek' : 'Normal'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Yönlendirilen İçerik (E-posta Detayı)</span>
                  <div className="bg-[#0b101c] rounded-xl p-4 border border-blue-500/5 text-slate-200 text-xs leading-relaxed font-sans whitespace-pre-line shadow-inner">
                    {activeCase.description || 'E-posta içerik gövdesi yükleniyor...'}
                  </div>
                </div>

                {/* Shared Documents/Files */}
                {activeCase.files && activeCase.files.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider flex items-center gap-1">
                      <Paperclip className="w-3 h-3 text-blue-400" />
                      <span>E-Posta Ekleri & Paylaşılan Evraklar ({activeCase.files.length})</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeCase.files.map((file, idx) => (
                        <div 
                          key={idx} 
                          className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between transition-all group"
                        >
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                              <Database className="w-4 h-4" />
                            </div>
                            <div className="overflow-hidden">
                              <p className="text-xs font-bold text-slate-200 truncate group-hover:text-blue-400 transition-colors">
                                {file.name}
                              </p>
                              <span className="text-[9px] text-slate-500 font-mono">{file.size} • {file.date}</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => onShowToast(`'${file.name}' dosyası indiriliyor...`, 'success')}
                            className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white transition-colors"
                            title="Dosyayı İndir"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Message Reply area simulating direct email to client */}
              <div className="bg-[#080d17]/90 rounded-2xl border border-blue-500/10 p-5 space-y-4 shadow-xl">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Müşteriye Yanıt Gönder (Mail Entegrasyonu)</h4>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Yanıtınız müşterinin e-posta adresine iletilecektir.</span>
                </div>

                {/* Reply Editor */}
                <div className="space-y-3">
                  <textarea
                    value={emailReplyText}
                    onChange={(e) => setEmailReplyText(e.target.value)}
                    placeholder="Müşteriye iletilecek teknik çözüm detaylarını yazın..."
                    className="w-full h-32 bg-[#0b0f19] border border-blue-500/15 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none transition-all resize-none shadow-inner"
                  />

                  {isSendingEmail && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-mono text-blue-400">
                        <span>Güvenli SMTP Üzerinden Mail Gönderiliyor...</span>
                        <span>{emailSendProgress}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 transition-all duration-300"
                          style={{ width: `${emailSendProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-1.5">
                    <button
                      onClick={() => setEmailReplyText(`Merhaba,

Talebiniz alınmış ve mühendislerimiz tarafından incelenmiştir.
Uzak bağlantı kurularak ${activeCase.issue} çözüme kavuşturulmuştur.

Yaptığımız işlemler:
1. SQL Server bağlantı logları temizlendi.
2. Servisler restart edildi ve testler başarıyla tamamlandı.

Sisteminizi kontrol etmenizi rica ederiz.`)}
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-200 font-mono transition-colors border border-slate-800 px-2.5 py-1.5 rounded-lg"
                    >
                      Hazır Şablon Ekle
                    </button>

                    <button
                      onClick={handleSendEmailReply}
                      disabled={isSendingEmail}
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wide shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Yanıtı Mail Olarak Gönder ve Çözüldü Yap</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* History / Discussion logs */}
              {activeCase.replies && activeCase.replies.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Yazışma Geçmişi ({activeCase.replies.length})</h4>
                  <div className="space-y-3">
                    {activeCase.replies.map((reply) => (
                      <div 
                        key={reply.id} 
                        className={`p-4 rounded-xl border text-xs leading-relaxed space-y-2 shadow ${
                          reply.senderRole === 'Support' 
                            ? 'bg-blue-500/[0.03] border-blue-500/10 ml-6' 
                            : 'bg-slate-900/40 border-slate-900/80 mr-6'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] font-semibold">
                          <span className={reply.senderRole === 'Support' ? 'text-blue-400' : 'text-slate-300'}>
                            {reply.sender}
                          </span>
                          <span className="text-slate-500 font-mono">{reply.time}</span>
                        </div>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 35% Column: Dynamic Customer Information & Rich connection widgets */}
            <div className="lg:col-span-4 bg-[#0a0f1d] border-l border-blue-500/15 p-6 space-y-6 overflow-y-auto h-full shadow-2xl">
              
              {/* Linked Customer Profile Header */}
              <div className="bg-[#111827] rounded-2xl border border-blue-500/20 p-5 space-y-3 shadow-xl">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs text-blue-400 uppercase font-mono tracking-wider block font-bold">Müşteri Tanımı</span>
                    <h4 className="text-base font-extrabold text-white mt-1.5 tracking-tight">
                      {activeCase.customerName}
                    </h4>
                  </div>
                  <button
                    onClick={handleStartEditingCustomer}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white hover:text-blue-400 transition-colors flex items-center gap-1.5 font-bold shadow-md"
                    title="Müşteri Cari Bilgilerini Düzenle"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span className="text-xs">Müşteriyi Düzenle</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-white bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-mono font-bold text-slate-300">Kayıt: {linkedCustomer?.registrationDate || '12.01.2023'}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-emerald-400 font-bold">Sözleşme Aktif</span>
                </div>
              </div>

              {/* CONNECTION PROFILES LIST SECTION */}
              <div className="space-y-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <h3 className="text-sm font-extrabold text-white uppercase font-mono tracking-wide flex items-center gap-2">
                    <Network className="w-4 h-4 text-blue-400" />
                    <span>Bağlantı Profilleri ({primaryConnectionsList.length})</span>
                  </h3>
                  
                  <button
                    onClick={handleOpenAddConnForm}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow-md transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Yeni Ekle</span>
                  </button>
                </div>

                {/* CONNECTION PROFILE CREATOR/EDITOR INLINE FORM */}
                {showConnForm && (
                  <div className="p-4 bg-slate-900 border-2 border-blue-500 rounded-xl space-y-4 animate-in slide-in-from-top-2 shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="text-xs font-extrabold text-amber-400 uppercase font-mono tracking-wider">
                        {editingProfileId === 'new' ? 'Yeni Bağlantı Profili' : 'Bağlantı Profilini Düzenle'}
                      </span>
                      <button 
                        onClick={() => setShowConnForm(false)} 
                        className="text-slate-400 hover:text-white font-bold"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="space-y-1">
                        <label className="text-xs text-slate-300 font-bold block">Profil Başlığı / Ünvan *</label>
                        <input
                          type="text"
                          placeholder="Örn: Karaköy Depo VPN veya Merkez SQL Server"
                          value={connTitle}
                          onChange={(e) => setConnTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-slate-300 font-bold block">Açıklama *</label>
                        <input
                          type="text"
                          placeholder="Örn: Muhasebe sunucusuna erişim sağlar"
                          value={connDesc}
                          onChange={(e) => setConnDesc(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-bold block">İlgili Kişi & Ünvan</label>
                          <input
                            type="text"
                            placeholder="Örn: Ahmet Bey - Muhasebe Müdürü"
                            value={connContact}
                            onChange={(e) => setConnContact(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-slate-300 font-bold block">Bağlantı Tipi</label>
                          <select
                            value={connType}
                            onChange={(e) => setConnType(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                          >
                            <option value="VPN">VPN</option>
                            <option value="AnyDesk">AnyDesk</option>
                            <option value="SQL">SQL Server</option>
                            <option value="RDP">RDP (Uzak Masaüstü)</option>
                          </select>
                        </div>
                      </div>

                      {/* Dynamic Inputs Based on Connection Type */}
                      <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-3">
                        {connType === 'VPN' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">VPN SUNUCU HOST</label>
                                <input
                                  type="text"
                                  value={connHost}
                                  onChange={(e) => setConnHost(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">VPN GATEWAY IP</label>
                                <input
                                  type="text"
                                  value={connIp}
                                  onChange={(e) => setConnIp(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">VPN KULLANICI</label>
                                <input
                                  type="text"
                                  value={connUser}
                                  onChange={(e) => setConnUser(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">VPN ŞİFRE</label>
                                <input
                                  type="text"
                                  value={connPass}
                                  onChange={(e) => setConnPass(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {connType === 'AnyDesk' && (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-400 block font-mono">ANYDESK ID</label>
                              <input
                                type="text"
                                value={connAnydeskId}
                                onChange={(e) => setConnAnydeskId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-400 block font-mono">ŞİFRE</label>
                              <input
                                type="text"
                                value={connPass}
                                onChange={(e) => setConnPass(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white text-xs font-mono"
                              />
                            </div>
                          </div>
                        )}

                        {connType === 'SQL' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              <div className="col-span-2">
                                <label className="text-[10px] text-slate-400 block font-mono">SQL HOST IP</label>
                                <input
                                  type="text"
                                  value={connHost}
                                  onChange={(e) => setConnHost(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">PORT</label>
                                <input
                                  type="text"
                                  value={connPort}
                                  onChange={(e) => setConnPort(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">DATABASE</label>
                                <input
                                  type="text"
                                  value={connDbName}
                                  onChange={(e) => setConnDbName(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">SQL USER</label>
                                <input
                                  type="text"
                                  value={connUser}
                                  onChange={(e) => setConnUser(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">SQL PASS</label>
                                <input
                                  type="text"
                                  value={connPass}
                                  onChange={(e) => setConnPass(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {connType === 'RDP' && (
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-mono">SUNUCU ADRESİ / HOST / IP</label>
                              <input
                                type="text"
                                value={connHost}
                                onChange={(e) => setConnHost(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">RDP KULLANICI ADI</label>
                                <input
                                  type="text"
                                  value={connUser}
                                  onChange={(e) => setConnUser(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block font-mono">RDP ŞİFRESİ</label>
                                <input
                                  type="text"
                                  value={connPass}
                                  onChange={(e) => setConnPass(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => setShowConnForm(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold"
                      >
                        Vazgeç
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveConnProfile}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/10"
                      >
                        Profili Kaydet
                      </button>
                    </div>
                  </div>
                )}

                {/* CONNECTION PROFILES TICKER LIST */}
                <div className="space-y-3">
                  {primaryConnectionsList.map((conn) => {
                    const isSelected = activeConnection?.id === conn.id;
                    return (
                      <div
                        key={conn.id}
                        onClick={() => setSelectedConnectionId(conn.id)}
                        className={`p-4 rounded-xl border text-xs cursor-pointer transition-all shadow-md relative group flex flex-col justify-between ${
                          isSelected 
                            ? 'bg-slate-900 border-blue-500 shadow-blue-500/10 ring-1 ring-blue-500/30' 
                            : 'bg-[#151c2c] border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                        }`}
                      >
                        {/* Selector indicator */}
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`w-3 h-3 rounded-full flex items-center justify-center border ${
                              isSelected ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-700'
                            }`}>
                              {isSelected && <span className="w-1.5 h-1.5 bg-white rounded-full"></span>}
                            </span>
                            <span className="text-sm font-extrabold text-white tracking-wide">
                              {conn.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            {/* Type badges */}
                            {conn.type === 'VPN' && (
                              <span className="bg-blue-600 text-white font-mono uppercase font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-blue-400 shadow-sm">
                                VPN
                              </span>
                            )}
                            {conn.type === 'AnyDesk' && (
                              <span className="bg-rose-600 text-white font-mono uppercase font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-rose-400 shadow-sm">
                                AnyDesk
                              </span>
                            )}
                            {conn.type === 'SQL' && (
                              <span className="bg-purple-600 text-white font-mono uppercase font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-purple-400 shadow-sm">
                                SQL
                              </span>
                            )}
                            {conn.type === 'RDP' && (
                              <span className="bg-indigo-600 text-white font-mono uppercase font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-indigo-400 shadow-sm">
                                RDP
                              </span>
                            )}

                            {/* Inline edit and delete buttons */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEditConnForm(conn);
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                              title="Profili Düzenle"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {conn.id !== 'conn-fallback-vpn' && conn.id !== 'conn-fallback-anydesk' && conn.id !== 'conn-fallback-sql' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteConnProfile(conn.id, conn.title);
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                                title="Profili Sil"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Description - Net, readable, big text */}
                        <p className="text-slate-200 font-medium font-sans text-xs leading-normal mt-2">
                          {conn.description}
                        </p>

                        {/* Contact Person & Unvan */}
                        {conn.contactPerson && (
                          <div className="mt-2 text-xs text-amber-300 font-mono font-bold flex items-center gap-1">
                            <span className="text-slate-400 font-bold font-sans">İrtibat:</span>
                            <span>{conn.contactPerson}</span>
                          </div>
                        )}

                        {/* Quick credential peek */}
                        <div className="mt-2.5 p-2 bg-slate-950/80 border border-slate-800/80 rounded-lg text-[11px] font-mono text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                          {conn.type === 'VPN' && (
                            <>
                              <span>Host: <b className="text-white">{conn.host || '-'}</b></span>
                              <span>IP: <b className="text-white">{conn.ip || '-'}</b></span>
                              <span>User: <b className="text-white">{conn.user || '-'}</b></span>
                            </>
                          )}
                          {conn.type === 'AnyDesk' && (
                            <>
                              <span>ID: <b className="text-white">{conn.anydeskId || '-'}</b></span>
                              <span>Sifre: <b className="text-white">{conn.pass || '-'}</b></span>
                            </>
                          )}
                          {conn.type === 'SQL' && (
                            <>
                              <span>SQL IP: <b className="text-white">{conn.host || '-'}</b></span>
                              <span>DB: <b className="text-white">{conn.dbName || '-'}</b></span>
                              <span>User: <b className="text-white">{conn.user || '-'}</b></span>
                            </>
                          )}
                          {conn.type === 'RDP' && (
                            <>
                              <span>Host: <b className="text-white">{conn.host || '-'}</b></span>
                              <span>User: <b className="text-white">{conn.user || '-'}</b></span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* DYNAMIC ACTIVE CONNECTION INTERACTIVE LAUNCHER WIDGET */}
              {activeConnection ? (
                <div className="bg-[#111827] rounded-2xl border-2 border-blue-500/30 p-5 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="text-xs text-slate-300 font-mono font-bold uppercase tracking-wider">Aktif Profil İşlem Alanı</span>
                    <span className="text-xs font-extrabold text-blue-400">{activeConnection.title}</span>
                  </div>

                  {/* AnyDesk Launcher */}
                  {activeConnection.type === 'AnyDesk' && (
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          if (activeConnection.anydeskId) {
                            startAnydeskSimulation(activeConnection.anydeskId, activeConnection.contactPerson || linkedCustomer?.authorizedPerson || 'Müşteri');
                          } else {
                            onShowToast('Bu bağlantı profilinin AnyDesk ID bilgisi girilmemiş.', 'error');
                          }
                        }}
                        className="w-full relative bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white p-4.5 rounded-xl flex items-center justify-between transition-all shadow-[0_4px_0_0_#991b1b] active:translate-y-0.5 active:shadow-none group border border-red-500/20"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 rounded-xl bg-white/15 text-white shrink-0 shadow-inner">
                            <Laptop className="w-5.5 h-5.5 animate-pulse" />
                          </div>
                          <div className="text-left">
                            <span className="text-[10px] text-red-100/90 font-mono tracking-widest uppercase block font-bold">Uzak Masaüstü Bağlan</span>
                            <h4 className="text-sm font-extrabold text-white tracking-wide">
                              AnyDesk Oturumunu Başlat
                            </h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-950/50 border border-white/20 px-3 py-2 rounded-xl font-mono text-xs font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>ID: {activeConnection.anydeskId || '000 000 000'}</span>
                        </div>
                      </button>

                      {/* DIRECT CONNECT: Opens installed AnyDesk directly on PC! */}
                      {activeConnection.anydeskId && (
                        <a
                          href={`anydesk:${activeConnection.anydeskId}`}
                          onClick={() => {
                            onShowToast(`Bilgisayarınızda yüklü olan AnyDesk uygulaması başlatılıyor (ID: ${activeConnection.anydeskId})...`, 'success');
                            startAnydeskSimulation(activeConnection.anydeskId, activeConnection.contactPerson || 'Müşteri');
                          }}
                          className="w-full bg-slate-950 hover:bg-slate-900 border border-rose-500/30 text-rose-400 p-4 rounded-xl flex items-center justify-between transition-all hover:scale-[1.01] active:scale-95 text-xs font-mono font-bold shadow-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                              <ExternalLink className="w-4.5 h-4.5 animate-bounce" />
                            </div>
                            <div className="text-left">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Giriş Yapmadan Portaldan Direkt Bağlan</span>
                              <span className="text-white font-extrabold text-xs">Uygulama ile Direkt Bağlan ⚡</span>
                            </div>
                          </div>
                          <span className="bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[10px] px-2.5 py-1 rounded-md font-extrabold uppercase tracking-wider">BAĞLAN</span>
                        </a>
                      )}

                      {/* AnyDesk Logs simulation if active */}
                      {anydeskSession.status !== 'idle' && (
                        <div className="bg-[#0b0606] border-2 border-red-500/30 rounded-xl p-4.5 font-mono text-xs text-red-100 space-y-1.5 shadow-lg">
                          <div className="flex justify-between items-center text-xs text-red-400 font-extrabold border-b border-red-900/40 pb-2 mb-2">
                            <span>ANYDESK SEANSI: {anydeskSession.status.toUpperCase()}</span>
                            <button onClick={() => setAnydeskSession({ status: 'idle', log: [] })} className="text-slate-400 hover:text-white font-bold text-sm">✕</button>
                          </div>
                          {anydeskSession.log.map((logLine, idx) => (
                            <p key={idx} className="leading-relaxed">⏳ {logLine}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* VPN Launcher */}
                  {activeConnection.type === 'VPN' && (
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          if (activeConnection.host) {
                            startVpnSimulation(activeConnection.host, activeConnection.ip || '10.0.0.1');
                          } else {
                            onShowToast('Bu bağlantı profilinin VPN host bilgisi girilmemiş.', 'error');
                          }
                        }}
                        className="w-full relative bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white p-4.5 rounded-xl flex items-center justify-between transition-all shadow-[0_4px_0_0_#1e3a8a] active:translate-y-0.5 active:shadow-none group border border-blue-500/20"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 rounded-xl bg-white/15 text-white shrink-0 shadow-inner">
                            <Network className="w-5.5 h-5.5" />
                          </div>
                          <div className="text-left">
                            <span className="text-[10px] text-blue-100/90 font-mono tracking-widest uppercase block font-bold">Güvenli Tünel</span>
                            <h4 className="text-sm font-extrabold text-white tracking-wide">
                              VPN Bağlantısını Aktif Et
                            </h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-950/50 border border-white/20 px-3 py-2 rounded-xl font-mono text-xs font-bold text-blue-300">
                          <span>{vpnSession.status === 'connected' ? 'BAĞLI' : 'BAĞLAN'}</span>
                        </div>
                      </button>

                      {/* DIRECT CONNECT: Opens VPN address directly on PC! */}
                      {activeConnection.host && (
                        <a
                          href={activeConnection.host.startsWith('http') ? activeConnection.host : `https://${activeConnection.host}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            onShowToast(`VPN Gateway ağ geçidi başlatılıyor (${activeConnection.host})...`, 'success');
                            startVpnSimulation(activeConnection.host, activeConnection.ip || '10.0.0.1');
                          }}
                          className="w-full bg-slate-950 hover:bg-slate-900 border border-blue-500/30 text-blue-400 p-4 rounded-xl flex items-center justify-between transition-all hover:scale-[1.01] active:scale-95 text-xs font-mono font-bold shadow-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                              <ExternalLink className="w-4.5 h-4.5" />
                            </div>
                            <div className="text-left">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Portaldan VPN Ağ Geçidini Aç / Bağlan</span>
                              <span className="text-white font-extrabold text-xs">Uygulama ile Direkt Bağlan ⚡</span>
                            </div>
                          </div>
                          <span className="bg-blue-500/25 text-blue-300 border border-blue-500/30 text-[10px] px-2.5 py-1 rounded-md font-extrabold uppercase tracking-wider">BAĞLAN</span>
                        </a>
                      )}

                      {/* VPN Logs simulation if active */}
                      {vpnSession.status !== 'idle' && (
                        <div className="bg-[#050812] border-2 border-blue-500/30 rounded-xl p-4.5 font-mono text-xs text-blue-100 space-y-1.5 shadow-lg">
                          <div className="flex justify-between items-center text-xs text-blue-400 font-extrabold border-b border-blue-900/40 pb-2 mb-2">
                            <span>VPN TÜNELİ: {vpnSession.status.toUpperCase()}</span>
                            <button onClick={() => setVpnSession({ status: 'idle', log: [] })} className="text-slate-400 hover:text-white font-bold text-sm">✕</button>
                          </div>
                          {vpnSession.log.map((logLine, idx) => (
                            <p key={idx} className="leading-relaxed">🌐 {logLine}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SQL Launcher */}
                  {activeConnection.type === 'SQL' && (
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          if (activeConnection.host && activeConnection.dbName) {
                            startSqlConnectionTest(activeConnection.host, activeConnection.dbName);
                          } else {
                            onShowToast('Bu bağlantı profilinin SQL Host veya DB bilgisi girilmemiş.', 'error');
                          }
                        }}
                        className="w-full relative bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 text-white p-4.5 rounded-xl flex items-center justify-between transition-all shadow-[0_4px_0_0_#581c87] active:translate-y-0.5 active:shadow-none group border border-purple-500/20"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 rounded-xl bg-white/15 text-white shrink-0 shadow-inner">
                            <Database className="w-5.5 h-5.5" />
                          </div>
                          <div className="text-left">
                            <span className="text-[10px] text-purple-100/90 font-mono tracking-widest uppercase block font-bold">SQL Entegrasyonu</span>
                            <h4 className="text-sm font-extrabold text-white tracking-wide">
                              SQL Server Bağlantısını Sına
                            </h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-950/50 border border-white/20 px-3 py-2 rounded-xl font-mono text-xs font-bold text-purple-300">
                          <span>{sqlSession.status === 'success' ? 'BAŞARILI' : 'BAĞLAN'}</span>
                        </div>
                      </button>

                      {/* SQL Logs simulation if active */}
                      {sqlSession.status !== 'idle' && (
                        <div className="bg-[#050912] border-2 border-purple-500/30 rounded-xl p-4.5 font-mono text-xs text-slate-100 space-y-1.5 shadow-lg">
                          <div className="flex justify-between items-center text-xs text-purple-400 font-extrabold border-b border-purple-900/40 pb-2 mb-2">
                            <span>SQL DURUM GÜNLÜĞÜ: {sqlSession.status.toUpperCase()}</span>
                            <button onClick={() => setSqlSession({ status: 'idle', log: [] })} className="text-slate-400 hover:text-white font-bold text-sm">✕</button>
                          </div>
                          {sqlSession.log.map((line, idx) => (
                            <p key={idx} className="leading-relaxed">⚡ {line}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* RDP Launcher */}
                  {activeConnection.type === 'RDP' && (
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          onShowToast(`${activeConnection.host || 'RDP'} sunucusuna uzak masaüstü bağlantısı (RDP) kuruluyor...`, 'info');
                        }}
                        className="w-full relative bg-gradient-to-r from-indigo-600 to-blue-700 hover:from-indigo-500 hover:to-blue-600 text-white p-4.5 rounded-xl flex items-center justify-between transition-all shadow-[0_4px_0_0_#312e81] active:translate-y-0.5 active:shadow-none group border border-indigo-500/20"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 rounded-xl bg-white/15 text-white shrink-0 shadow-inner">
                            <Terminal className="w-5.5 h-5.5" />
                          </div>
                          <div className="text-left">
                            <span className="text-[10px] text-indigo-100/90 font-mono tracking-widest uppercase block font-bold">Uzak Masaüstü Protocol</span>
                            <h4 className="text-sm font-extrabold text-white tracking-wide">
                              RDP Oturumunu Başlat (TCP 3389)
                            </h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-950/50 border border-white/20 px-3 py-2 rounded-xl font-mono text-xs font-bold text-indigo-300">
                          <span>RDP</span>
                        </div>
                      </button>
                    </div>
                  )}

                </div>
              ) : (
                <div className="bg-[#111827] rounded-2xl border border-slate-800 p-5 text-center text-slate-400 text-xs">
                  Herhangi bir aktif bağlantı profili bulunamadı. Lütfen üstteki listeden bir profil seçin veya yeni bir profil oluşturun.
                </div>
              )}

              {/* Editable Connection detail segments - Tab-based structure */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
                {/* Tabs head */}
                <div className="grid grid-cols-3 bg-slate-950 border-b border-slate-800 text-center text-[10px] sm:text-xs font-mono tracking-wider font-semibold">
                  <button
                    onClick={() => setActiveDetailTab('lisans')}
                    className={`py-3.5 transition-colors ${activeDetailTab === 'lisans' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    LİSANS & SÖZLEŞME
                  </button>
                  <button
                    onClick={() => setActiveDetailTab('iletisim')}
                    className={`py-3.5 transition-colors ${activeDetailTab === 'iletisim' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    İLETİŞİM / NOTLAR
                  </button>
                  <button
                    onClick={() => setActiveDetailTab('diger')}
                    className={`py-3.5 transition-colors ${activeDetailTab === 'diger' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    DİĞER BAĞLANTILAR
                  </button>
                </div>

                {/* Tab content space with high text size and contrast */}
                <div className="p-5 space-y-4">
                  {isEditingCustomer && editedCustomerState ? (
                    /* EDITING MODE FOR GENERAL CUSTOMER METADATA */
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
                        <span className="text-xs font-extrabold text-amber-400 uppercase font-mono">GENEL CARİ BİLGİLERİ DÜZENLE</span>
                        <div className="flex gap-2">
                          <button onClick={() => setIsEditingCustomer(false)} className="p-1 rounded text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
                          <button onClick={handleSaveCustomerEdits} className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white"><Save className="w-4 h-4" /></button>
                        </div>
                      </div>

                      {activeDetailTab === 'lisans' && (
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-xs text-slate-300 font-bold">Nebim Lisanslı Modülleri (Virgülle Ayırın)</label>
                            <textarea
                              rows={3}
                              value={editedCustomerState.notes || ''}
                              onChange={(e) => setEditedCustomerState({...editedCustomerState, notes: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-blue-500 resize-none font-semibold"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-300 font-bold block">ERP Lisans Durumu</label>
                              <select
                                value={editedCustomerState.erpLicenseStatus}
                                onChange={(e) => setEditedCustomerState({...editedCustomerState, erpLicenseStatus: e.target.value as any})}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none"
                              >
                                <option value="Active">Aktif</option>
                                <option value="Passive">Pasif</option>
                                <option value="Expired">Süresi Dolan</option>
                              </select>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-300 font-bold block">Bakım Sözleşmesi</label>
                              <select
                                value={editedCustomerState.maintenanceAgreement}
                                onChange={(e) => setEditedCustomerState({...editedCustomerState, maintenanceAgreement: e.target.value as any})}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none"
                              >
                                <option value="Active">Aktif</option>
                                <option value="Passive">Pasif</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeDetailTab === 'iletisim' && (
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-xs text-slate-300 font-bold block">Yetkili Kişi Adı</label>
                            <input
                              type="text"
                              value={editedCustomerState.authorizedPerson || ''}
                              onChange={(e) => setEditedCustomerState({...editedCustomerState, authorizedPerson: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs text-slate-300 font-bold block">Telefon Numarası</label>
                            <input
                              type="text"
                              value={editedCustomerState.phone || ''}
                              onChange={(e) => setEditedCustomerState({...editedCustomerState, phone: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs text-slate-300 font-bold block">Cari Merkez E-Posta</label>
                            <input
                              type="email"
                              value={editedCustomerState.email || ''}
                              onChange={(e) => setEditedCustomerState({...editedCustomerState, email: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-semibold"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        onClick={handleSaveCustomerEdits}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-lg"
                      >
                        <Save className="w-4 h-4" />
                        <span>Değişiklikleri Kaydet</span>
                      </button>
                    </div>
                  ) : (
                    /* VIEW MODE SUB-PANELS WITH HIGH LEGIBILITY & NET WHITE TEXTS */
                    <>
                      {activeDetailTab === 'lisans' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                          <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800 space-y-4">
                            <div className="flex justify-between items-center text-xs font-mono text-slate-400 uppercase font-bold">
                              <span>Nebim Lisans Tanımları</span>
                              <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-lg font-bold">NEBİM V3</span>
                            </div>
                            
                            <div className="space-y-2">
                              <span className="text-xs text-slate-400 block font-sans font-bold uppercase">Bağlı Nebim Modülleri:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {(linkedCustomer?.notes || 'Nebim V3 ERP, Personel Yönetimi, Mağazacılık, Finans').split(',').map((mod, i) => (
                                  <span key={i} className="text-xs font-extrabold text-blue-300 bg-blue-900/40 border border-blue-500/30 px-3 py-1 rounded-xl shadow-sm">
                                    {mod.trim()}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-900">
                              <div>
                                <span className="text-xs text-slate-400 block font-sans font-bold">Sözleşme Durumu:</span>
                                <span className="text-emerald-400 text-sm font-extrabold flex items-center gap-1 mt-1">
                                  <ShieldCheck className="w-4 h-4" />
                                  <span>Sözleşmeli Cari</span>
                                </span>
                              </div>
                              <div>
                                <span className="text-xs text-slate-400 block font-sans font-bold">ERP Lisans:</span>
                                <span className="text-blue-400 text-sm font-extrabold flex items-center gap-1 mt-1">
                                  <Award className="w-4 h-4" />
                                  <span>Aktif Lisans</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeDetailTab === 'iletisim' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                          <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800 space-y-4">
                            <div className="text-xs font-mono text-slate-400 uppercase font-bold border-b border-slate-800 pb-2 flex items-center justify-between">
                              <span>İletişim ve Yetkili Bilgileri</span>
                              <span className="text-[10px] text-amber-400 font-mono">YALNIZCA DESTEK PERSONELİ</span>
                            </div>
                            
                            <div className="space-y-3.5">
                              <div className="flex items-center gap-3 bg-slate-900/50 p-2.5 rounded-xl border border-slate-900">
                                <User className="w-5 h-5 text-blue-400 shrink-0" />
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Müşteri Yetkili Temsilcisi:</span>
                                  <span className="text-white text-sm font-extrabold block">{linkedCustomer?.authorizedPerson || 'Meltem Şahin'}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-3 bg-slate-900/50 p-2.5 rounded-xl border border-slate-900">
                                <Phone className="w-5 h-5 text-emerald-400 shrink-0" />
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Direkt Telefon Hattı:</span>
                                  <span className="text-white text-sm font-extrabold block">{linkedCustomer?.phone || '224 219 45 00'}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 bg-slate-900/50 p-2.5 rounded-xl border border-slate-900">
                                <Mail className="w-5 h-5 text-purple-400 shrink-0" />
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Kayıtlı E-Posta:</span>
                                  <span className="text-white text-sm font-extrabold block">{linkedCustomer?.email || 'm.sahin@harputholding.com'}</span>
                                </div>
                              </div>

                              <div className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-900">
                                <MapPin className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Cari Merkez Adresi:</span>
                                  <span className="text-slate-200 text-xs font-bold leading-relaxed block mt-0.5">{linkedCustomer?.address || 'Organize Sanayi Bölgesi Mavi Cad. No:16, Nilüfer / Bursa'}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeDetailTab === 'diger' && (
                        <div className="space-y-6 animate-in fade-in duration-200 text-xs">
                          
                          {/* 1. AnyDesk Section */}
                          <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800/80 space-y-3">
                            <div className="flex items-center justify-between border-b border-rose-900/30 pb-2">
                              <span className="text-xs font-mono text-rose-400 uppercase font-extrabold flex items-center gap-2">
                                <Laptop className="w-4 h-4" />
                                AnyDesk Bağlantı Bilgileri
                              </span>
                              <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20 font-bold font-mono">
                                {anydeskConnections.length} Profil
                              </span>
                            </div>

                            {anydeskConnections.length === 0 ? (
                              <p className="text-slate-500 text-xs italic py-1 text-center font-semibold">Bu firma için kayıtlı AnyDesk bulunmuyor.</p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {anydeskConnections.map((conn) => {
                                  const isPassVisible = !!visiblePasswords[conn.id];
                                  const isPrimary = conn.id.startsWith('conn-fallback-');
                                  return (
                                    <div key={conn.id} className="p-3 bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-xl space-y-2 flex flex-col justify-between transition-all">
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-start gap-1">
                                          <h5 className="font-extrabold text-white text-[12px] truncate max-w-[130px]" title={conn.title}>
                                            {conn.title}
                                          </h5>
                                          <div className="flex items-center gap-1">
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono shrink-0 font-bold ${
                                              isPrimary 
                                                ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' 
                                                : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                            }`}>
                                              {isPrimary ? 'Varsayılan' : 'Ek Profil'}
                                            </span>
                                            {!isPrimary && (
                                              <div className="flex items-center gap-1">
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenEditConnForm(conn);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                                                  title="Profili Düzenle"
                                                >
                                                  <Edit3 className="w-3 h-3" />
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteConnProfile(conn.id, conn.title);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                                                  title="Profili Sil"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        <p className="text-slate-400 text-[10px] line-clamp-1">{conn.description}</p>
                                        
                                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 space-y-1.5 font-mono text-[11px] mt-1.5">
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Adres/ID:</span>
                                            <span className="font-bold text-white">{conn.anydeskId || '-'}</span>
                                          </div>
                                          
                                          {/* Clickable Password Field */}
                                          <div 
                                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [conn.id]: !prev[conn.id] }))}
                                            className="flex justify-between items-center text-slate-300 cursor-pointer bg-slate-900 hover:bg-slate-800 px-2 py-1 rounded border border-slate-800 transition-colors"
                                            title="Şifreyi görmek için tıklayın"
                                          >
                                            <span className="text-slate-500 font-sans font-bold">Şifre:</span>
                                            <span className="font-bold flex items-center gap-1">
                                              <span className={isPassVisible ? "text-amber-400 font-mono font-bold" : "text-slate-400 font-sans text-[10px]"}>
                                                {isPassVisible ? (conn.pass || '-') : 'Tıkla & Göster'}
                                              </span>
                                              <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      {conn.contactPerson && (
                                        <div className="text-[10px] text-amber-300 font-mono leading-tight pt-1 flex items-center gap-1 font-semibold">
                                          <span className="text-slate-500">İrtibat:</span>
                                          <span className="truncate max-w-[120px]">{conn.contactPerson}</span>
                                        </div>
                                      )}

                                      <div className="pt-2 border-t border-slate-800/60 mt-1 space-y-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (conn.anydeskId) {
                                              startAnydeskSimulation(conn.anydeskId, conn.contactPerson || 'Müşteri Yetkilisi');
                                            } else {
                                              onShowToast('AnyDesk ID girilmemiş.', 'error');
                                            }
                                          }}
                                          className="w-full py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/20 hover:border-rose-500 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                        >
                                          <Laptop className="w-3 h-3" />
                                          Simülasyon Başlat
                                        </button>

                                        {conn.anydeskId && (
                                          <a
                                            href={`anydesk:${conn.anydeskId}`}
                                            onClick={() => {
                                              onShowToast(`AnyDesk uygulaması başlatılıyor (ID: ${conn.anydeskId})...`, 'success');
                                              startAnydeskSimulation(conn.anydeskId, conn.contactPerson || 'Müşteri');
                                            }}
                                            className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 text-white hover:text-rose-400 border border-rose-500/30 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                          >
                                            <ExternalLink className="w-3 h-3" />
                                            Direkt Bağlan ⚡
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* 2. VPN Section */}
                          <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800/80 space-y-3">
                            <div className="flex items-center justify-between border-b border-blue-900/30 pb-2">
                              <span className="text-xs font-mono text-blue-400 uppercase font-extrabold flex items-center gap-2">
                                <Network className="w-4 h-4" />
                                VPN Bağlantı Bilgileri
                              </span>
                              <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-bold font-mono">
                                {vpnConnections.length} Profil
                              </span>
                            </div>

                            {vpnConnections.length === 0 ? (
                              <p className="text-slate-500 text-xs italic py-1 text-center font-semibold">Bu firma için kayıtlı VPN bulunmuyor.</p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {vpnConnections.map((conn) => {
                                  const isPassVisible = !!visiblePasswords[conn.id];
                                  const isPrimary = conn.id.startsWith('conn-fallback-');
                                  return (
                                    <div key={conn.id} className="p-3 bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-xl space-y-2 flex flex-col justify-between transition-all">
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-start gap-1">
                                          <h5 className="font-extrabold text-white text-[12px] truncate max-w-[130px]" title={conn.title}>
                                            {conn.title}
                                          </h5>
                                          <div className="flex items-center gap-1">
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono shrink-0 font-bold ${
                                              isPrimary 
                                                ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' 
                                                : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                            }`}>
                                              {isPrimary ? 'Varsayılan' : 'Ek Profil'}
                                            </span>
                                            {!isPrimary && (
                                              <div className="flex items-center gap-1">
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenEditConnForm(conn);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                                                  title="Profili Düzenle"
                                                >
                                                  <Edit3 className="w-3 h-3" />
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteConnProfile(conn.id, conn.title);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                                                  title="Profili Sil"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        <p className="text-slate-400 text-[10px] line-clamp-1">{conn.description}</p>
                                        
                                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 space-y-1.5 font-mono text-[11px] mt-1.5">
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">IP/Host:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.host}>{conn.host || '-'}</span>
                                          </div>
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Kullanıcı:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.user}>{conn.user || '-'}</span>
                                          </div>
                                          
                                          {/* Clickable Password Field */}
                                          <div 
                                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [conn.id]: !prev[conn.id] }))}
                                            className="flex justify-between items-center text-slate-300 cursor-pointer bg-slate-900 hover:bg-slate-800 px-2 py-1 rounded border border-slate-800 transition-colors"
                                            title="Şifreyi görmek için tıklayın"
                                          >
                                            <span className="text-slate-500 font-sans font-bold">Şifre:</span>
                                            <span className="font-bold flex items-center gap-1">
                                              <span className={isPassVisible ? "text-amber-400 font-mono font-bold" : "text-slate-400 font-sans text-[10px]"}>
                                                {isPassVisible ? (conn.pass || '-') : 'Tıkla & Göster'}
                                              </span>
                                              <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      {conn.contactPerson && (
                                        <div className="text-[10px] text-amber-300 font-mono leading-tight pt-1 flex items-center gap-1 font-semibold">
                                          <span className="text-slate-500">İrtibat:</span>
                                          <span className="truncate max-w-[120px]">{conn.contactPerson}</span>
                                        </div>
                                      )}

                                      <div className="pt-2 border-t border-slate-800/60 mt-1 space-y-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (conn.host) {
                                              startVpnSimulation(conn.host, conn.ip || '10.0.0.1');
                                            } else {
                                              onShowToast('VPN Host adresi girilmemiş.', 'error');
                                            }
                                          }}
                                          className="w-full py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/20 hover:border-blue-500 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                        >
                                          <Network className="w-3 h-3" />
                                          Tüneli Aktif Et
                                        </button>

                                        {conn.host && (
                                          <a
                                            href={conn.host.startsWith('http') ? conn.host : `https://${conn.host}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={() => {
                                              onShowToast(`VPN ağ geçidi başlatılıyor (${conn.host})...`, 'success');
                                              startVpnSimulation(conn.host, conn.ip || '10.0.0.1');
                                            }}
                                            className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 text-white hover:text-blue-400 border border-blue-500/30 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                          >
                                            <ExternalLink className="w-3 h-3" />
                                            Direkt Bağlan ⚡
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* 3. SQL Server Section */}
                          <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800/80 space-y-3">
                            <div className="flex items-center justify-between border-b border-purple-900/30 pb-2">
                              <span className="text-xs font-mono text-purple-400 uppercase font-extrabold flex items-center gap-2">
                                <Database className="w-4 h-4" />
                                SQL Server Bilgileri
                              </span>
                              <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20 font-bold font-mono">
                                {sqlConnections.length} Profil
                              </span>
                            </div>

                            {sqlConnections.length === 0 ? (
                              <p className="text-slate-500 text-xs italic py-1 text-center font-semibold">Bu firma için kayıtlı SQL bağlantısı bulunmuyor.</p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {sqlConnections.map((conn) => {
                                  const isPassVisible = !!visiblePasswords[conn.id];
                                  const isPrimary = conn.id.startsWith('conn-fallback-');
                                  return (
                                    <div key={conn.id} className="p-3 bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-xl space-y-2 flex flex-col justify-between transition-all">
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-start gap-1">
                                          <h5 className="font-extrabold text-white text-[12px] truncate max-w-[130px]" title={conn.title}>
                                            {conn.title}
                                          </h5>
                                          <div className="flex items-center gap-1">
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono shrink-0 font-bold ${
                                              isPrimary 
                                                ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' 
                                                : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                            }`}>
                                              {isPrimary ? 'Varsayılan' : 'Ek Profil'}
                                            </span>
                                            {!isPrimary && (
                                              <div className="flex items-center gap-1">
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenEditConnForm(conn);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                                                  title="Profili Düzenle"
                                                >
                                                  <Edit3 className="w-3 h-3" />
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteConnProfile(conn.id, conn.title);
                                                  }}
                                                  className="p-1 rounded bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                                                  title="Profili Sil"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        <p className="text-slate-400 text-[10px] line-clamp-1">{conn.description}</p>
                                        
                                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 space-y-1.5 font-mono text-[11px] mt-1.5">
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Sunucu/Host:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.host}>{conn.host || '-'}</span>
                                          </div>
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Veritabanı:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.dbName}>{conn.dbName || '-'}</span>
                                          </div>
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">SQL User:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.user}>{conn.user || '-'}</span>
                                          </div>
                                          
                                          {/* Clickable Password Field */}
                                          <div 
                                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [conn.id]: !prev[conn.id] }))}
                                            className="flex justify-between items-center text-slate-300 cursor-pointer bg-slate-900 hover:bg-slate-800 px-2 py-1 rounded border border-slate-800 transition-colors"
                                            title="Şifreyi görmek için tıklayın"
                                          >
                                            <span className="text-slate-500 font-sans font-bold">Şifre:</span>
                                            <span className="font-bold flex items-center gap-1">
                                              <span className={isPassVisible ? "text-amber-400 font-mono font-bold" : "text-slate-400 font-sans text-[10px]"}>
                                                {isPassVisible ? (conn.pass || '-') : 'Tıkla & Göster'}
                                              </span>
                                              <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      {conn.contactPerson && (
                                        <div className="text-[10px] text-amber-300 font-mono leading-tight pt-1 flex items-center gap-1 font-semibold">
                                          <span className="text-slate-500">İrtibat:</span>
                                          <span className="truncate max-w-[120px]">{conn.contactPerson}</span>
                                        </div>
                                      )}

                                      <div className="pt-2 border-t border-slate-800/60 mt-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (conn.host && conn.dbName) {
                                              startSqlConnectionTest(conn.host, conn.dbName);
                                            } else {
                                              onShowToast('SQL Sunucu veya DB Adı girilmemiş.', 'error');
                                            }
                                          }}
                                          className="w-full py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/20 hover:border-purple-500 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                        >
                                          <Database className="w-3 h-3" />
                                          Bağlantıyı Sına
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* 4. Other Protocols like RDP */}
                          {rdpConnections.length > 0 && (
                            <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800/80 space-y-3">
                              <div className="flex items-center justify-between border-b border-indigo-900/30 pb-2">
                                <span className="text-xs font-mono text-indigo-400 uppercase font-extrabold flex items-center gap-2">
                                  <Terminal className="w-4 h-4" />
                                  Diğer Bağlantılar (RDP vb.)
                                </span>
                                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-bold font-mono">
                                  {rdpConnections.length} Profil
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {rdpConnections.map((conn) => {
                                  const isPassVisible = !!visiblePasswords[conn.id];
                                  return (
                                    <div key={conn.id} className="p-3 bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-xl space-y-2 flex flex-col justify-between transition-all">
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-start gap-1">
                                          <h5 className="font-extrabold text-white text-[12px] truncate max-w-[130px]" title={conn.title}>
                                            {conn.title}
                                          </h5>
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 font-mono shrink-0 font-bold">RDP</span>
                                            <div className="flex items-center gap-1">
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleOpenEditConnForm(conn);
                                                }}
                                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-blue-400 transition-colors"
                                                title="Profili Düzenle"
                                              >
                                                <Edit3 className="w-3 h-3" />
                                              </button>
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleDeleteConnProfile(conn.id, conn.title);
                                                }}
                                                className="p-1 rounded bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                                                title="Profili Sil"
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                        <p className="text-slate-400 text-[10px] line-clamp-1">{conn.description}</p>
                                        
                                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 space-y-1.5 font-mono text-[11px] mt-1.5">
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Host:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.host}>{conn.host || '-'}</span>
                                          </div>
                                          <div className="flex justify-between text-slate-300">
                                            <span className="text-slate-500 font-sans font-bold">Kullanıcı:</span>
                                            <span className="font-bold text-white truncate max-w-[95px]" title={conn.user}>{conn.user || '-'}</span>
                                          </div>
                                          
                                          {/* Clickable Password Field */}
                                          <div 
                                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [conn.id]: !prev[conn.id] }))}
                                            className="flex justify-between items-center text-slate-300 cursor-pointer bg-slate-900 hover:bg-slate-800 px-2 py-1 rounded border border-slate-800 transition-colors"
                                            title="Şifreyi görmek için tıklayın"
                                          >
                                            <span className="text-slate-500 font-sans font-bold">Şifre:</span>
                                            <span className="font-bold flex items-center gap-1">
                                              <span className={isPassVisible ? "text-amber-400 font-mono font-bold" : "text-slate-400 font-sans text-[10px]"}>
                                                {isPassVisible ? (conn.pass || '-') : 'Tıkla & Göster'}
                                              </span>
                                              <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="pt-2 border-t border-slate-800/60 mt-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onShowToast(`${conn.host || 'RDP'} sunucusuna uzak masaüstü bağlantısı (RDP) kuruluyor...`, 'info');
                                          }}
                                          className="w-full py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/20 hover:border-indigo-500 text-[10px] font-extrabold tracking-wide transition-all flex items-center justify-center gap-1"
                                        >
                                          <Terminal className="w-3 h-3" />
                                          RDP Başlat
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. "Yeni Destek Talebi Aç" Modal Simulation */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#080d17] border border-blue-500/20 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" />
                <span>Yeni Destek Talebi Aç</span>
              </h3>
              <button 
                onClick={() => setShowNewTicketModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewTicket} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">Talep Başlığı / Konu</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Nebim V3 SQL sync işleminde timeout hatası"
                  value={newTicketSubject}
                  onChange={(e) => setNewTicketSubject(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase">Müşteri Cari Kurum</label>
                  <select
                    value={newTicketCustomer}
                    onChange={(e) => setNewTicketCustomer(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                  >
                    {customers.map(cust => (
                      <option key={cust.id} value={cust.name}>{cust.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase">Talep Önceliği</label>
                  <select
                    value={newTicketPriority}
                    onChange={(e) => setNewTicketPriority(e.target.value as any)}
                    className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                  >
                    <option value="Critical">🔴 Kritik</option>
                    <option value="High">🟠 Yüksek</option>
                    <option value="Medium">🔵 Normal</option>
                    <option value="Low">💻 Düşük</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase">Uzak Bağlantı Yöntemi / ID</label>
                  <select
                    value={newTicketRemote}
                    onChange={(e) => setNewTicketRemote(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                  >
                    <option value="AnyDesk • 344 821 958">AnyDesk • 344 821 958</option>
                    <option value="TeamViewer • 512 402 119">TeamViewer • 512 402 119</option>
                    <option value="RustDesk • 881 112 498">RustDesk • 881 112 498</option>
                    <option value="UltraViewer • 772 381 992">UltraViewer • 772 381 992</option>
                    <option value="VPN • 10.80.20.1">VPN • 10.80.20.1</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase block mb-1">EKLİ DOSYALAR</label>
                  <div className="bg-[#0b0f19] border border-dashed border-slate-800 rounded-xl p-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span>evrak_screenshot.png (Ekli)</span>
                    <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">Talep Açıklaması</label>
                <textarea
                  rows={4}
                  placeholder="Lütfen hata mesajını veya teknik talebi detaylandırın..."
                  value={newTicketDesc}
                  onChange={(e) => setNewTicketDesc(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-500/15"
                >
                  Talebi Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. "Uzmana Yönlendir" Modal Panel */}
      {expertRedirectCaseId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#080d17] border border-purple-500/20 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                <span>Üst Düzey Uzmana Yönlendir</span>
              </h3>
              <button 
                onClick={() => setExpertRedirectCaseId(null)}
                className="p-1 rounded-lg text-slate-500 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Teknik ekibin yerinde çözemediği karmaşık durumlarda, talebi belirlenen konu başlığı uzmanına iletebilir ve SLA önceliği atayabilirsiniz.
            </p>

            <div className="space-y-3 pt-2">
              {specializedExperts.map((exp, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleRouteToExpert(exp.name)}
                  className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/30 p-3.5 rounded-xl flex items-center justify-between cursor-pointer transition-all group"
                >
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-slate-200 group-hover:text-purple-400 transition-colors">
                      {exp.name}
                    </h5>
                    <p className="text-[10px] text-purple-300 font-mono font-bold">{exp.role}</p>
                    <p className="text-[9px] text-slate-500 italic">{exp.spec}</p>
                  </div>
                  <button className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-[10px] font-bold text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all">
                    Yönlendir
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setExpertRedirectCaseId(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs border border-slate-800"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
