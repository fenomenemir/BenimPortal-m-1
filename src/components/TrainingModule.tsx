import React, { useState } from 'react';
import { TrainingVideo } from '../types';
import { Search, Play, CheckCircle2, Star, BookOpen, Layers, Monitor, GraduationCap, Video, FileText, Code, Database, Clock } from 'lucide-react';

interface TrainingModuleProps {
  videos: TrainingVideo[];
  setVideos: React.Dispatch<React.SetStateAction<TrainingVideo[]>>;
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
  imageUrl?: string;
}

export default function TrainingModule({ videos, setVideos, onShowToast, imageUrl }: TrainingModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | 'SQL' | 'Uygulama' | 'Analiz' | 'Sistem'>('Tümü');
  const [activeInternalTab, setActiveInternalTab] = useState<'learn' | 'records'>('learn');

  const categories = ['Tümü', 'SQL', 'Uygulama', 'Analiz', 'Sistem'] as const;

  const handlePlayVideo = (video: TrainingVideo) => {
    onShowToast(`'${video.title}' eğitimi başlatılıyor...`, 'info');
    // Toggle progress mock
    setVideos(prev => prev.map(v => v.id === video.id ? { ...v, progress: Math.min(100, (v.progress || 0) + 15) } : v));
  };

  return (
    <div className="bg-[#0b0f19]/80 backdrop-blur-md rounded-2xl border border-purple-500/20 overflow-hidden font-sans shadow-2xl flex flex-col h-full w-full" id="module-training">
      {/* Title bar banner */}
      <div className="bg-gradient-to-r from-purple-950/60 to-slate-950/60 px-3 py-2 border-b border-purple-900/30 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          {imageUrl && (
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-purple-500/30 bg-slate-950/60 shadow-lg shrink-0">
              <img 
                src={imageUrl} 
                alt="Training Icon" 
                className="w-full h-full object-cover scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
          <h3 className="text-white font-display font-semibold tracking-wider text-[10px] uppercase bg-purple-500/10 border border-purple-500/20 px-2.5 py-1 rounded-full">
            2. EĞİTİM PORTALI
          </h3>
        </div>
        <span className="text-[9px] text-purple-400 font-mono tracking-wider bg-purple-500/5 px-2 py-0.5 rounded-full border border-purple-500/10">KNOWLEDGE DESK</span>
      </div>

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Vertical Icon Strip (Left side) */}
        <div className="w-12 bg-slate-950/40 border-r border-slate-900 flex flex-col items-center py-4 justify-between shrink-0">
          <div className="flex flex-col gap-4 items-center w-full">
            <button 
              onClick={() => setActiveInternalTab('learn')} 
              className={`p-2 rounded-lg transition-all ${activeInternalTab === 'learn' ? 'bg-purple-500/20 text-purple-400' : 'text-slate-600 hover:text-slate-400'}`}
              title="Eğitimler"
            >
              <GraduationCap className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setActiveInternalTab('records')} 
              className={`p-2 rounded-lg transition-all ${activeInternalTab === 'records' ? 'bg-purple-500/20 text-purple-400' : 'text-slate-600 hover:text-slate-400'}`}
              title="Arşiv Kayıtları"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <div className="w-4 h-[1px] bg-slate-900"></div>
            <button className="p-2 text-slate-700 hover:text-slate-500"><Monitor className="w-4 h-4" /></button>
            <button className="p-2 text-slate-700 hover:text-slate-500"><Layers className="w-4 h-4" /></button>
            <button className="p-2 text-slate-700 hover:text-slate-500"><Clock className="w-4 h-4" /></button>
          </div>
          <div className="flex flex-col gap-2 items-center">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
          </div>
        </div>

        {/* Right main area */}
        <div className="flex-1 flex flex-col h-full bg-slate-950/10 p-3.5 space-y-3.5 overflow-y-auto">
          {/* Categories select row */}
          <div className="space-y-1 shrink-0">
            <span className="text-slate-500 text-[9px] uppercase font-bold tracking-wider block">Eğitim Kategorileri</span>
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-1 rounded-md text-[9px] font-semibold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white font-bold'
                      : 'bg-slate-900/50 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Featured section */}
          <div className="space-y-1.5 shrink-0">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-300 font-bold uppercase tracking-wider">Öne Çıkan Eğitimler</span>
              <button onClick={() => onShowToast('Tüm eğitimler listesine yönlendirildi.', 'info')} className="text-purple-400 hover:text-purple-300 hover:underline">Tümünü Gör</button>
            </div>

            {/* Grid layout for featured trainings matching reference image precisely */}
            <div className="grid grid-cols-2 gap-2">
              {videos
                .filter(v => selectedCategory === 'Tümü' || v.category === selectedCategory)
                .slice(0, 2)
                .map((video) => (
                  <div
                    key={video.id}
                    onClick={() => handlePlayVideo(video)}
                    className="bg-slate-900/60 border border-slate-800/80 rounded-xl overflow-hidden hover:border-purple-500/30 transition-all cursor-pointer group relative flex flex-col"
                  >
                    <div className="relative aspect-video bg-purple-950/30 flex items-center justify-center overflow-hidden">
                      {/* Gradient abstract thumb background representing mock video */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-purple-950/20 to-slate-900"></div>
                      <div className="absolute inset-0 flex flex-col justify-between p-1.5 z-10">
                        <span className="text-[8px] uppercase font-mono px-1 bg-purple-900/80 text-purple-300 rounded self-start">{video.category}</span>
                        <span className="text-[8px] font-mono text-slate-500 self-end bg-slate-950/60 px-1 rounded">{video.duration}</span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-purple-600/90 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow z-10">
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </div>
                    </div>
                    <div className="p-2 flex-1 flex flex-col justify-between bg-slate-950/20">
                      <h5 className="text-[10px] font-bold text-slate-200 leading-tight line-clamp-1 group-hover:text-purple-400 transition-colors">{video.title}</h5>
                      <span className="text-[8px] text-slate-500 block mt-0.5">Eğitim Seti</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Last viewed progress tracks */}
          <div className="space-y-2 flex-1 min-h-0 overflow-y-auto">
            <span className="text-slate-500 text-[9px] uppercase font-bold tracking-wider block">Son İzlenen Eğitimler</span>
            
            <div className="space-y-2">
              <div className="bg-slate-900/30 border border-slate-900 rounded-lg p-2 flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold text-slate-300">SQL JOIN Kullanımı</span>
                  <span className="text-purple-400 font-mono text-[9px] font-bold">%75</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>

              <div className="bg-slate-900/30 border border-slate-900 rounded-lg p-2 flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold text-slate-300">Rapor Tasarımı</span>
                  <span className="text-purple-400 font-mono text-[9px] font-bold">%40</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: '40%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
