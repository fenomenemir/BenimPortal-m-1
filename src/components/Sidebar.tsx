import React, { useState } from 'react';
import { Home, Grid, Bell, Star, Clock, Settings, LogOut, ChevronDown, Monitor, Sparkles, Users, Video, Briefcase, Database, Activity } from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  permissions: any;
  onModuleClick: (moduleId: string) => void;
}

export default function Sidebar({ currentRole, setCurrentRole, activeTab, setActiveTab, permissions, onModuleClick }: SidebarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modulesExpanded, setModulesExpanded] = useState(true);

  const menuItems = [
    { id: 'home', label: 'Ana Sayfa', icon: Home, count: null },
    { id: 'notifications', label: 'Bildirimler', icon: Bell, count: 12 },
    { id: 'favorites', label: 'Kullanıcı İşlemleri', icon: Activity, count: null },
    { id: 'recents', label: 'Son Kullanılanlar', icon: Clock, count: null },
  ];

  const moduleItems = [
    { id: 'sub-customer', label: 'Müşteri Bilgi Yönetimi', icon: Users, targetId: 'module-customer', permissionKey: 'customer', colorClass: 'text-blue-400' },
    { id: 'sub-training', label: 'Eğitim Portalı', icon: Video, targetId: 'module-training', permissionKey: 'training', colorClass: 'text-purple-400' },
    { id: 'sub-case', label: 'Case Takip Sistemi', icon: Briefcase, targetId: 'module-case', permissionKey: 'case', colorClass: 'text-emerald-400' },
    { id: 'sub-sql', label: 'Sql & Nebim Rapor Sorguları', icon: Database, targetId: 'module-sql', permissionKey: 'sql', colorClass: 'text-amber-400' },
  ];

  const roles: UserRole[] = ['Admin', 'Support', 'Customer'];

  // Role colors to match the exact modular visual guidelines
  const getRoleColorTheme = () => {
    switch (currentRole) {
      case 'Admin':
        return {
          glow: 'shadow-rose-500/15 border-rose-500/25',
          text: 'text-rose-400',
          bg: 'bg-rose-500',
          bgLight: 'bg-rose-500/10'
        };
      case 'Support':
        return {
          glow: 'shadow-purple-500/15 border-purple-500/25',
          text: 'text-purple-400',
          bg: 'bg-purple-500',
          bgLight: 'bg-purple-500/10'
        };
      case 'Customer':
        return {
          glow: 'shadow-emerald-500/15 border-emerald-500/25',
          text: 'text-emerald-400',
          bg: 'bg-emerald-500',
          bgLight: 'bg-emerald-500/10'
        };
      default:
        return {
          glow: 'shadow-blue-500/15 border-blue-500/25',
          text: 'text-blue-400',
          bg: 'bg-blue-500',
          bgLight: 'bg-blue-500/10'
        };
    }
  };

  const roleTheme = getRoleColorTheme();

  return (
    <aside className="w-64 bg-slate-950/60 backdrop-blur-2xl border-r border-slate-900/60 flex flex-col justify-between h-screen sticky top-0 text-slate-400 font-sans shrink-0 overflow-hidden shadow-2xl z-40">
      
      {/* Decorative premium ambient lights to reinforce 3D atmosphere */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-blue-600/10 filter blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 -right-24 w-36 h-36 rounded-full bg-purple-600/5 filter blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-emerald-600/5 filter blur-3xl pointer-events-none"></div>

      {/* Upper Logo Section */}
      <div className="p-6 relative z-10">
        <div className="flex items-center gap-3 group/logo cursor-pointer">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/25 group-hover/logo:scale-[1.05] transition-all duration-300 relative overflow-hidden">
            <Monitor className="w-5 h-5 text-white relative z-10" />
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/logo:opacity-100 transition-opacity"></div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-white font-display font-black text-lg tracking-wider leading-none">MyPortal</h1>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="mt-8 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-[16px] font-bold uppercase tracking-wider transition-all duration-300 relative group/btn ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/15 to-indigo-600/10 text-blue-600 border border-blue-500/25 shadow-md shadow-blue-500/5'
                    : 'hover:bg-slate-200/50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5.5 h-5.5 transition-transform duration-300 group-hover/btn:scale-110 ${isActive ? 'text-blue-600' : 'text-slate-500 group-hover/btn:text-slate-800'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count && (
                  <span className="bg-gradient-to-r from-red-500 to-rose-600 text-white text-[11px] px-2.5 py-0.5 rounded-full font-bold shadow-lg shadow-red-500/20">
                    {item.count}
                  </span>
                )}
                {isActive && (
                  <span className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-r-full"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* MODÜLLER Section header and collapsible dropdown */}
        <div className="mt-8 border-t border-slate-200/80 pt-5 px-2">
          <div className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2.5 px-3">
            MODÜLLER
          </div>
          
          <div className="space-y-1.5">
            <button
              onClick={() => setModulesExpanded(!modulesExpanded)}
              className="w-full flex items-center justify-between px-3 py-3 rounded-2xl text-[15px] font-bold uppercase tracking-wider hover:bg-slate-200/50 text-slate-600 hover:text-slate-900 transition-all duration-300 border border-transparent group/mod-toggle"
            >
              <div className="flex items-center gap-2.5">
                <Grid className="w-5 h-5 text-slate-500 group-hover/mod-toggle:text-slate-800 transition-transform duration-300" />
                <span>Modüller</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${modulesExpanded ? 'rotate-180' : ''}`} />
            </button>

            {/* Collapsible Sub-modules list */}
            {modulesExpanded && (
              <div className="pl-4 space-y-1.5 mt-1 border-l border-slate-200/80 ml-4 animate-in fade-in slide-in-from-top-1 duration-200">
                {moduleItems.map((mod) => {
                  const Icon = mod.icon;
                  const isPermitted = permissions[currentRole]?.[mod.permissionKey];
                  if (!isPermitted) return null;

                  return (
                    <button
                      key={mod.id}
                      onClick={() => onModuleClick(mod.targetId)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 hover:bg-slate-200/40 transition-all duration-200 text-left group/sub-btn"
                    >
                      <Icon className={`w-4 h-4 ${mod.colorClass} group-hover/sub-btn:scale-105 transition-transform`} />
                      <span className="truncate">{mod.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lower Profile & Settings Section */}
      <div className="p-4 border-t border-slate-900/60 space-y-2 relative z-10">
        <button 
          onClick={() => {
            setActiveTab('settings');
          }}
          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-[16px] font-bold uppercase tracking-wider transition-all duration-300 relative group/settings ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-blue-600/15 to-indigo-600/10 text-blue-600 border border-blue-500/25 shadow-md shadow-blue-500/5'
              : 'hover:bg-slate-200/50 hover:text-slate-900 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-3">
            <Settings className={`w-5.5 h-5.5 transition-transform duration-500 group-hover/settings:rotate-45 ${activeTab === 'settings' ? 'text-blue-600' : 'text-slate-500 group-hover/settings:text-slate-800'}`} />
            <span>Ayarlar</span>
          </div>
          {activeTab === 'settings' && (
            <span className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-r-full"></span>
          )}
        </button>
        
        <button 
          onClick={() => {
            setActiveTab('home');
            setCurrentRole('Admin');
          }}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-[16px] font-bold uppercase tracking-wider hover:bg-slate-200/50 text-slate-500 hover:text-slate-900 transition-all duration-300 border border-transparent group/logout"
        >
          <LogOut className="w-5.5 h-5.5 text-slate-500 transition-transform duration-300 group-hover/logout:scale-110 group-hover/logout:text-slate-800 group-hover/logout:translate-x-0.5" />
          <span>Sıfırla / Çıkış</span>
        </button>

        {/* Role Selector & Profile Card */}
        <div className="relative mt-2.5 pt-2.5 border-t border-slate-900/60">
          <div 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`flex items-center justify-between p-2.5 rounded-2xl bg-slate-900/45 border border-slate-900/60 hover:bg-slate-900/75 cursor-pointer transition-all duration-300 shadow-lg ${roleTheme.glow}`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"
                  alt="Ahmet Yılmaz"
                  className="w-10 h-10 rounded-full object-cover border-2 border-slate-800/40 shadow-inner"
                />
                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${roleTheme.bg}`}></span>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-200 leading-tight">Ahmet Yılmaz</p>
                <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${roleTheme.text}`}>
                  {currentRole === 'Admin' ? 'Sistem Yöneticisi' : currentRole === 'Support' ? 'Destek Uzmanı' : 'Müşteri Temsilcisi'}
                </p>
              </div>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </div>

          {dropdownOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-3 bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200 backdrop-blur-xl">
              <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-slate-500 font-extrabold border-b border-slate-900 pb-1.5 mb-1.5 font-mono">Rol Grubu Seç</div>
              {roles.map((role) => {
                const isSelected = currentRole === role;
                let textRoleColor = 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50';
                if (isSelected) {
                  if (role === 'Admin') textRoleColor = 'bg-rose-500/10 text-rose-400 font-bold border border-rose-500/20';
                  if (role === 'Support') textRoleColor = 'bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20';
                  if (role === 'Customer') textRoleColor = 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20';
                }
                
                return (
                  <button
                    key={role}
                    onClick={() => {
                      setCurrentRole(role);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 text-[12px] rounded-xl transition-all duration-200 flex items-center justify-between ${textRoleColor}`}
                  >
                    <span>
                      {role === 'Admin' ? 'Yönetici (Admin)' : role === 'Support' ? 'Destek (Support)' : 'Müşteri (Customer)'}
                    </span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-current"></span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
