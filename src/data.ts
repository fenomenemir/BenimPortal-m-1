import { Customer, Case, TrainingVideo, SystemNotification } from './types';

export const mockCustomers: Customer[] = [
  {
    id: 'cust-harput',
    name: 'Harput Holding A.Ş.',
    taxNo: '4580293817',
    taxOffice: 'Bursa Kurumlar V.D.',
    authorizedPerson: 'Meltem Şahin',
    phone: '224 219 45 00',
    email: 'm.sahin@harputholding.com',
    registrationDate: '12.01.2023',
    address: 'Organize Sanayi Bölgesi Mavi Cad. No:16, Nilüfer / Bursa',
    notes: 'Yeni muhasebe personeli için yetki onay süreçleri bekleniyor.',
    vpnHost: 'vpn.harputholding.com',
    vpnUser: 'harput_destek',
    vpnPass: 'HarpV3Pass99',
    vpnIp: '10.80.20.1',
    anydeskId: '772 381 992',
    anydeskPass: '8271a',
    anydeskDeviceName: 'HARPUT-ERP-SRV',
    sqlHost: '10.80.20.14',
    sqlDb: 'HARPUT_V3_PROD',
    sqlUser: 'sa',
    sqlPass: 'HarputSqlV3Secure!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-harput-1',
        title: 'Merkez SQL Server (Üretim & Muhasebe)',
        description: 'Bursa OSB merkez kampüsündeki ana ERP veritabanı sunucusudur.',
        contactPerson: 'Meltem Şahin - Muhasebe Müdürü',
        type: 'SQL',
        host: '10.80.20.14',
        dbName: 'HARPUT_V3_PROD',
        user: 'sa',
        pass: 'HarputSqlV3Secure!',
        port: '1433'
      },
      {
        id: 'conn-harput-2',
        title: 'Bursa OSB Merkez Ofis Fortinet VPN',
        description: 'Merkez ofis ve fabrika yerel ağına güvenli tünel.',
        contactPerson: 'Fikret Yıldız - Bilgi İşlem Şefi',
        type: 'VPN',
        host: 'vpn.harputholding.com',
        ip: '10.80.20.1',
        user: 'harput_destek',
        pass: 'HarpV3Pass99'
      },
      {
        id: 'conn-harput-3',
        title: 'İstanbul Satış Şubesi SSTP VPN',
        description: 'İstanbul Merter showroom ve lojistik depo bağlantısı.',
        contactPerson: 'Hakan Demir - Depo Sorumlusu',
        type: 'VPN',
        host: 'vpn-merter.harputholding.com',
        ip: '10.85.10.1',
        user: 'merter_destek',
        pass: 'MerterSstpSupport99'
      },
      {
        id: 'conn-harput-4',
        title: 'Meltem Şahin Çalışma Bilgisayarı',
        description: 'Authorized person Meltem Hanım\'ın şahsi destek bilgisayarı.',
        contactPerson: 'Meltem Şahin - Muhasebe Müdürü',
        type: 'AnyDesk',
        anydeskId: '772 381 992',
        pass: '8271a'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Satış ve Pazarlama", "Nebim V3 Depo ve Lojistik Yönetimi", "Nebim V3 Mağazacılık (POS)", "Nebim V3 İnsan Kaynakları"],
    files: [
      { name: 'maint_agreement_harput.pdf', size: '1.8 MB', date: '12.01.2026', type: 'PDF' },
      { name: 'yetki_talep_listesi.xlsx', size: '240 KB', date: '24.06.2026', type: 'Excel' }
    ]
  },
  {
    id: 'cust-eker',
    name: 'Eker Süt Ürünleri Gıda San. Tic. A.Ş.',
    taxNo: '3250192837',
    taxOffice: 'Mudanya V.D.',
    authorizedPerson: 'Fatih Öztürk',
    phone: '224 444 35 37',
    email: 'fatih.ozturk@eker.com',
    registrationDate: '18.11.2022',
    address: 'Yeni Yalova Yolu 22. Km, Osmangazi / Bursa',
    notes: 'Fortinet VPN tünel yapılandırmaları ve SQL sunucu erişimi kritik seviyede.',
    vpnHost: 'fortivpn.eker.com.tr',
    vpnUser: 'eker_admin',
    vpnPass: 'FortiEkerSecure2026',
    vpnIp: '172.30.1.1',
    anydeskId: '881 112 498',
    anydeskPass: 'rustEker9',
    anydeskDeviceName: 'EKER-DB-MAIN',
    sqlHost: '172.30.1.50',
    sqlDb: 'EKER_PROD_V3',
    sqlUser: 'sa',
    sqlPass: 'EkerSql9988!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-eker-1',
        title: 'Eker Bursa Fabrika SQL Cluster',
        description: 'Osmangazi fabrika yerleşkesindeki SQL cluster yedekli veritabanı.',
        contactPerson: 'Fatih Öztürk - Bilgi İşlem Müdürü',
        type: 'SQL',
        host: '172.30.1.50',
        dbName: 'EKER_PROD_V3',
        user: 'sa',
        pass: 'EkerSql9988!',
        port: '1433'
      },
      {
        id: 'conn-eker-2',
        title: 'Merkez Fortigate VPN Tüneli',
        description: 'Fortinet SSL-VPN üzerinden ana sunucu ağı erişimi.',
        contactPerson: 'Cemil Taşçı - Sistem Uzmanı',
        type: 'VPN',
        host: 'fortivpn.eker.com.tr',
        ip: '172.30.1.1',
        user: 'eker_admin',
        pass: 'FortiEkerSecure2026'
      },
      {
        id: 'conn-eker-3',
        title: 'Kemalpaşa Depo AnyDesk Bağlantısı',
        description: 'Mustafa Bey\'in depo el terminali yönetici PC\'si.',
        contactPerson: 'Mustafa Sönmez - Depo Şefi',
        type: 'AnyDesk',
        anydeskId: '881 112 498',
        pass: 'rustEker9'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Satış ve Pazarlama", "Nebim V3 Sevkiyat Planlama", "Nebim V3 E-Fatura Entegrasyonu"],
    files: [
      { name: 'eker_network_diagram.pdf', size: '3.4 MB', date: '11.02.2025', type: 'PDF' }
    ]
  },
  {
    id: 'cust-yesim',
    name: 'Yeşim Tekstil Sanayi ve Ticaret A.Ş.',
    taxNo: '9580192831',
    taxOffice: 'Gökdere V.D.',
    authorizedPerson: 'Sevgi Yıldız',
    phone: '224 280 10 00',
    email: 's.yildiz@yesim.com',
    registrationDate: '05.06.2021',
    address: 'Ankara Yolu Gürsu Kavşağı, Yıldırım / Bursa',
    notes: 'Paketleme hattındaki barkod yazıcı ayarları kontrol edilmeli.',
    vpnHost: 'vpn.yesim.com',
    vpnUser: 'yesim_support',
    vpnPass: 'YesimV3Support',
    vpnIp: '192.168.100.254',
    anydeskId: '512 402 119',
    anydeskPass: 'yesimTV8',
    anydeskDeviceName: 'YESIM-BARKOD-PC',
    sqlHost: '192.168.100.12',
    sqlDb: 'YESIM_TEXTILE_V3',
    sqlUser: 'sa',
    sqlPass: 'YesimSqlSrvV3!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-yesim-1',
        title: 'Yeşim SQL Server DB (Bursa)',
        description: 'Bursa Yıldırım fabrikasındaki ana SQL Server veritabanı.',
        contactPerson: 'Sevgi Yıldız - ERP Sorumlusu',
        type: 'SQL',
        host: '192.168.100.12',
        dbName: 'YESIM_TEXTILE_V3',
        user: 'sa',
        pass: 'YesimSqlSrvV3!',
        port: '1433'
      },
      {
        id: 'conn-yesim-2',
        title: 'Yeşim Tekstil PaloAlto IPSec VPN',
        description: 'Güvenli tünel sunucusu erişimi.',
        contactPerson: 'Alperen Çakır - Ağ Güvenliği',
        type: 'VPN',
        host: 'vpn.yesim.com',
        ip: '192.168.100.254',
        user: 'yesim_support',
        pass: 'YesimV3Support'
      },
      {
        id: 'conn-yesim-3',
        title: 'Paketleme Hattı Zebra Zebra PC AnyDesk',
        description: 'Bant sonu etiket basım kontrol ünitesi PC\'si.',
        contactPerson: 'Sevgi Yıldız - ERP Sorumlusu',
        type: 'AnyDesk',
        anydeskId: '512 402 119',
        pass: 'yesimTV8'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Üretim Yönetimi (Ar-Ge & Planlama)", "Nebim V3 Tedarik Zinciri ve Lojistik"],
    files: [
      { name: 'barkod_sablonlari.xml', size: '85 KB', date: '21.06.2026', type: 'XML' }
    ]
  },
  {
    id: 'cust-koton',
    name: 'Koton Mağazacılık A.Ş.',
    taxNo: '5480192837',
    taxOffice: 'Maslak V.D.',
    authorizedPerson: 'Ömer Aslan',
    phone: '212 340 12 00',
    email: 'it.operations@koton.com',
    registrationDate: '15.09.2020',
    address: 'Ayazağa Mah. Cendere Cad. No:13, Sarıyer / İstanbul',
    notes: 'Ciro raporlarının her akşam 23:00\'da senkronize olması gerekiyor.',
    vpnHost: 'vpn.koton.com',
    vpnUser: 'koton_it',
    vpnPass: 'KotonSecureVPN2026',
    vpnIp: '10.200.10.1',
    anydeskId: '344 821 958',
    anydeskPass: 'kotonDesk34',
    anydeskDeviceName: 'KOTON-SYNC-SRV',
    sqlHost: '10.200.10.5',
    sqlDb: 'KOTON_RETAIL_PROD',
    sqlUser: 'sa',
    sqlPass: 'KotonSqlProd2026!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-koton-1',
        title: 'Koton Merkez SQL (Mağazalar Hub)',
        description: 'Tüm mağazaların günlük satış verilerini çeken merkez hub SQL veritabanı.',
        contactPerson: 'Ömer Aslan - BT Operasyon Sorumlusu',
        type: 'SQL',
        host: '10.200.10.5',
        dbName: 'KOTON_RETAIL_PROD',
        user: 'sa',
        pass: 'KotonSqlProd2026!',
        port: '1433'
      },
      {
        id: 'conn-koton-2',
        title: 'Cisco AnyConnect VPN Ağ Geçidi',
        description: 'İstanbul Ayazağa genel merkez sunucu odası erişim VPN.',
        contactPerson: 'Sercan Karaca - IT Sistem Şefi',
        type: 'VPN',
        host: 'vpn.koton.com',
        ip: '10.200.10.1',
        user: 'koton_it',
        pass: 'KotonSecureVPN2026'
      },
      {
        id: 'conn-koton-3',
        title: 'Koton Sync Servis AnyDesk',
        description: 'Senkronizasyon servislerinin barındırıldığı sanal sunucu AnyDesk ID.',
        contactPerson: 'Ömer Aslan - BT Operasyon Sorumlusu',
        type: 'AnyDesk',
        anydeskId: '344 821 958',
        pass: 'kotonDesk34'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Mağazacılık (POS)", "Nebim V3 Sadakat Yönetimi (Loyalty)", "Nebim V3 E-Ticaret ve Entegratör Bağlantısı"],
    files: [
      { name: 'daily_sync_schema.sql', size: '42 KB', date: '19.05.2026', type: 'SQL' }
    ]
  },
  {
    id: 'cust-abc',
    name: 'ABC Ltd. Şti.',
    taxNo: '1234567890',
    taxOffice: 'Zincirlikuyu V.D.',
    authorizedPerson: 'Ahmet Yılmaz',
    phone: '555 123 45 67',
    email: 'info@abc.com',
    registrationDate: '15.05.2024',
    address: 'Büyükdere Cad. No:123, Şişli / İstanbul',
    notes: 'ERP geçiş süreci tamamlandı. SQL optimizasyonu yapılması bekleniyor.',
    vpnHost: 'vpn.abcltd.com',
    vpnUser: 'ahmet_admin',
    vpnPass: 'VpnAbc2026!',
    vpnIp: '192.168.10.254',
    anydeskId: '456 123 789',
    anydeskPass: 'abcAny2026',
    anydeskDeviceName: 'ABC-ERP-SERVER',
    sqlHost: '192.168.10.12',
    sqlDb: 'ABC_ERP_PROD',
    sqlUser: 'sa',
    sqlPass: 'SqlProdPassword99!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-abc-1',
        title: 'ABC SQL Server Ana Tablo',
        description: 'Yerel sunucuda yüklü ana üretim veritabanı.',
        contactPerson: 'Ahmet Yılmaz - Firma Ortağı',
        type: 'SQL',
        host: '192.168.10.12',
        dbName: 'ABC_ERP_PROD',
        user: 'sa',
        pass: 'SqlProdPassword99!',
        port: '1433'
      },
      {
        id: 'conn-abc-2',
        title: 'Şişli Merkez Sophos VPN',
        description: 'Şişli merkez yerel ofis ağı bağlantısı.',
        contactPerson: 'Ahmet Yılmaz - Firma Ortağı',
        type: 'VPN',
        host: 'vpn.abcltd.com',
        ip: '192.168.10.254',
        user: 'ahmet_admin',
        pass: 'VpnAbc2026!'
      },
      {
        id: 'conn-abc-3',
        title: 'ERP Ana Cihaz AnyDesk',
        description: 'ERP ana programının barındırıldığı yerel bilgisayar.',
        contactPerson: 'Ahmet Yılmaz - Firma Ortağı',
        type: 'AnyDesk',
        anydeskId: '456 123 789',
        pass: 'abcAny2026'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Satış ve Pazarlama"],
    files: [
      { name: 'maint_agreement_2026.pdf', size: '2.4 MB', date: '10.01.2026', type: 'PDF' },
      { name: 'abc_db_backup_june.bak', size: '156 MB', date: '22.06.2026', type: 'Backup' }
    ]
  },
  {
    id: 'cust-def',
    name: 'DEF A.Ş.',
    taxNo: '9876543210',
    taxOffice: 'Kordon V.D.',
    authorizedPerson: 'Elif Kaya',
    phone: '532 987 65 43',
    email: 'contact@defholding.com',
    registrationDate: '12.02.2023',
    address: 'Atatürk Org. Sanayi Bölgesi 10002 Sok. No:5, Çiğli / İzmir',
    notes: 'Haftalık yedekleme rutini kurulu. Sadece mesai saatlerinde AnyDesk bağlantısına izin veriliyor.',
    vpnHost: 'vpn.defholding.com',
    vpnUser: 'def_support',
    vpnPass: 'DefPass2026!#',
    vpnIp: '10.0.4.1',
    anydeskId: '789 456 123',
    anydeskPass: 'defSecure88',
    anydeskDeviceName: 'DEF-DB-SRV',
    sqlHost: '10.0.4.10',
    sqlDb: 'DEF_MAIN_DB',
    sqlUser: 'sa',
    sqlPass: 'StrongSqlDef123!',
    sqlPort: '1433',
    connections: [
      {
        id: 'conn-def-1',
        title: 'DEF SQL Server DB (İzmir)',
        description: 'İzmir Çiğli ana sunucusu veritabanı.',
        contactPerson: 'Elif Kaya - Genel Sekreter',
        type: 'SQL',
        host: '10.0.4.10',
        dbName: 'DEF_MAIN_DB',
        user: 'sa',
        pass: 'StrongSqlDef123!',
        port: '1433'
      },
      {
        id: 'conn-def-2',
        title: 'DEF Çiğli Fabrika VPN',
        description: 'DEF holding yerel sunucu odası IPSec VPN tüneli.',
        contactPerson: 'Hakan Şen - Network Sorumlusu',
        type: 'VPN',
        host: 'vpn.defholding.com',
        ip: '10.0.4.1',
        user: 'def_support',
        pass: 'DefPass2026!#'
      },
      {
        id: 'conn-def-3',
        title: 'Veritabanı Sunucusu AnyDesk',
        description: 'DEF-DB-SRV makinesi AnyDesk güvenli erişimi.',
        contactPerson: 'Hakan Şen - Network Sorumlusu',
        type: 'AnyDesk',
        anydeskId: '789 456 123',
        pass: 'defSecure88'
      }
    ],
    erpLicenseStatus: 'Active',
    maintenanceAgreement: 'Active',
    modules: ["Nebim V3 ERP Merkez", "Nebim V3 Muhasebe ve Finans", "Nebim V3 Mağazacılık (POS)", "Nebim V3 Tedarik Yönetimi"],
    files: [
      { name: 'def_license_cert.pdf', size: '1.1 MB', date: '15.02.2023', type: 'PDF' }
    ]
  }
];

