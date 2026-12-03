import React from 'react';
import { Play, FileText, Settings, ShieldCheck, Activity, Database, Server, RefreshCw, Terminal, CheckCircle2, XCircle } from 'lucide-react';
import { SystemNotification } from '../types';

interface QuickStatsRowProps {
  notifications: SystemNotification[];
  onQuickAccessClick: (actionName: string) => void;
  connectionCheckStatus: 'idle' | 'checking' | 'active' | 'passive';
  onRunConnectionCheck: () => void;
  connectionLogs: string[];
  activeTheme?: string;
}

export default function QuickStatsRow({ 
  notifications, 
  onQuickAccessClick,
  connectionCheckStatus,
  onRunConnectionCheck,
  connectionLogs,
  activeTheme = 'cosmic'
}: QuickStatsRowProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 font-sans">
      {/* 1. Hızlı Erişim (Quick Access) */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-slate-200 text-sm font-semibold tracking-wide uppercase">Hızlı Erişim</h3>
          <p className="text-xs text-slate-500 mt-1">Sık kullanılan yönetim sayfalarına direkt gidin</p>
        </div>
        <div className="flex flex-col gap-3 mt-4">
          <button 
            onClick={() => onQuickAccessClick('Kullanıcı Yönetimi')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 hover:bg-blue-600/10 border border-slate-800/80 hover:border-blue-500/20 text-slate-300 hover:text-blue-400 transition-all text-sm font-medium"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>Kullanıcı Yönetimi</span>
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-lg">Yönetici</span>
          </button>
          
          <button 
            onClick={() => onQuickAccessClick('Sistem Raporları')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 hover:bg-purple-600/10 border border-slate-800/80 hover:border-purple-500/20 text-slate-300 hover:text-purple-400 transition-all text-sm font-medium"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span>Sistem Raporları</span>
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-lg">Analiz</span>
          </button>

          <button 
            onClick={() => onQuickAccessClick('Destek Dokümanları')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 hover:bg-green-600/10 border border-slate-800/80 hover:border-green-500/20 text-slate-300 hover:text-green-400 transition-all text-sm font-medium"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <span>Destek Dokümanları</span>
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-lg">Kılavuz</span>
          </button>
        </div>
      </div>

      {/* 2. Son Bildirimler (Notifications) */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-slate-200 text-sm font-semibold tracking-wide uppercase">Bildirimler</h3>
          <p className="text-xs text-slate-500 mt-1">Sistem ve eğitim aktivitelerine dair anlık durum</p>
        </div>
        <div className="space-y-4 mt-4">
          {notifications.map((notif) => {
            const dotColor = 
              notif.type === 'warning' ? 'bg-red-500 shadow-red-500/50' : 
              notif.type === 'success' ? 'bg-purple-500 shadow-purple-500/50' : 
              'bg-emerald-500 shadow-emerald-500/50';
            
            return (
              <div key={notif.id} className="flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 shadow-[0_0_8px_1px] ${dotColor}`}></span>
                  <span className="text-slate-300 leading-normal">{notif.message}</span>
                </div>
                <span className="text-[10px] text-slate-500 whitespace-nowrap shrink-0">{notif.time}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Sistem Durumu / Bağlantı Kontrolü (System Status & Connection Diagnostics) */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center">
            <h3 className="text-slate-200 text-sm font-semibold tracking-wide uppercase">Bağlantı Kontrol Paneli</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
              connectionCheckStatus === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 animate-pulse' :
              connectionCheckStatus === 'passive' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
              connectionCheckStatus === 'checking' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse' :
              'bg-slate-500/10 border-slate-500/20 text-slate-400'
            }`}>
              {connectionCheckStatus === 'active' ? 'AKTİF' :
               connectionCheckStatus === 'passive' ? 'PASİF' :
               connectionCheckStatus === 'checking' ? 'TARANIYOR' : 'BEKLİYOR'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Tek butonla tüm bağlantıların aktifliğini kontrol edin</p>
        </div>

        <div className="space-y-2 mt-4">
          {/* Connection Item List */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/40 flex flex-col justify-between gap-1">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">VPN Tünelleri</span>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-300 font-medium font-mono text-[11px]">VPN Services</span>
                {connectionCheckStatus === 'checking' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                ) : connectionCheckStatus === 'active' ? (
                  <span className="text-[10px] text-emerald-400 font-bold font-sans bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTİF</span>
                ) : connectionCheckStatus === 'passive' ? (
                  <span className="text-[10px] text-red-400 font-bold font-sans bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">PASİF</span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-sans">---</span>
                )}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/40 flex flex-col justify-between gap-1">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">AnyDesk Cihazlar</span>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-300 font-medium font-mono text-[11px]">AnyDesk App</span>
                {connectionCheckStatus === 'checking' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                ) : connectionCheckStatus === 'active' ? (
                  <span className="text-[10px] text-emerald-400 font-bold font-sans bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTİF</span>
                ) : connectionCheckStatus === 'passive' ? (
                  <span className="text-[10px] text-red-400 font-bold font-sans bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">PASİF</span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-sans">---</span>
                )}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/40 flex flex-col justify-between gap-1">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">SQL Bağlantıları</span>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-300 font-medium font-mono text-[11px]">Port 1433</span>
                {connectionCheckStatus === 'checking' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                ) : connectionCheckStatus === 'active' ? (
                  <span className="text-[10px] text-emerald-400 font-bold font-sans bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTİF</span>
                ) : connectionCheckStatus === 'passive' ? (
                  <span className="text-[10px] text-red-400 font-bold font-sans bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">PASİF</span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-sans">---</span>
                )}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/40 flex flex-col justify-between gap-1">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">API Sağlayıcıları</span>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-300 font-medium font-mono text-[11px]">ERP Core</span>
                {connectionCheckStatus === 'checking' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                ) : connectionCheckStatus === 'active' ? (
                  <span className="text-[10px] text-emerald-400 font-bold font-sans bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">AKTİF</span>
                ) : connectionCheckStatus === 'passive' ? (
                  <span className="text-[10px] text-red-400 font-bold font-sans bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">PASİF</span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-sans">---</span>
                )}
              </div>
            </div>
          </div>

          {/* Diagnostic mini terminal console showing logs */}
          <div className="h-16 rounded-xl bg-slate-950 border border-slate-900/80 p-2 font-mono text-[9px] text-slate-400 overflow-y-auto scrollbar-thin">
            {connectionLogs.length === 0 ? (
              <div className="flex items-center gap-1.5 text-slate-500 p-0.5">
                <Terminal className="w-3 h-3" />
                <span>Tanılama başlatılmadı. Bağlantıları test edin.</span>
              </div>
            ) : (
              <div className="space-y-0.5">
                {connectionLogs.map((log, index) => {
                  let logColor = 'text-slate-400';
                  if (log.includes('[+]') || log.includes('AKTİF')) logColor = 'text-emerald-400';
                  if (log.includes('[-]') || log.includes('PASİF')) logColor = 'text-rose-400';
                  if (log.includes('Checking') || log.includes('Başlatılıyor')) logColor = 'text-amber-400';
                  
                  return (
                    <div key={index} className={`flex items-start gap-1 ${logColor}`}>
                      <span>&gt;</span>
                      <span>{log}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Single Control Button */}
          <button
            onClick={onRunConnectionCheck}
            disabled={connectionCheckStatus === 'checking'}
            className="w-full mt-1.5 py-2 px-4 rounded-xl font-display font-semibold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.98]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${connectionCheckStatus === 'checking' ? 'animate-spin' : 'group-hover:rotate-45 transition-transform'}`} />
            <span>{connectionCheckStatus === 'checking' ? 'KONTROL EDİLİYOR...' : 'TÜM BAĞLANTILARI TEST ET'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
