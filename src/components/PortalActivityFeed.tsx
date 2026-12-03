import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Database, 
  Briefcase, 
  Video, 
  Users, 
  Plus, 
  RefreshCw, 
  Clock, 
  CheckCircle, 
  Layers, 
  CloudLightning,
  Filter,
  Trash2,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  db, 
  collection, 
  getDocs, 
  deleteDoc, 
  doc, 
  setDoc, 
  query, 
  orderBy, 
  onSnapshot 
} from '../lib/firebase';

export interface PortalActivity {
  id: string;
  title: string;
  description: string;
  category: 'SQL' | 'Case' | 'Eğitim' | 'CRM' | 'Sistem';
  timestamp: string;
  user: string;
  status?: 'success' | 'info' | 'warning';
  details?: string;
}

const initialActivities: PortalActivity[] = [
  {
    id: 'act-1',
    title: 'T-SQL Sorgusu Çalıştırıldı',
    description: 'Meltem Şahin, HARPUT_V3_PROD veritabanında "Cari Bakiye Limit Aşımı" analiz sorgusunu çalıştırdı.',
    category: 'SQL',
    timestamp: '10 dakika önce',
    user: 'Meltem Şahin',
    status: 'success',
    details: 'SELECT CustomerName, Balance, CreditLimit FROM CustomerCards WHERE Balance > CreditLimit'
  },
  {
    id: 'act-2',
    title: 'Yeni SQL Prosedürü Bulut Depoya Yüklendi',
    description: '"nebim_stok_bakiye_guncelleme.sql" dosyası başarıyla Firebase Storage deposuna yüklendi.',
    category: 'SQL',
    timestamp: '25 dakika önce',
    user: 'Sistem Yöneticisi',
    status: 'info',
    details: 'Yüklenen dosya boyutu: 12 KB, Bulut Bağlantısı: Aktif'
  },
  {
    id: 'act-3',
    title: 'Yeni Destek Talebi (Case #3021) Açıldı',
    description: 'Fatih Öztürk (Eker Süt), "Nebim V3 Dönem Devir Hatası" konulu destek bileti oluşturdu.',
    category: 'Case',
    timestamp: '1 saat önce',
    user: 'Fatih Öztürk',
    status: 'warning',
    details: 'Dönem kapama fişleri oluşturulurken SQL lock hatası alınıyor.'
  },
  {
    id: 'act-4',
    title: 'Eğitim Videosu %100 Tamamlandı',
    description: 'Kemal Yılmaz, "Nebim V3 Pratik Stok Tanımlama Eğitimi" adlı video dersini başarıyla bitirdi.',
    category: 'Eğitim',
    timestamp: '2 saat önce',
    user: 'Kemal Yılmaz',
    status: 'success'
  },
  {
    id: 'act-5',
    title: 'AnyDesk VPN Bağlantısı Kuruldu',
    description: 'HARPUT-ERP-SRV sanal makinesine güvenli AnyDesk tüneli üzerinden uzaktan bağlantı sağlandı.',
    category: 'CRM',
    timestamp: '3 saat önce',
    user: 'Destek Ekibi (Siz)',
    status: 'info'
  },
  {
    id: 'act-6',
    title: 'Müşteri Kayıt Kartı Güncellendi',
    description: '"Sütaş Gıda A.Ş." unvanlı müşterinin Fortinet VPN ve AnyDesk erişim şifreleri revize edildi.',
    category: 'CRM',
    timestamp: '5 saat önce',
    user: 'Destek Ekibi (Siz)',
    status: 'success'
  },
  {
    id: 'act-7',
    title: 'Destek Talebi (Case #3019) Çözüldü',
    description: '"e-Fatura Entegratör Bağlantı Sorunu" başlıklı destek talebi başarıyla kapatıldı.',
    category: 'Case',
    timestamp: '8 saat önce',
    user: 'Destek Ekibi (Siz)',
    status: 'success',
    details: 'Entegratör web servis adresi güncellendi, bağlantı testi başarıyla tamamlandı.'
  },
  {
    id: 'act-8',
    title: 'Eğitim Videosu İzlenmeye Başlandı',
    description: 'Ahmet Demir, "Kampanya Tanımlama ve Promosyon Motoru" eğitim videosuna giriş yaptı.',
    category: 'Eğitim',
    timestamp: '1 gün önce',
    user: 'Ahmet Demir',
    status: 'info'
  },
  {
    id: 'act-9',
    title: 'Otomatik SQL Şema Yedeklemesi Tamamlandı',
    description: 'EKER_PROD_V3 veritabanı şeması ve sistem döküman arşivi otomatik olarak yedeklendi.',
    category: 'SQL',
    timestamp: '1 gün önce',
    user: 'Sistem Motoru',
    status: 'success'
  },
  {
    id: 'act-10',
    title: 'Sistem Rol Yetkileri Güncellendi',
    description: '"Support" (Destek Personeli) rolüne ait döküman yönetim yetkileri ve bulut yedekleme izinleri güncellendi.',
    category: 'Sistem',
    timestamp: '2 gün önce',
    user: 'Sistem Yöneticisi',
    status: 'warning'
  }
];

