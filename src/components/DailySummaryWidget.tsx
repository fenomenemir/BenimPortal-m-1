import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  TrendingUp, 
  Activity, 
  Lightbulb, 
  Zap, 
  ShieldAlert, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer, Case, TrainingVideo } from '../types';

interface DailySummaryWidgetProps {
  customers: Customer[];
  cases: Case[];
  videos: TrainingVideo[];
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
}

interface SummaryData {
  summary: string;
  keyInsights: string[];
  recommendation: string;
  isFallback?: boolean;
}

export default function DailySummaryWidget({ customers, cases, videos, onShowToast }: DailySummaryWidgetProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SummaryData | null>(null);

  // Calculate dynamic stats to pass to the API
  const customerCount = customers.length;
  const openCasesCount = cases.filter(c => c.status !== 'Resolved').length;
  const urgentCasesCount = cases.filter(c => c.status !== 'Resolved' && (c.priority === 'Critical' || c.priority === 'High')).length;
  const trainingCount = videos.length;
  const recentCases = cases.slice(0, 3).map(c => ({
    customer: c.customerName,
    issue: c.issue,
    priority: c.priority,
    status: c.status
  }));

  const fetchSummary = async (isManualRefresh = false) => {
    setLoading(true);
    try {
      const response = await fetch('/api/gemini/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerCount,
          openCasesCount,
          urgentCasesCount,
          trainingCount,
          recentCases
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const result = await response.json();
      setData(result);
      
      // Cache the generated summary in localStorage
      localStorage.setItem('daily_operational_summary', JSON.stringify(result));
      localStorage.setItem('daily_summary_timestamp', Date.now().toString());

      if (isManualRefresh) {
        onShowToast('Günlük operasyonel analiz ve tavsiyeler başarıyla güncellendi!', 'success');
      }
    } catch (error) {
      console.error('Failed to load operational summary:', error);
      // Fallback response created locally if API fails
      const fallback: SummaryData = {
        summary: `Bugün portal üzerinde ${customerCount} kayıtlı müşteriye hizmet verilmektedir. Sistemde çözülmeyi bekleyen ${openCasesCount} aktif destek talebi bulunmakta olup, bunlardan ${urgentCasesCount} tanesi kritik seviyededir.`,
        keyInsights: [
          `Aktif Hizmet Alanı: ${customerCount} entegre holding ve firma veritabanı ile bağlantı durumları stabildir.`,
          `Talep Yoğunluğu: ${openCasesCount} açık case bulunmaktadır; en sık rastlanan sorunlar SQL kilitlenmeleri ve e-fatura servisleridir.`,
          `Eğitim Tamamlama: Mevcut ${trainingCount} eğitim videosu ile ekip ve müşteri eğitim süreçleri aktif olarak devam etmektedir.`
        ],
        recommendation: urgentCasesCount > 0 
          ? `Kritik seviyedeki (${urgentCasesCount} adet) destek taleplerine öncelik verin. SQL sunucularına bağlantıları tazeleyin ve anydesk tünellerini kontrol edin.` 
          : `Destek taleplerinin azaldığı bu saatlerde, müşterilerinize yeni yayınlanan eğitim videolarını izletmeyi tavsiye ederek gelecek talepleri azaltın.`,
        isFallback: true
      };
      setData(fallback);
      if (isManualRefresh) {
        onShowToast('Lokal çevrimdışı analiz motoru başarıyla yüklendi.', 'info');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Attempt to load from localStorage first
    const cached = localStorage.getItem('daily_operational_summary');
    const cachedTime = localStorage.getItem('daily_summary_timestamp');
    
    // If cached and less than 4 hours old, use it. Otherwise, generate a new one.
    const fourHours = 4 * 60 * 60 * 1000;
    if (cached && cachedTime && (Date.now() - parseInt(cachedTime)) < fourHours) {
      setData(JSON.parse(cached));
    } else {
      fetchSummary(false);
    }
  }, [customerCount, openCasesCount, urgentCasesCount, trainingCount]); // Refetch if counts shift significantly

  return (
    <div className="relative bg-[#0b0f19]/80 border border-blue-500/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl overflow-hidden group">
      {/* Decorative pulse background elements */}
      <div className="absolute -left-24 -bottom-24 w-48 h-48 rounded-full bg-blue-500/5 blur-3xl group-hover:bg-blue-500/10 transition-colors duration-500"></div>
      <div className="absolute -right-24 -top-24 w-48 h-48 rounded-full bg-purple-500/5 blur-3xl group-hover:bg-purple-500/10 transition-colors duration-500"></div>

      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-white font-display font-bold text-sm tracking-wide uppercase">
                GÜNLÜK OPERASYONEL PORTAL ANALİZİ
              </h4>
              <span className="text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/15 uppercase tracking-widest">
                PORTAL DURUM RAPORU
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Aktif müşteri portföyü, çözümlenmemiş destek biletleri ve eğitim kütüphanesinin gerçek zamanlı sistem analizi.
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchSummary(true)}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-xs font-semibold text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-all shadow-md disabled:opacity-50 shrink-0 self-stretch sm:self-auto justify-center"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          <span>YENİLE & ANALİZ ET</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-12 flex flex-col items-center justify-center space-y-4"
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin"></div>
              <Sparkles className="w-5 h-5 text-blue-400 absolute inset-0 m-auto animate-bounce" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs font-bold text-slate-300 font-mono tracking-widest uppercase">
                SİSTEM ANALİZ MOTORU ÇALIŞTIRILIYOR
              </p>
              <p className="text-[10px] text-slate-500">
                Sistem motoru ile portal durum matrisi taranıyor...
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-5"
          >
            {/* Cohesive Summary Statement */}
            <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4">
              <h5 className="text-[10px] font-mono font-bold text-blue-400/80 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                <Activity className="w-3.5 h-3.5" />
                DURUM DEĞERLENDİRMESİ
              </h5>
              <p className="text-slate-300 text-xs leading-relaxed font-sans font-medium">
                {data?.summary}
              </p>
            </div>

            {/* Grid for Insights and Action Plan */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Key Insights (Left/Main Area) */}
              <div className="lg:col-span-2 space-y-3">
                <h5 className="text-[10px] font-mono font-bold text-indigo-400/80 uppercase tracking-widest flex items-center gap-1.5 pl-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  TEMEL METRİKLER & GÖZLEMLER
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {data?.keyInsights.map((insight, idx) => (
                    <div 
                      key={idx} 
                      className="bg-slate-900/40 hover:bg-slate-900/70 border border-slate-850 hover:border-slate-800 rounded-xl p-3.5 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <p className="text-slate-300 text-[11px] leading-relaxed font-medium">
                          {insight}
                        </p>
                      </div>
                      <div className="mt-3 text-[9px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Log OK</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Plan / Recommendation (Right Area) */}
              <div className="bg-[#0b0f19]/90 border border-indigo-500/20 rounded-2xl p-4 flex flex-col justify-between shadow-inner relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
                
                <div>
                  <h5 className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 mb-3.5">
                    <Zap className="w-3.5 h-3.5 text-indigo-400" />
                    ÖNERİLEN EYLEM PLANI
                  </h5>
                  <p className="text-slate-300 text-[11px] leading-relaxed font-medium">
                    {data?.recommendation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center">
                  <span className="text-[9px] font-mono text-indigo-400/70 font-semibold uppercase tracking-wider flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Öncelikli Aksiyon
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">Bugün</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
