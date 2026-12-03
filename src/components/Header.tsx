import React from 'react';
import { Search, Bell, Moon, Sun, ChevronLeft, ChevronRight } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
}

export default function Header({ 
  searchQuery, 
  setSearchQuery, 
  isDarkMode, 
  setIsDarkMode,
  isSidebarCollapsed,
  setIsSidebarCollapsed
}: HeaderProps) {
  return (
    <header className="flex justify-between items-center p-6 border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-30 font-sans">
      {/* Greetings section */}
      <div className="flex items-center gap-4">
        {/* Sidebar Collapse Toggle Arrow Button */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="w-10 h-10 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer shadow-md"
          title={isSidebarCollapsed ? "Menüyü Aç" : "Menüyü Kapat"}
        >
          {isSidebarCollapsed ? <ChevronRight className="w-5 h-5 text-blue-400" /> : <ChevronLeft className="w-5 h-5 text-blue-400" />}
        </button>

        <h2 className="text-2xl font-bold font-display text-white flex items-center gap-2">
          Hoş Geldiniz, Ahmet <span className="animate-bounce">👋</span>
        </h2>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-4">
        {/* Search bar */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Arama yapın..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 text-slate-200 pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-slate-500"
          />
        </div>

        {/* Notifications trigger */}
        <button className="relative w-10 h-10 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 flex items-center justify-center text-slate-300 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-slate-950 shadow-md"></span>
        </button>

        {/* Dark/Light mode toggle */}
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="w-10 h-10 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 flex items-center justify-center text-slate-300 transition-colors"
        >
          {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-500" />}
        </button>
      </div>
    </header>
  );
}