interface PortalActivityFeedProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
}

export default function PortalActivityFeed({ onShowToast }: PortalActivityFeedProps) {
  const [activities, setActivities] = useState<PortalActivity[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'HEPSİ' | 'SQL' | 'Case' | 'Eğitim' | 'CRM' | 'Sistem'>('HEPSİ');
  const [isLoading, setIsLoading] = useState(true);
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);

  // New activity form simulation state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    category: 'SQL' as 'SQL' | 'Case' | 'Eğitim' | 'CRM' | 'Sistem',
    user: 'Destek Ekibi (Siz)',
    details: ''
  });

  // Sync real-time with Firebase Firestore
  useEffect(() => {
    const activityCollection = collection(db, "portal_activities");
    
    // Subscribe to snapshot
    const unsubscribe = onSnapshot(activityCollection, (snapshot) => {
      if (snapshot.empty) {
        // Seed with initial activities
        const seedInitial = async () => {
          try {
            for (const act of initialActivities) {
              await setDoc(doc(db, "portal_activities", act.id), act);
            }
          } catch (err) {
            console.error("Failed to seed initial activities:", err);
          }
        };
        seedInitial();
        setActivities(initialActivities);
      } else {
        const cloudActivities: PortalActivity[] = [];
        snapshot.forEach((docSnap) => {
          cloudActivities.push(docSnap.data() as PortalActivity);
        });
        
        // Sort by id or timestamp or date helper.
        // Let's sort them so that newer items are displayed at the top.
        // Since we have act-1, act-2 or timestamp string, we can do stable sorting
        // Newer items created in real-time will have a timestamp like `act-N` or let's use numeric timestamps for solid sort.
        cloudActivities.sort((a, b) => {
          const numA = parseInt(a.id.replace('act-', '')) || 0;
          const numB = parseInt(b.id.replace('act-', '')) || 0;
          return numB - numA; // Descending order
        });

        // Limit to top 10 activities
        setActivities(cloudActivities.slice(0, 10));
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore activity sync failed:", error);
      setIsLoading(false);
      // Fallback to local
      setActivities(initialActivities);
    });

    return () => unsubscribe();
  }, []);

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.title || !newActivity.description) {
      onShowToast('Lütfen başlık ve açıklama giriniz.', 'error');
      return;
    }

    const activityId = `act-${Date.now()}`;
    const freshActivity: PortalActivity = {
      id: activityId,
      title: newActivity.title,
      description: newActivity.description,
      category: newActivity.category,
      timestamp: 'Şimdi',
      user: newActivity.user,
      status: newActivity.category === 'SQL' ? 'success' : newActivity.category === 'Case' ? 'warning' : 'info',
      details: newActivity.details || undefined
    };

    try {
      await setDoc(doc(db, "portal_activities", activityId), freshActivity);
      onShowToast('Yeni aktivite hareketi başarıyla portal günlüğüne kaydedildi!', 'success');
      setShowAddForm(false);
      setNewActivity({
        title: '',
        description: '',
        category: 'SQL',
        user: 'Destek Ekibi (Siz)',
        details: ''
      });
    } catch (err) {
      console.error("Failed to add activity to Firestore:", err);
      onShowToast('Bulut tabanına kayıt yapılamadı.', 'error');
    }
  };

  const handleDeleteActivity = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "portal_activities", id));
      onShowToast('Aktivite hareketi günlükten başarıyla silindi.', 'success');
      if (expandedActivity === id) setExpandedActivity(null);
    } catch (err) {
      console.error("Failed to delete activity:", err);
      onShowToast('Silme işlemi başarısız.', 'error');
    }
  };

  const getCategoryIcon = (category: 'SQL' | 'Case' | 'Eğitim' | 'CRM' | 'Sistem') => {
    switch (category) {
      case 'SQL':
        return <Database className="w-4 h-4 text-amber-400" />;
      case 'Case':
        return <Briefcase className="w-4 h-4 text-emerald-400" />;
      case 'Eğitim':
        return <Video className="w-4 h-4 text-purple-400" />;
      case 'CRM':
        return <Users className="w-4 h-4 text-sky-400" />;
      case 'Sistem':
      default:
        return <Activity className="w-4 h-4 text-pink-400" />;
    }
  };

  const getCategoryBadgeClass = (category: 'SQL' | 'Case' | 'Eğitim' | 'CRM' | 'Sistem') => {
    switch (category) {
      case 'SQL':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'Case':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Eğitim':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'CRM':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      case 'Sistem':
      default:
        return 'bg-pink-500/10 text-pink-400 border border-pink-500/20';
    }
  };

  const getStatusBorderClass = (status?: 'success' | 'info' | 'warning') => {
    switch (status) {
      case 'success':
        return 'border-l-2 border-l-emerald-500';
      case 'warning':
        return 'border-l-2 border-l-amber-500';
      case 'info':
      default:
        return 'border-l-2 border-l-blue-500';
    }
  };

  const filteredActivities = activities.filter(act => {
    if (selectedFilter === 'HEPSİ') return true;
    return act.category.toUpperCase() === selectedFilter.toUpperCase();
  });

  return (
    <div className="bg-[#0b0f19]/70 border border-slate-900/80 rounded-3xl p-5 backdrop-blur-xl flex flex-col h-[520px] shadow-2xl relative overflow-hidden group">
      
      {/* Decorative background pulse */}
      <div className="absolute -right-20 -top-20 w-44 h-44 rounded-full bg-blue-500/5 blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>

      {/* Title Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-900 pb-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Activity className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wide flex items-center gap-2">
              Son 10 Portal Hareketi & İş Akışı
            </h4>
            <p className="text-[10px] text-slate-500 font-medium">MyPortal üzerinden yapılan operasyonların gerçek zamanlı özet günlüğü.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {/* Quick simulation add button */}
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold tracking-wide shadow-md transition-all shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>HAREKET KAYDET</span>
          </button>
        </div>
      </div>

      {/* Filter Buttons Segment */}
      <div className="flex gap-1.5 py-3 overflow-x-auto scrollbar-none shrink-0 border-b border-slate-900/40">
        {(['HEPSİ', 'SQL', 'Case', 'Eğitim', 'CRM', 'Sistem'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setSelectedFilter(filter)}
            className={`px-3 py-1 rounded-lg text-[9px] font-bold tracking-wider font-mono transition-all ${
              selectedFilter === filter
                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/35 shadow-inner'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Dynamic Form Overlay with AnimatePresence */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, scale: 0.98, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -5 }}
            onSubmit={handleAddActivity}
            className="absolute inset-x-5 top-20 bottom-5 bg-slate-950/98 border border-slate-800/80 rounded-2xl p-5 z-40 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <h5 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                  <CloudLightning className="w-3.5 h-3.5 text-blue-400 animate-bounce" />
                  YENİ AKTİVİTE HAREKETİ KAYDET
                </h5>
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)}
                  className="text-[9px] font-mono text-slate-500 hover:text-white"
                >
                  KAPAT [X]
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8px] text-slate-500 font-mono font-bold block uppercase">HİZMET KATEGORİSİ</label>
                  <select
                    value={newActivity.category}
                    onChange={(e) => setNewActivity(prev => ({ ...prev, category: e.target.value as any }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-300 font-medium focus:border-blue-500/40 focus:outline-none"
                  >
                    <option value="SQL">SQL Prosedürü / Sorgu</option>
                    <option value="Case">Destek Talebi (Case)</option>
                    <option value="Eğitim">Eğitim Videosu / Ders</option>
                    <option value="CRM">Müşteri / CRM Revizyon</option>
                    <option value="Sistem">Sistem / Yetki Logu</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] text-slate-500 font-mono font-bold block uppercase">GERÇEKLEŞTİREN KULLANICI</label>
                  <input
                    type="text"
                    value={newActivity.user}
                    onChange={(e) => setNewActivity(prev => ({ ...prev, user: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-300 font-medium focus:border-blue-500/40 focus:outline-none"
                    placeholder="Kullanıcı adı"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] text-slate-500 font-mono font-bold block uppercase">AKTİVİTE BAŞLIĞI</label>
                <input
                  type="text"
                  value={newActivity.title}
                  onChange={(e) => setNewActivity(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-300 font-medium focus:border-blue-500/40 focus:outline-none"
                  placeholder="Örn: SQL Prosedürü Çalıştırıldı"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] text-slate-500 font-mono font-bold block uppercase">KISA AÇIKLAMA</label>
                <textarea
                  value={newActivity.description}
                  onChange={(e) => setNewActivity(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-300 font-medium h-14 focus:border-blue-500/40 focus:outline-none resize-none"
                  placeholder="Aktivite açıklaması..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] text-slate-500 font-mono font-bold block uppercase">İŞLEM DETAYI / KOD PARÇACIĞI (İSTEĞE BAĞLI)</label>
                <input
                  type="text"
                  value={newActivity.details}
                  onChange={(e) => setNewActivity(prev => ({ ...prev, details: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-300 font-mono focus:border-blue-500/40 focus:outline-none"
                  placeholder="Örn: SELECT * FROM..."
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-900">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-bold text-slate-400 py-2 rounded-xl transition-all"
              >
                İPTAL
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white py-2 rounded-xl transition-all shadow-lg"
              >
                BULUT VERİ TABANINA KAYDET ☁️
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main activities list */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pt-3 scrollbar-thin pr-1">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest">BULUT BAĞLANTISI SENKRONİZE EDİLİYOR...</span>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-2.5">
            <Filter className="w-8 h-8 text-slate-700" />
            <span className="text-[11px] font-bold text-slate-400">Aranan Kategoride Aktivite Bulunmuyor</span>
            <p className="text-[9px] text-slate-500 max-w-xs leading-normal">Bu filtreye uygun herhangi bir hareket logu bulunmamaktadır. Sağ üstteki 'HAREKET KAYDET' tuşu ile yenisini ekleyebilirsiniz.</p>
          </div>
        ) : (
          filteredActivities.map((act) => (
            <div
              key={act.id}
              onClick={() => setExpandedActivity(expandedActivity === act.id ? null : act.id)}
              className={`bg-slate-900/30 hover:bg-slate-900/65 border border-slate-800/40 hover:border-slate-800/80 rounded-2xl p-3.5 transition-all cursor-pointer ${getStatusBorderClass(act.status)}`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-center shrink-0">
                    {getCategoryIcon(act.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white text-[10px] font-bold tracking-wide leading-tight">{act.title}</span>
                      <span className={`text-[7.5px] px-2 py-0.5 rounded-full font-bold font-mono tracking-wider uppercase ${getCategoryBadgeClass(act.category)}`}>
                        {act.category}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1 leading-normal">{act.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 text-[8px] text-slate-500 font-mono">
                    <Clock className="w-3 h-3 text-slate-600" />
                    <span>{act.timestamp}</span>
                  </div>
                  
                  {/* Delete button */}
                  <button
                    onClick={(e) => handleDeleteActivity(act.id, e)}
                    className="w-5 h-5 rounded hover:bg-red-500/10 text-slate-600 hover:text-red-400 flex items-center justify-center transition-colors"
                    title="Aktiviteyi Sil"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Collapsible Details */}
              <AnimatePresence>
                {expandedActivity === act.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3.5 pt-3 border-t border-slate-900/50 text-[9px] space-y-2">
                      <div className="flex justify-between text-[8.5px] text-slate-500 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-600" />
                          <span>Yapan Kullanıcı: <strong className="text-slate-300 font-sans">{act.user}</strong></span>
                        </span>
                        <span className="text-[8px] text-blue-400/80 uppercase tracking-widest font-bold">DETAYLI PORTAL GÜNLÜĞÜ</span>
                      </div>

                      {act.details && (
                        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900 text-[8.5px] font-mono text-cyan-400 break-all leading-normal overflow-x-auto whitespace-pre-wrap">
                          {act.details}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))
        )}
      </div>

      {/* Cloud Feed Status Row */}
      <div className="mt-2 pt-2 border-t border-slate-900/80 flex justify-between items-center shrink-0">
        <span className="text-[8.5px] font-mono text-slate-500 font-semibold flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          GERÇEK ZAMANLI LİSTE (AZAMİ 10 AKTİVİTE)
        </span>
        <span className="text-[8.5px] font-mono text-blue-400 bg-blue-500/5 px-2 py-0.5 border border-blue-500/10 rounded font-bold uppercase tracking-wider">
          FIREBASE FIRESTORE SYNCED
        </span>
      </div>

    </div>
  );
}
