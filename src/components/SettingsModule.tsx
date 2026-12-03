import React, { useState } from 'react';
import { 
  UserPlus, Users, Shield, Palette, Network, Trash2, 
  CheckCircle, ArrowRight, Lock, Key, Server, Database, 
  Wifi, HelpCircle, Terminal, RefreshCw, Layers
} from 'lucide-react';
import { UserRole } from '../types';

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Support' | 'Customer';
}

interface SettingsModuleProps {
  currentRole: UserRole;
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
  activeTheme: string;
  setActiveTheme: (theme: string) => void;
  permissions: {
    Admin: { customer: boolean; training: boolean; case: boolean; sql: boolean };
    Support: { customer: boolean; training: boolean; case: boolean; sql: boolean };
    Customer: { customer: boolean; training: boolean; case: boolean; sql: boolean };
  };
  setPermissions: React.Dispatch<React.SetStateAction<{
    Admin: { customer: boolean; training: boolean; case: boolean; sql: boolean };
    Support: { customer: boolean; training: boolean; case: boolean; sql: boolean };
    Customer: { customer: boolean; training: boolean; case: boolean; sql: boolean };
  }>>;
  connectionCheckStatus: 'idle' | 'checking' | 'active' | 'passive';
  onRunConnectionCheck: () => void;
  connectionLogs: string[];
}