export const mockCases: Case[] = [
  {
    id: 'CAS-2026-6104',
    customerName: 'Harput Holding A.Ş.',
    issue: 'Nebim V3 ERP Personel Yetkilendirme Hatası',
    status: 'New',
    priority: 'Low',
    connectionType: 'AnyDesk',
    createdAt: '12 dakika önce',
    remoteInfo: 'UltraViewer • 772 381 992',
    assignedTo: 'Elif Yılmaz',
    description: 'Muhasebe departmanına yeni katılan personellerin yetkilendirmeleri yapılmasına rağmen fiş kaydetme yetkisi alamıyorlar. Nebim tarafındaki roller kontrol edilmeli.',
    files: [
      { name: 'yetki_hatasi_ekran_goruntusu.png', size: '842 KB', date: '24.06.2026', type: 'PNG' },
      { name: 'personel_listesi_muhasebe.xlsx', size: '1.2 MB', date: '24.06.2026', type: 'Excel' }
    ],
    replies: [
      { id: 'rep-1', sender: 'Meltem Şahin (Harput Holding)', senderRole: 'Customer', content: 'Merhaba, yeni personellerimiz işlem yapamıyor. Fatura kesimlerimiz gecikiyor. Acil destek rica ederiz.', time: '12 dakika önce' }
    ]
  },
  {
    id: 'CAS-2026-6103',
    customerName: 'Eker Süt Ürünleri Gıda San. Tic. A.Ş.',
    issue: 'Merkez Fortinet Firewall VPN Bağlantı Kopması',
    status: 'In Progress',
    priority: 'Critical',
    connectionType: 'VPN',
    createdAt: '35 dakika önce',
    remoteInfo: 'RustDesk • 881 112 498',
    assignedTo: 'Murat Başar',
    description: 'Şubeler arası Fortinet VPN tüneli her 30 dakikada bir kopuyor. Muhasebe ve sevkiyat birimleri SQL veritabanına erişemediği için sevkiyatlar durma noktasına geldi. Acil destek talep ediyoruz.',
    files: [
      { name: 'firewall_route_logs.txt', size: '124 KB', date: '24.06.2026', type: 'TXT' }
    ],
    replies: [
      { id: 'rep-2', sender: 'Fatih Öztürk (Eker Süt)', senderRole: 'Customer', content: 'Fortinet VPN tüneli koptuğu için SQL bağlantısı gidiyor. Şubeler fatura kesemiyor, sevkiyat bekliyor. Çok acil!', time: '35 dakika önce' }
    ]
  },
  {
    id: 'CAS-2026-6102',
    customerName: 'Yeşim Tekstil Sanayi ve Ticaret A.Ş.',
    issue: 'Nebim V3 Barkod Etiket Yazıcısı Kalibrasyon Sorunu',
    status: 'New',
    priority: 'High',
    connectionType: 'AnyDesk',
    createdAt: '2 saat önce',
    remoteInfo: 'TeamViewer • 512 402 119',
    assignedTo: 'Hasan Demir',
    description: 'Paketleme bandındaki Zebra barkod yazıcı etiketleri kaydırıyor. Çıkan barkodlar okutulamıyor. Sürücü ve kalibrasyon ayarlarının uzak bağlantı ile yapılması gerekmektedir.',
    files: [
      { name: 'yazici_ayarlari_yedek.xml', size: '15 KB', date: '24.06.2026', type: 'XML' }
    ],
    replies: [
      { id: 'rep-3', sender: 'Sevgi Yıldız (Yeşim Tekstil)', senderRole: 'Customer', content: 'Zebra barkod yazıcı etiketleri 2. satıra kaydırarak yazıyor, kalibrasyon bozuldu. Yardımcı olabilir misiniz?', time: '2 saat önce' }
    ]
  },
  {
    id: 'CAS-2026-6101',
    customerName: 'Koton Mağazacılık A.Ş.',
    issue: 'Nebim V3 Günlük Mağaza Ciro Raporu Senkronizasyonu',
    status: 'In Progress',
    priority: 'Critical',
    connectionType: 'AnyDesk',
    createdAt: '4 saat önce',
    remoteInfo: 'AnyDesk • 344 821 958',
    assignedTo: 'Can Özkan',
    description: 'Dün akşam mağazalardan gelen günlük ciro raporları merkez SQL veritabanına aktarılamamış. Raporlama ekranları boş çıkıyor. Acil senkronizasyon query tetiklenmeli.',
    files: [
      { name: 'sync_error_log.bak', size: '12 MB', date: '24.06.2026', type: 'Backup' }
    ],
    replies: [
      { id: 'rep-4', sender: 'Ömer Aslan (Koton)', senderRole: 'Customer', content: 'Dün akşamki mağaza ciroları ana merkez veritabanına yansımadı. Rapor boş görünüyor. SQL Sync joblarında hata alınmış.', time: '4 saat önce' }
    ]
  }
];