export default function SettingsModule({
  currentRole,
  onShowToast,
  activeTheme,
  setActiveTheme,
  permissions,
  setPermissions,
  connectionCheckStatus,
  onRunConnectionCheck,
  connectionLogs
}: SettingsModuleProps) {
  // Local settings tab: 'users' | 'permissions' | 'themes' | 'connections'
  const [activeSettingsTab, setActiveSettingsTab] = useState<'users' | 'permissions' | 'themes' | 'connections'>('users');

  // New User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'Admin' | 'Support' | 'Customer'>('Support');

  // Users List State
  const [usersList, setUsersList] = useState<AppUser[]>([
    { id: 'usr-1', name: 'Ahmet Yılmaz', email: 'ahmet@myportal.com', role: 'Admin' },
    { id: 'usr-2', name: 'Canan Can', email: 'canan@myportal.com', role: 'Support' },
    { id: 'usr-3', name: 'Mustafa Demir', email: 'mustafa@ghiticaret.com', role: 'Customer' },
  ]);

  // Handle adding user
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      onShowToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }

    const newUser: AppUser = {
      id: `usr-${Date.now()}`,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole
    };

    setUsersList(prev => [...prev, newUser]);
    setNewUserName('');
    setNewUserEmail('');
    
    const roleLabel = newUserRole === 'Admin' ? 'Admin' : newUserRole === 'Support' ? 'Destek' : 'Müşteri';
    onShowToast(`${newUserName} kullanıcısı '${roleLabel}' grubuyla başarıyla oluşturuldu.`, 'success');
  };

  // Handle deleting user
  const handleDeleteUser = (id: string, name: string) => {
    setUsersList(prev => prev.filter(u => u.id !== id));
    onShowToast(`${name} kullanıcısı silindi.`, 'info');
  };

  // Permission toggle handler
  const handleTogglePermission = (role: 'Admin' | 'Support' | 'Customer', moduleKey: 'customer' | 'training' | 'case' | 'sql') => {
    if (currentRole !== 'Admin') {
      onShowToast('Yetkilendirme ayarlarını yalnızca Sistem Yöneticisi (Admin) değiştirebilir.', 'error');
      return;
    }

    setPermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [moduleKey]: !prev[role][moduleKey]
      }
    }));
    onShowToast('Kategorisel erişim yetkileri güncellendi.', 'success');
  };

  // Theme descriptions
  const themes = [
    { 
      id: 'cosmic', 
      name: 'Cosmic Midnight', 
      desc: 'Uzay mavisi derinliklerinde parlayan neon detaylar ve yüksek kontrast.',
      colors: 'bg-slate-900 border-blue-500/30',
      dots: ['bg-blue-500', 'bg-slate-950', 'bg-indigo-500']
    },
    { 
      id: 'cyberpunk', 
      name: 'Cyberpunk Glow', 
      desc: 'Sıcak mor ve indigo tonları üzerinde siber pembe ve turkuaz yansımalar.',
      colors: 'bg-indigo-950/80 border-pink-500/30',
      dots: ['bg-pink-500', 'bg-indigo-950', 'bg-cyan-400']
    },
    { 
      id: 'emerald', 
      name: 'Emerald Matrix', 
      desc: 'Derin yeşil ve siyahın kusursuz birleşimi, siber güvenlik temalı arayüz.',
      colors: 'bg-zinc-950 border-emerald-500/30',
      dots: ['bg-emerald-500', 'bg-zinc-900', 'bg-green-400']
    },
    { 
      id: 'light', 
      name: 'Classic Light', 
      desc: 'Gözü yormayan açık renkli, sade ve ultra modern yüksek kontrastlı aydınlık tema.',
      colors: 'bg-white border-slate-300 text-slate-800',
      dots: ['bg-blue-600', 'bg-slate-100', 'bg-slate-400']
    },
  ];

  return (
    <div className="glass-panel rounded-2xl overflow-hidden flex flex-col h-[700px] border border-slate-900/60 font-sans shadow-2xl">
      {/* Settings Header */}
      <div className="p-5 border-b border-slate-900/60 bg-slate-950/40 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-white font-display font-bold text-lg tracking-wide flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-500" />
            Sistem Ayarları & Admin Paneli
          </h2>
        </div>
        <span className="text-[10px] text-blue-400 font-mono tracking-wider bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/15">
          {currentRole === 'Admin' ? 'TAM ERİŞİM (ADMIN)' : 'OKUMA MODU (DESTEK/MÜŞTERİ)'}
        </span>
      </div>

      {/* Internal Tabs Navigation */}
      <div className="flex border-b border-slate-900 bg-slate-950/20 p-1 shrink-0 overflow-x-auto">
        <button
          onClick={() => setActiveSettingsTab('users')}
          className={`flex-1 min-w-[120px] py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSettingsTab === 'users' 
              ? 'text-blue-400 bg-blue-600/10 border-b-2 border-blue-500' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Kullanıcı Yönetimi
        </button>
        <button
          onClick={() => setActiveSettingsTab('permissions')}
          className={`flex-1 min-w-[120px] py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSettingsTab === 'permissions' 
              ? 'text-blue-400 bg-blue-600/10 border-b-2 border-blue-500' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-4 h-4" />
          Grup Yetkileri
        </button>
        <button
          onClick={() => setActiveSettingsTab('themes')}
          className={`flex-1 min-w-[120px] py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSettingsTab === 'themes' 
              ? 'text-blue-400 bg-blue-600/10 border-b-2 border-blue-500' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Palette className="w-4 h-4" />
          Tema & Görünüm
        </button>
        <button
          onClick={() => setActiveSettingsTab('connections')}
          className={`flex-1 min-w-[120px] py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSettingsTab === 'connections' 
              ? 'text-blue-400 bg-blue-600/10 border-b-2 border-blue-500' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Network className="w-4 h-4" />
          Canlı Bağlantılar
        </button>
      </div>

      {/* Settings Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-950/5">
        
        {/* TAB 1: KULLANICI YÖNETİMİ */}
        {activeSettingsTab === 'users' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Add User Form */}
              <div className="lg:col-span-5 p-5 rounded-2xl border border-slate-900 bg-slate-950/20 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-900/40">
                  <UserPlus className="w-4 h-4 text-blue-500" />
                  <span className="text-white font-semibold text-sm">Yeni Kullanıcı Oluştur</span>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-500">Ad Soyad</label>
                    <input 
                      type="text"
                      placeholder="Örn. Canan Can"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 text-slate-200 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-500">E-Posta Adresi</label>
                    <input 
                      type="email"
                      placeholder="canan@myportal.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 text-slate-200 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-500">Yetki Grubu (Rol)</label>
                    <select 
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as any)}
                      className="w-full bg-slate-900/80 border border-slate-800 text-slate-300 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-blue-500/50 transition-all"
                    >
                      <option value="Admin">Sistem Yöneticisi (Admin)</option>
                      <option value="Support">Destek Ekibi (Destek)</option>
                      <option value="Customer">Müşteri Temsilcisi (Müşteri)</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-blue-600 text-white hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/10 flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Kullanıcıyı Kaydet
                  </button>
                </form>
              </div>

              {/* Users List Grid */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-900/40">
                  <span className="text-white font-semibold text-sm flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-500" />
                    Sistemdeki Kullanıcılar ({usersList.length})
                  </span>
                  <span className="text-[9px] text-slate-500 uppercase font-bold">Aktif Personel Listesi</span>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {usersList.map((usr) => (
                    <div 
                      key={usr.id}
                      className="p-3.5 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-slate-800 flex justify-between items-center group transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-850 border border-slate-800 flex items-center justify-center font-bold text-xs text-slate-300 uppercase">
                          {usr.name.substring(0, 2)}
                        </div>
                        <div>
                          <p className="text-slate-200 font-semibold text-xs leading-tight">{usr.name}</p>
                          <p className="text-slate-500 text-[10px] mt-0.5">{usr.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          usr.role === 'Admin' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                          usr.role === 'Support' ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' :
                          'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        }`}>
                          {usr.role === 'Admin' ? 'Admin' : usr.role === 'Support' ? 'Destek' : 'Müşteri'}
                        </span>
                        
                        <button 
                          onClick={() => handleDeleteUser(usr.id, usr.name)}
                          className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                          title="Kullanıcıyı Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: GRUP YETKİLERİ */}
        {activeSettingsTab === 'permissions' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-4 rounded-xl border border-blue-500/15 bg-blue-600/5 text-blue-300 text-xs flex gap-3">
              <Shield className="w-5 h-5 shrink-0 text-blue-500 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Kategorisel Yetkilendirme Matrisi</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Sistem Yöneticisi olarak, Admin, Destek ve Müşteri gruplarının ana sayfadaki 4 modüle erişim yetkilerini dinamik olarak kontrol edin. Yetkisi kapatılan gruplar, o modüle ait özet kartlarını veya çalışma detay alanlarını göremezler.
                </p>
              </div>
            </div>

            <div className="overflow-hidden border border-slate-900 rounded-2xl bg-slate-950/20">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/60 border-b border-slate-900 text-[10px] uppercase font-bold tracking-wider text-slate-500">
                    <th className="p-4">Yetki Grubu</th>
                    <th className="p-4 text-center">Müşteri Bilgi (CRM)</th>
                    <th className="p-4 text-center">Eğitim Portalı</th>
                    <th className="p-4 text-center">Case Takip Sistemi</th>
                    <th className="p-4 text-center">SQL Sorgu & Rapor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 text-slate-300">
                  {/* Row 1: Admin */}
                  <tr className="hover:bg-slate-900/20">
                    <td className="p-4 font-semibold text-slate-200 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      Admin (Sistem Yöneticisi)
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Admin.customer}
                        onChange={() => handleTogglePermission('Admin', 'customer')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Admin.training}
                        onChange={() => handleTogglePermission('Admin', 'training')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Admin.case}
                        onChange={() => handleTogglePermission('Admin', 'case')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Admin.sql}
                        onChange={() => handleTogglePermission('Admin', 'sql')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                  </tr>

                  {/* Row 2: Destek */}
                  <tr className="hover:bg-slate-900/20">
                    <td className="p-4 font-semibold text-slate-200 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                      Destek (Destek Ekibi)
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Support.customer}
                        onChange={() => handleTogglePermission('Support', 'customer')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Support.training}
                        onChange={() => handleTogglePermission('Support', 'training')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Support.case}
                        onChange={() => handleTogglePermission('Support', 'case')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Support.sql}
                        onChange={() => handleTogglePermission('Support', 'sql')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                  </tr>

                  {/* Row 3: Müşteri */}
                  <tr className="hover:bg-slate-900/20">
                    <td className="p-4 font-semibold text-slate-200 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Müşteri (Müşteri Temsilcisi)
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Customer.customer}
                        onChange={() => handleTogglePermission('Customer', 'customer')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Customer.training}
                        onChange={() => handleTogglePermission('Customer', 'training')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Customer.case}
                        onChange={() => handleTogglePermission('Customer', 'case')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={permissions.Customer.sql}
                        onChange={() => handleTogglePermission('Customer', 'sql')}
                        disabled={currentRole !== 'Admin'}
                        className="w-4 h-4 rounded border-slate-800 text-blue-600 focus:ring-blue-500/20 bg-slate-900"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {currentRole !== 'Admin' && (
              <div className="flex items-center gap-2 text-rose-400 text-[11px] font-medium justify-center pt-2">
                <Lock className="w-3.5 h-3.5" />
                <span>Yetkilendirme matrisi salt okunurdur. Değiştirmek için 'Sistem Yöneticisi' rolünü seçin.</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TEMA & GÖRÜNÜM */}
        {activeSettingsTab === 'themes' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {themes.map((t) => {
                const isSelected = activeTheme === t.id;
                return (
                  <div 
                    key={t.id}
                    onClick={() => {
                      setActiveTheme(t.id);
                      onShowToast(`Arayüz teması '${t.name}' olarak değiştirildi.`, 'success');
                    }}
                    className={`p-5 rounded-2xl cursor-pointer border-2 transition-all duration-300 flex flex-col justify-between h-44 ${t.colors} ${
                      isSelected 
                        ? 'border-blue-500 scale-[1.02] ring-4 ring-blue-500/10' 
                        : 'border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="font-display font-bold text-sm text-slate-200">{t.name}</span>
                        <div className="flex gap-1">
                          {t.dots.map((dot, idx) => (
                            <span key={idx} className={`w-2.5 h-2.5 rounded-full ${dot}`}></span>
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-500 text-xs mt-2.5 leading-relaxed">{t.desc}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-900/30">
                      <span className="text-[10px] text-slate-500">Renk Profil Seçeneği</span>
                      {isSelected ? (
                        <span className="text-[10px] text-blue-400 font-bold bg-blue-500/15 border border-blue-500/25 px-2 py-0.5 rounded-full">AKTİF</span>
                      ) : (
                        <span className="text-[10px] text-slate-600 hover:text-slate-400">Seçmek için tıkla</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: CANLI BAĞLANTILAR */}
        {activeSettingsTab === 'connections' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Controls */}
              <div className="lg:col-span-5 p-5 rounded-2xl border border-slate-900 bg-slate-950/20 flex flex-col justify-between gap-4">
                <div>
                  <h4 className="text-slate-200 font-semibold text-sm flex items-center gap-2">
                    <Network className="w-4 h-4 text-blue-500" />
                    Sistem Bağlantı Testi
                  </h4>
                  <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                    Ağ üzerindeki VPN tünellerini, aktif AnyDesk çalışma istasyonlarını, SQL Server veritabanı portlarını ve ana API ağ geçidini tek tuşla test edin.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-900/40">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">En Son Test Tarihi:</span>
                    <span className="text-slate-300 font-mono text-[11px]">
                      {connectionCheckStatus !== 'idle' ? 'Az Önce (Canlı)' : 'Yapılmadı'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Sunucu Genel Durumu:</span>
                    <span className={`font-bold uppercase ${
                      connectionCheckStatus === 'active' ? 'text-emerald-400' :
                      connectionCheckStatus === 'passive' ? 'text-red-400' :
                      connectionCheckStatus === 'checking' ? 'text-amber-400' : 'text-slate-500'
                    }`}>
                      {connectionCheckStatus === 'active' ? 'Aktif' :
                       connectionCheckStatus === 'passive' ? 'Pasif' :
                       connectionCheckStatus === 'checking' ? 'Test Ediliyor' : 'Bilinmiyor'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={onRunConnectionCheck}
                  disabled={connectionCheckStatus === 'checking'}
                  className="w-full mt-2 py-3 px-4 rounded-xl font-display font-semibold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <RefreshCw className={`w-4 h-4 ${connectionCheckStatus === 'checking' ? 'animate-spin' : 'group-hover:rotate-45 transition-transform'}`} />
                  <span>{connectionCheckStatus === 'checking' ? 'Kontrol Ediliyor...' : 'Tüm Bağlantıları Kontrol Et'}</span>
                </button>
              </div>

              {/* Terminal Logs & Console */}
              <div className="lg:col-span-7 flex flex-col h-[380px] rounded-2xl bg-slate-950 border border-slate-900 overflow-hidden">
                <div className="p-3 bg-slate-900 border-b border-slate-950 flex justify-between items-center shrink-0">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-blue-500" />
                    Bağlantı Konsolu (Diagnostics Console)
                  </span>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/50"></span>
                  </div>
                </div>

                <div className="flex-1 p-4 font-mono text-xs text-slate-300 overflow-y-auto space-y-1 scrollbar-thin">
                  {connectionLogs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                      <Terminal className="w-8 h-8 opacity-40 animate-pulse" />
                      <p className="text-[11px] text-center max-w-xs">Konsol boş. Tüm bağlantıların aktifliğini test etmek için sol taraftaki butona basın.</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {connectionLogs.map((log, index) => {
                        let logClass = 'text-slate-300';
                        if (log.includes('[+]') || log.includes('AKTİF')) logClass = 'text-emerald-400';
                        if (log.includes('[-]') || log.includes('PASİF')) logClass = 'text-rose-400';
                        if (log.includes('Checking') || log.includes('Başlatılıyor')) logClass = 'text-amber-400';
                        
                        return (
                          <div key={index} className={`flex items-start gap-1 p-0.5 rounded hover:bg-slate-900/30 transition-all ${logClass}`}>
                            <span className="text-slate-600 shrink-0">&gt;</span>
                            <span className="leading-relaxed">{log}</span>
                          </div>
                        );
                      })}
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