export const mockVideos: TrainingVideo[] = [
  {
    id: 'video-1',
    title: 'SQL Temel Eğitim',
    category: 'SQL',
    duration: '45:20',
    thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=350&auto=format&fit=crop',
    progress: 75,
    isFeatured: true
  },
  {
    id: 'video-2',
    title: 'Raporlama Eğitim Seti',
    category: 'Analiz',
    duration: '1:12:40',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=350&auto=format&fit=crop',
    progress: 40,
    isFeatured: true
  },
  {
    id: 'video-3',
    title: 'Veri Analizi İleri Seviye',
    category: 'Analiz',
    duration: '2:05:15',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=350&auto=format&fit=crop',
    progress: 0,
    isFeatured: true
  },
  {
    id: 'video-4',
    title: 'Uygulama ERP Entegrasyon Mantığı',
    category: 'Uygulama',
    duration: '38:10',
    thumbnail: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=350&auto=format&fit=crop',
    progress: 100,
    isFeatured: false
  },
  {
    id: 'video-5',
    title: 'Linux Sunucu ve Docker Kurulumu',
    category: 'Sistem',
    duration: '55:30',
    thumbnail: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=350&auto=format&fit=crop',
    progress: 15,
    isFeatured: false
  }
];

export const mockNotifications: SystemNotification[] = [
  {
    id: 'notif-1',
    message: 'Yeni case bildiriminiz var.',
    time: '5 dakika önce',
    type: 'warning',
    category: 'case'
  },
  {
    id: 'notif-2',
    message: 'Eğitim tamamlandı: SQL Basics',
    time: '2 saat önce',
    type: 'success',
    category: 'training'
  },
  {
    id: 'notif-3',
    message: 'Sistem güncellemesi tamamlandı.',
    time: '1 gün önce',
    type: 'info',
    category: 'system'
  }
];
