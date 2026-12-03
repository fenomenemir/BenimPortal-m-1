import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Sparkles, Copy, Database, Play, Pause, Code, Star, ChevronDown, 
  Bot, Send, FileText, Upload, Plus, Trash, Check, Terminal, FolderPlus,
  Brain, HelpCircle, History, Info, BookOpen, Layers, Zap, Clock, Folder,
  ArrowRight, CheckCircle2, ShieldAlert, Cpu, Cloud, HardDrive, RefreshCw,
  Sliders, Eye, Download, Maximize2, Volume2, FileVideo, Video, VideoOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  db, 
  storage, 
  collection, 
  getDocs, 
  deleteDoc, 
  doc, 
  setDoc, 
  ref, 
  uploadBytesResumable, 
  getDownloadURL 
} from '../lib/firebase';

interface AIQueryModuleProps {
  onShowToast: (message: string, type: 'success' | 'info' | 'error') => void;
  imageUrl?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isGenerating?: boolean;
}

interface KnowledgeDocument {
  id: string;
  title: string;
  category: 'SQL' | 'Rapor' | 'Case Çözümü' | 'ERP Mantığı' | 'Eğitim Videosu';
  description: string;
  content: string;
  author: string;
  date: string;
  size: string;
  folderName: string; // Organize files into folders
  videoUrl?: string; // Optional simulated video resource URL
  duration?: string; // Video duration if applicable
}

interface SchemaTable {
  name: string;
  description: string;
  category: string;
  columns: { name: string; type: string; desc: string; isKey?: boolean }[];
  joinExample: string;
}

interface DBProcedure {
  name: string;
  description: string;
  targetTable: string;
  category: string;
  code: string;
}

interface DBTrigger {
  name: string;
  description: string;
  targetTable: string;
  category: string;
  code: string;
}

// Initial knowledge base documents containing SQLs, cases, and video lectures
const initialDocuments: KnowledgeDocument[] = [
  {
    id: 'kb-doc-1',
    title: 'nebim_v3_pos_ciro_sync.sql',
    category: 'SQL',
    description: 'Mağaza kasalarının anlık ciro ve satış verilerini merkez SQL sunucusuna çeken senkronizasyon prosedürü.',
    author: 'Murat Başar (Kıdemli DB Sorumlusu)',
    date: '24.06.2026',
    size: '12 KB',
    folderName: 'SQL Prosedürleri',
    content: `-- =============================================
-- Author:      Murat Başar
-- Create date: 2026-06-24
-- Description: Mağaza POS Satış Verisi Merkez Senkronizasyon Job'ı
-- =============================================
CREATE PROCEDURE [dbo].[sp_SyncPOSSalesToMerkez]
    @StartDate DATETIME,
    @EndDate DATETIME
AS
BEGIN
    SET NOCOUNT ON;

    -- Mağaza kasalarından merkez tbInvoiceHeader ve tbInvoiceLine'a veri aktarımı
    INSERT INTO tbInvoiceHeader (InvoiceHeaderID, CustomerID, InvoiceDate, InvoiceNumber, IsCompleted)
    SELECT 
        NEWID(), 
        C.CustomerID, 
        P.SaleDate, 
        P.ReceiptNo, 
        1
    FROM tbPOSSalesHeader P
    INNER JOIN tbCustomer C ON P.CustomerCode = C.CustomerCode
    WHERE P.SaleDate BETWEEN @StartDate AND @EndDate
      AND NOT EXISTS (
          SELECT 1 FROM tbInvoiceHeader H 
          WHERE H.InvoiceNumber = P.ReceiptNo
      );

    -- Detay satırlarının senkronizasyonu
    INSERT INTO tbInvoiceLine (InvoiceLineID, InvoiceHeaderID, ItemID, Qty, Price, VATRate)
    SELECT 
        NEWID(),
        H.InvoiceHeaderID,
        I.ItemID,
        D.Quantity,
        D.UnitPrice,
        D.VATRate
    FROM tbPOSSalesDetail D
    INNER JOIN tbPOSSalesHeader P ON D.POSSalesHeaderID = P.POSSalesHeaderID
    INNER JOIN tbInvoiceHeader H ON H.InvoiceNumber = P.ReceiptNo
    INNER JOIN tbItem I ON D.Barcode = I.Barcode -- Barkod eşleme
    WHERE P.SaleDate BETWEEN @StartDate AND @EndDate;
    
    PRINT 'POS Senkronizasyonu başarıyla tamamlandı.';
END;`
  },
  {
    id: 'kb-doc-2',
    title: 'nebim_v3_stok_detay_view.sql',
    category: 'Rapor',
    description: 'Şubeler ve depolar bazında güncel envanter, rezerve edilmiş ürünler ve net satılabilir stok dökümü.',
    author: 'Elif Yılmaz (ERP Danışmanı)',
    date: '20.06.2026',
    size: '8 KB',
    folderName: 'Haftalık Raporlar',
    content: `-- =============================================
-- Author:      Elif Yılmaz
-- Create date: 2026-06-20
-- Description: Depo ve Şubeler Bazında Net Satılabilir Stok Görünümü
-- =============================================
CREATE VIEW [dbo].[vw_NetInventoryStatus]
AS
SELECT 
    I.ItemCode AS [Ürün Kodu],
    I.ItemDescription AS [Ürün Adı],
    W.WarehouseCode AS [Depo Kodu],
    W.WarehouseDescription AS [Depo Adı],
    SUM(CASE WHEN IE.Direction = 1 THEN IE.Qty ELSE -IE.Qty END) AS [Fiili Stok],
    -- Rezerve edilen e-ticaret siparişlerini düşelim
    ISNULL((SELECT SUM(R.Qty) FROM tbReservedOrders R WHERE R.ItemID = I.ItemID AND R.WarehouseID = W.WarehouseID), 0) AS [Rezerve Stok],
    -- Fiili Stok - Rezerve Stok = Net Satılabilir Stok
    SUM(CASE WHEN IE.Direction = 1 THEN IE.Qty ELSE -IE.Qty END) - 
    ISNULL((SELECT SUM(R.Qty) FROM tbReservedOrders R WHERE R.ItemID = I.ItemID AND R.WarehouseID = W.WarehouseID), 0) AS [Satılabilir Net Stok]
FROM tbInventoryExchange IE
INNER JOIN tbItem I ON IE.ItemID = I.ItemID
INNER JOIN tbWarehouse W ON IE.WarehouseID = W.WarehouseID
GROUP BY I.ItemCode, I.ItemDescription, W.WarehouseCode, W.WarehouseDescription;`
  },
  {
    id: 'kb-doc-3',
    title: 'fatura_kdv_yuvarlama_sorunu_case.md',
    category: 'Case Çözümü',
    description: 'E-Fatura entegratör entegrasyonunda oluşan 1 kuruşluk KDV yuvarlama hatası ve çözümü.',
    author: 'Can Özkan (Destek Mühendisi)',
    date: '15.06.2026',
    size: '4 KB',
    folderName: 'Çözümlü Case\'ler',
    content: `# E-Fatura KDV Yuvarlama Hatası Çözümü

## Sorun Tanımı
E-ticaret kanallarından (Trendyol, Hepsiburada vb.) gelen siparişler Nebim V3 ERP'ye aktarılırken, entegratör (GİB) ile Nebim KDV hesaplama matrisleri arasındaki 1 kuruşluk (0.01 TL) yuvarlama uyuşmazlığından dolayı e-faturanın reddedilmesi veya taslağa düşmesi.

## Neden
Nebim V3, KDV'yi her satır bazında yuvarlayarak toplarken; entegratör sistemleri toplam matrah üzerinden tek bir KDV yuvarlaması uygulamaktadır.

## Çözüm Adımları
1. Nebim V3 tarafında \`tbInvoiceLine\` tablosundaki \`VATRate\` ve yuvarlanmış \`Price\` değerleri kontrol edilir.
2. Fatura entegrasyon şeması üzerinde satır yuvarlama hassasiyetinin 4 haneye (decimal 18,4) çıkarılması sağlanır.
3. SQL Server veritabanında, entegrasyon sırasında tetiklenen \`sp_IntegratorInvoicePrecalc\` prosedüründeki yuvarlama algoritması aşağıdaki T-SQL bloğu ile güncellenir:

\`\`\`sql
-- Çözüm SQL Yaması:
UPDATE tbInvoiceLine
SET Price = ROUND(Price, 4),
    VATAmount = ROUND((Price * Qty) * (VATRate / 100.0), 2)
WHERE InvoiceHeaderID = @InvoiceHeaderID;
\`\`\``
  },
  {
    id: 'kb-doc-4',
    title: 'nebim_v3_cari_adres_prosedur.sql',
    category: 'ERP Mantığı',
    description: 'Müşteri cari kartlarına bağlı sevk adreslerinin toplu güncellenmesi ve ERP adres şablon entegrasyonu.',
    author: 'Hasan Demir (Sistem Çözüm Mimarı)',
    date: '10.05.2026',
    size: '14 KB',
    folderName: 'SQL Prosedürleri',
    content: `-- =============================================
-- Author:      Hasan Demir
-- Create date: 2026-05-10
-- Description: Müşteri Sevk Adreslerinin Standart ERP Adres Şablonuna Göre Toplu Güncellenmesi
-- =============================================
CREATE PROCEDURE [dbo].[sp_BulkUpdateCustomerShipAddresses]
    @CustomerCode VARCHAR(30),
    @NewDistrict VARCHAR(100),
    @NewCity VARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- tbCustomer tablosundaki cariyi doğrulayalım
    IF EXISTS (SELECT 1 FROM tbCustomer WHERE CustomerCode = @CustomerCode)
    BEGIN
        -- Cari adrese bağlı sevk ve fatura adreslerinin güncellenmesi
        UPDATE tbCustomer
        SET Address = CONCAT(Address, ' ', @NewDistrict, ' / ', @NewCity),
            TaxOffice = COALESCE(TaxOffice, 'Belirtilmemiş')
        WHERE CustomerCode = @CustomerCode;

        PRINT 'Cari adres başarıyla güncellendi.';
    END
    ELSE
    BEGIN
        RAISERROR('Hata: Belirtilen Cari Kod bulunamadı!', 16, 1);
    END
END;`
  },
  {
    id: 'kb-video-1',
    title: 'Nebim_V3_Fatura_Semasi_Egitimi.mp4',
    category: 'Eğitim Videosu',
    description: 'Nebim V3 veritabanında tbInvoiceHeader ve tbInvoiceLine tablolarının derinlemesine ilişkisel tasarımı ve sorgu optimizasyonu eğitim videosu.',
    author: 'Serkan Kaya (ERP Eğitim Lideri)',
    date: '18.06.2026',
    size: '85 MB',
    folderName: 'Video Eğitimler',
    duration: '14:25',
    content: `# Nebim V3 Fatura Şeması Eğitim Notları

## Video İçeriği Özeti
1. Fatura başlık kayıtlarının (\`tbInvoiceHeader\`) ve fatura detaylarının (\`tbInvoiceLine\`) yapısal analizi.
2. Faturaları cari hesaplar (\`tbCustomer\`) ile bağlarken kullanılacak indeksli alanların performansa etkisi.
3. KDV matrahının satır bazında hesaplanmasının incelikleri.
4. Toplu fatura raporlarında query execution plan optimizasyon yöntemleri.

[Video oynatıcıyı başlatmak için oynat butonuna basabilirsiniz.]`
  },
  {
    id: 'kb-video-2',
    title: 'SQL_Server_Index_Optimizasyonu.mp4',
    category: 'Eğitim Videosu',
    description: 'Nebim V3 ERP veritabanı sorgularını 10 kat hızlandırmak için non-clustered index ve execution plan analizi video rehberi.',
    author: 'Murat Başar (Kıdemli DB Sorumlusu)',
    date: '05.06.2026',
    size: '112 MB',
    folderName: 'Video Eğitimler',
    duration: '22:10',
    content: `# SQL Server İndeks Tasarımı & Tuning Notları

## Video İçeriği Özeti
1. Clustered vs Non-Clustered indeksler arasındaki fiziksel farklar.
2. Nebim tabiriyle "Sıkça sorgulanan cari ve stok hareketleri" için kapsayıcı indeks (Covering Index) oluşturulması.
3. Eksik indekslerin (Missing Indexes) SQL Server DMV sorguları kullanılarak otomatik tespiti.
4. Örnek sorgu analizi ve execution plan üzerindeki tablo taraması (Table Scan) sorunlarının çözülmesi.`
  }
];

const erpSchema: SchemaTable[] = [
  {
    name: 'tbItem',
    description: 'Ürün, mamul, paket ve malzeme kartlarının saklandığı ana Nebim V3 tablosu.',
    category: 'Ürün & Envanter',
    columns: [
      { name: 'ItemID', type: 'uniqueidentifier', desc: 'Benzersiz ürün sistem anahtarı (PK).', isKey: true },
      { name: 'ItemCode', type: 'nvarchar(30)', desc: 'Kullanıcı tanımlı ürün/malzeme kodu (Barkod eşleşmelerinde indeksli).' },
      { name: 'ItemDescription', type: 'nvarchar(100)', desc: 'Ürün adı / açıklaması.' },
      { name: 'ProductGroupCode', type: 'nvarchar(20)', desc: 'Ürün hiyerarşik grup kodu (Kategori filtresi).' },
      { name: 'CreatedDate', type: 'datetime', desc: 'Kartın sisteme kayıt tarihi.' }
    ],
    joinExample: `SELECT I.ItemCode, I.ItemDescription, B.Barcode 
FROM tbItem I
LEFT JOIN tbBarcode B ON I.ItemID = B.ItemID
WHERE I.ItemCode = 'URUN-001';`
  },
  {
    name: 'tbCustomer',
    description: 'Tüm müşteri, tedarikçi, şube ve aracı kurum cari kartlarının barındırıldığı finans tablosu.',
    category: 'Finans & Cari',
    columns: [
      { name: 'CustomerID', type: 'uniqueidentifier', desc: 'Benzersiz cari hesap sistem anahtarı (PK).', isKey: true },
      { name: 'CustomerCode', type: 'nvarchar(30)', desc: 'Cari kod (Muhasebe kodu eşleşmelerinde kullanılır).' },
      { name: 'CustomerName', type: 'nvarchar(100)', desc: 'Müşteri ünvanı / adı soyadı.' },
      { name: 'TaxNumber', type: 'nvarchar(15)', desc: 'Vergi kimlik numarası veya T.C. Kimlik No.' },
      { name: 'TaxOffice', type: 'nvarchar(50)', desc: 'Vergi dairesi.' },
      { name: 'Address', type: 'nvarchar(250)', desc: 'Fatura veya birincil iletişim adresi.' }
    ],
    joinExample: `SELECT C.CustomerCode, C.CustomerName, H.InvoiceNumber, H.InvoiceDate
FROM tbCustomer C
INNER JOIN tbInvoiceHeader H ON C.CustomerID = H.CustomerID;`
  },
  {
    name: 'tbInvoiceHeader',
    description: 'ERP faturalarının (Satış, Satın Alma, İade) başlık ve genel özet kayıtlarının saklandığı ana tablo.',
    category: 'Satış & Fatura',
    columns: [
      { name: 'InvoiceHeaderID', type: 'uniqueidentifier', desc: 'Fatura başlık benzersiz anahtarı (PK).', isKey: true },
      { name: 'CustomerID', type: 'uniqueidentifier', desc: 'Faturanın kesildiği cari kart anahtarı (FK -> tbCustomer).' },
      { name: 'InvoiceNumber', type: 'nvarchar(20)', desc: 'Resmi fatura / irsaliye numarası.' },
      { name: 'InvoiceDate', type: 'datetime', desc: 'Fatura düzenleme tarihi.' },
      { name: 'IsCompleted', type: 'bit', desc: 'Faturanın tamamlanıp muhasebeleştiğini gösteren durum biti (1: Aktif, 0: Taslak).' }
    ],
    joinExample: `SELECT H.InvoiceNumber, H.InvoiceDate, SUM(L.Qty * L.Price) AS ToplamMatrah
FROM tbInvoiceHeader H
INNER JOIN tbInvoiceLine L ON H.InvoiceHeaderID = L.InvoiceHeaderID
GROUP BY H.InvoiceNumber, H.InvoiceDate;`
  },
  {
    name: 'tbInvoiceLine',
    description: 'Fatura detay satırları; hangi üründen, kaç miktar, hangi birim fiyattan ve KDV oranından satıldığını saklar.',
    category: 'Satış & Fatura',
    columns: [
      { name: 'InvoiceLineID', type: 'uniqueidentifier', desc: 'Benzersiz fatura satır anahtarı (PK).', isKey: true },
      { name: 'InvoiceHeaderID', type: 'uniqueidentifier', desc: 'Bağlı olduğu fatura başlığı (FK -> tbInvoiceHeader).' },
      { name: 'ItemID', type: 'uniqueidentifier', desc: 'Satışı yapılan ürünün anahtarı (FK -> tbItem).' },
      { name: 'Qty', type: 'decimal(18,4)', desc: 'İşlem miktarı / adet.' },
      { name: 'Price', type: 'decimal(18,2)', desc: 'Birim satış fiyatı.' },
      { name: 'VATRate', type: 'decimal(18,2)', desc: 'Uygulanan KDV oranı yüzdesi (%)' }
    ],
    joinExample: `SELECT H.InvoiceNumber, I.ItemDescription, L.Qty, L.Price, L.VATRate
FROM tbInvoiceLine L
INNER JOIN tbInvoiceHeader H ON L.InvoiceHeaderID = H.InvoiceHeaderID
INNER JOIN tbItem I ON L.ItemID = I.ItemID;`
  },
  {
    name: 'tbBarcode',
    description: 'Ürünlere tanımlanmış tüm barkod numaralarını saklayan tablo. Bir ürüne birden fazla barkod bağlanabilir.',
    category: 'Ürün & Envanter',
    columns: [
      { name: 'Barcode', type: 'nvarchar(30)', desc: 'Fiziksel barkod numarası (PK).', isKey: true },
      { name: 'ItemID', type: 'uniqueidentifier', desc: 'Barkodun bağlı olduğu ana ürünün ID referansı (FK -> tbItem).' }
    ],
    joinExample: `SELECT B.Barcode, I.ItemCode, I.ItemDescription
FROM tbBarcode B
INNER JOIN tbItem I ON B.ItemID = I.ItemID;`
  },
  {
    name: 'tbInventoryExchange',
    description: 'Stokların depolar, şubeler arası tüm giriş, çıkış ve aktarım hareketlerini saklayan depo işlem tablosu.',
    category: 'Depo & Envanter',
    columns: [
      { name: 'InventoryExchangeID', type: 'uniqueidentifier', desc: 'Benzersiz stok hareket anahtarı (PK).', isKey: true },
      { name: 'ItemID', type: 'uniqueidentifier', desc: 'Stok hareketi gören ürün kartı ID referansı (FK -> tbItem).' },
      { name: 'WarehouseID', type: 'uniqueidentifier', desc: 'İşlemin gerçekleştiği depo anahtarı (FK -> tbWarehouse).' },
      { name: 'Qty', type: 'decimal(18,4)', desc: 'İşlem miktarı.' },
      { name: 'Direction', type: 'tinyint', desc: 'Stok hareket yönü (1: Giriş / Stok Artışı, 2: Çıkış / Stok Azalışı).' }
    ],
    joinExample: `SELECT W.WarehouseDescription, I.ItemDescription, 
       SUM(CASE WHEN IE.Direction = 1 THEN IE.Qty ELSE -IE.Qty END) AS MevcutStok
FROM tbInventoryExchange IE
INNER JOIN tbItem I ON IE.ItemID = I.ItemID
INNER JOIN tbWarehouse W ON IE.WarehouseID = W.WarehouseID
GROUP BY W.WarehouseDescription, I.ItemDescription;`
  }
];

const initialProcedures: DBProcedure[] = [
  {
    name: 'sp_SyncPOSSalesToMerkez',
    description: 'Mağaza kasalarından gelen anlık perakende satış faturaları ve fişlerini merkez SQL veri tabanına aktarır.',
    targetTable: 'tbPOSSalesHeader / tbInvoiceHeader',
    category: 'Sipariş Entegrasyonu',
    code: `-- =============================================
-- Author:      Murat Başar
-- Create date: 2026-06-24
-- Description: Mağaza POS Satış Verisi Merkez Senkronizasyon Job'ı
-- =============================================
CREATE PROCEDURE [dbo].[sp_SyncPOSSalesToMerkez]
    @StartDate DATETIME,
    @EndDate DATETIME
AS
BEGIN
    SET NOCOUNT ON;

    -- Mağaza kasalarından merkez tbInvoiceHeader ve tbInvoiceLine'a veri aktarımı
    INSERT INTO tbInvoiceHeader (InvoiceHeaderID, CustomerID, InvoiceDate, InvoiceNumber, IsCompleted)
    SELECT 
        NEWID(), 
        C.CustomerID, 
        P.SaleDate, 
        P.ReceiptNo, 
        1
    FROM tbPOSSalesHeader P
    INNER JOIN tbCustomer C ON P.CustomerCode = C.CustomerCode
    WHERE P.SaleDate BETWEEN @StartDate AND @EndDate
      AND NOT EXISTS (
          SELECT 1 FROM tbInvoiceHeader H 
          WHERE H.InvoiceNumber = P.ReceiptNo
      );

    -- Detay satırlarının senkronizasyonu
    INSERT INTO tbInvoiceLine (InvoiceLineID, InvoiceHeaderID, ItemID, Qty, Price, VATRate)
    SELECT 
        NEWID(),
        H.InvoiceHeaderID,
        I.ItemID,
        D.Quantity,
        D.UnitPrice,
        D.VATRate
    FROM tbPOSSalesDetail D
    INNER JOIN tbPOSSalesHeader P ON D.POSSalesHeaderID = P.POSSalesHeaderID
    INNER JOIN tbInvoiceHeader H ON H.InvoiceNumber = P.ReceiptNo
    INNER JOIN tbItem I ON D.Barcode = I.Barcode
    WHERE P.SaleDate BETWEEN @StartDate AND @EndDate;
    
    PRINT 'POS Senkronizasyonu başarıyla tamamlandı.';
END;`
  },
  {
    name: 'sp_BulkUpdateCustomerShipAddresses',
    description: 'Müşteri cari kartlarına bağlı sevk adreslerinin toplu güncellenmesi ve ERP adres şablonuyla senkronizasyonu.',
    targetTable: 'tbCustomer',
    category: 'Cari Hesap',
    code: `-- =============================================
-- Author:      Hasan Demir
-- Create date: 2026-05-10
-- Description: Müşteri Sevk Adreslerinin Standart ERP Adres Şablonuna Göre Toplu Güncellenmesi
-- =============================================
CREATE PROCEDURE [dbo].[sp_BulkUpdateCustomerShipAddresses]
    @CustomerCode VARCHAR(30),
    @NewDistrict VARCHAR(100),
    @NewCity VARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM tbCustomer WHERE CustomerCode = @CustomerCode)
    BEGIN
        UPDATE tbCustomer
        SET Address = CONCAT(Address, ' ', @NewDistrict, ' / ', @NewCity),
            TaxOffice = COALESCE(TaxOffice, 'Belirtilmemiş')
        WHERE CustomerCode = @CustomerCode;

        PRINT 'Cari adres başarıyla güncellendi.';
    END
    ELSE
    BEGIN
        RAISERROR('Hata: Belirtilen Cari Kod bulunamadı!', 16, 1);
    END
END;`
  },
  {
    name: 'sp_CalculateCustomerAging',
    description: 'Müşteri açık hesap ve vadeli borçlarının gün bazlı yaşlandırılmasını ve bakiye raporunu oluşturur.',
    targetTable: 'tbCustomerTransactions',
    category: 'Finans',
    code: `-- =============================================
-- Author:      Ahmet Aksoy
-- Create date: 2026-06-15
-- Description: Müşteri Vade ve Yaşlandırma Analizi
-- =============================================
CREATE PROCEDURE [dbo].[sp_CalculateCustomerAging]
    @CustomerID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        C.CustomerCode,
        C.CustomerName,
        SUM(T.Amount) AS ToplamBakiye,
        SUM(CASE WHEN DATEDIFF(day, T.DueDate, GETDATE()) <= 30 THEN T.Amount ELSE 0 END) AS [0_30_Gun],
        SUM(CASE WHEN DATEDIFF(day, T.DueDate, GETDATE()) BETWEEN 31 AND 60 THEN T.Amount ELSE 0 END) AS [31_60_Gun],
        SUM(CASE WHEN DATEDIFF(day, T.DueDate, GETDATE()) BETWEEN 61 AND 90 THEN T.Amount ELSE 0 END) AS [61_90_Gun],
        SUM(CASE WHEN DATEDIFF(day, T.DueDate, GETDATE()) > 90 THEN T.Amount ELSE 0 END) AS [90_Arti_Gun]
    FROM tbCustomer C
    INNER JOIN tbCustomerTransactions T ON C.CustomerID = T.CustomerID
    WHERE C.CustomerID = @CustomerID
    GROUP BY C.CustomerCode, C.CustomerName;
END;`
  },
  {
    name: 'sp_UpdateItemPriceBulk',
    description: 'Belirli bir ürün grubu veya marka altındaki tüm ürünlerin satış fiyatlarını toplu oranda günceller.',
    targetTable: 'tbItemPrices',
    category: 'Fiyat Yönetimi',
    code: `-- =============================================
-- Author:      Sibel Yıldız
-- Create date: 2026-06-12
-- Description: Toplu Ürün Fiyat Güncelleme ve Loglama
-- =============================================
CREATE PROCEDURE [dbo].[sp_UpdateItemPriceBulk]
    @ProductGroupCode NVARCHAR(20),
    @PercentageChange DECIMAL(5,2),
    @PriceTypeCode NVARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- Eski fiyatları fiyat geçmişi tablosuna arşivleyelim
    INSERT INTO tbItemPriceHistory (ItemID, OldPrice, PriceTypeCode, ChangeDate)
    SELECT ItemID, SalesPrice, PriceTypeCode, GETDATE()
    FROM tbItemPrices
    WHERE ItemID IN (SELECT ItemID FROM tbItem WHERE ProductGroupCode = @ProductGroupCode)
      AND PriceTypeCode = @PriceTypeCode;

    -- Yeni fiyatları uygulayalım
    UPDATE P
    SET P.SalesPrice = P.SalesPrice * (1 + (@PercentageChange / 100.0))
    FROM tbItemPrices P
    INNER JOIN tbItem I ON P.ItemID = I.ItemID
    WHERE I.ProductGroupCode = @ProductGroupCode
      AND P.PriceTypeCode = @PriceTypeCode;

    PRINT 'Toplu fiyat güncelleme başarıyla tamamlandı.';
END;`
  }
];

const initialTriggers: DBTrigger[] = [
  {
    name: 'tr_UpdateInventoryOnExchange',
    description: 'Envanter hareketleri tablosuna yeni bir kayıt girildiğinde veya güncellendiğinde, ilgili deponun güncel stok miktarını otomatik revize eder.',
    targetTable: 'tbInventoryExchange',
    category: 'Envanter',
    code: `-- =============================================
-- Author:      Murat Başar
-- Create date: 2026-06-18
-- Description: Envanter Hareketi Sonrası Stok Miktarı Güncelleme
-- =============================================
CREATE TRIGGER [dbo].[tr_UpdateInventoryOnExchange]
ON [dbo].[tbInventoryExchange]
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Yeni envanter kayıtlarına göre mevcut stok durumunu güncelle
    UPDATE S
    SET S.CurrentStock = S.CurrentStock + (CASE WHEN I.Direction = 1 THEN I.Qty ELSE -I.Qty END)
    FROM tbInventoryStatus S
    INNER JOIN inserted I ON S.ItemID = I.ItemID AND S.WarehouseID = I.WarehouseID;
END;`
  },
  {
    name: 'tr_ControlCustomerRiskLimit',
    description: 'Yeni bir satış siparişi girildiğinde cari hesabın risk limitini ve açık bakiye durumunu kontrol ederek aşım durumunda siparişi otomatik bloke eder.',
    targetTable: 'tbOrderHeader',
    category: 'Risk Yönetimi',
    code: `-- =============================================
-- Author:      Elif Yılmaz
-- Create date: 2026-05-28
-- Description: Cari Risk Limit Aşımında Sipariş Bloke Tetikleyicisi
-- =============================================
CREATE TRIGGER [dbo].[tr_ControlCustomerRiskLimit]
ON [dbo].[tbOrderHeader]
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1 
        FROM inserted O
        INNER JOIN tbCustomer C ON O.CustomerID = C.CustomerID
        WHERE (C.OpenBalance + O.TotalAmount) > C.RiskLimit
    )
    BEGIN
        -- Siparişi bloke durumuna alalım
        UPDATE O
        SET O.IsBlocked = 1,
            O.BlockReason = 'Cari Risk Limiti Aşıldı'
        FROM tbOrderHeader O
        INNER JOIN inserted I ON O.OrderHeaderID = I.OrderHeaderID;

        PRINT 'Uzak Bağlantı Uyarısı: Risk limiti aşıldığı için sipariş bloke edildi.';
    END;
END;`
  },
  {
    name: 'tr_LogCustomerChanges',
    description: 'Cari kart bilgilerinde (Vergi Dairesi, Vergi No, Ünvan vb.) yapılan her türlü değişikliği tarih, kullanıcı ve eski-yeni değerleriyle log tablosuna arşivler.',
    targetTable: 'tbCustomer',
    category: 'Güvenlik & Log',
    code: `-- =============================================
-- Author:      Ahmet Aksoy
-- Create date: 2026-04-15
-- Description: Müşteri Kartı Değişiklik Tarihçesi Loglama
-- =============================================
CREATE TRIGGER [dbo].[tr_LogCustomerChanges]
ON [dbo].[tbCustomer]
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO tbCustomerLog (CustomerID, ColumnChanged, OldValue, NewValue, UpdateDate, UpdatedBy)
    SELECT 
        I.CustomerID,
        'TaxNumber',
        D.TaxNumber,
        I.TaxNumber,
        GETDATE(),
        SYSTEM_USER
    FROM inserted I
    INNER JOIN deleted D ON I.CustomerID = D.CustomerID
    WHERE I.TaxNumber <> D.TaxNumber;
END;`
  }
];

export default function AIQueryModule({ onShowToast, imageUrl }: AIQueryModuleProps) {
  // Navigation tabs - updated for customized non-AI structure
  const [activeTab, setActiveTab] = useState<'chat' | 'reports' | 'procedures' | 'triggers' | 'files'>('chat');
  
  // Drag & drop state
  const [isDragging, setIsDragging] = useState(false);
  
  // Custom Knowledge Base documents state
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(initialDocuments);

  // Folder navigation structure
  const [selectedFolder, setSelectedFolder] = useState<string>('Tümü');
  const [newFolderName, setNewFolderName] = useState('');
  const [customFolders, setCustomFolders] = useState<string[]>(['SQL Prosedürleri', 'Haftalık Raporlar', 'Çözümlü Case\'ler', 'Video Eğitimler']);

  // Video Playing Simulator States
  const [activeVideo, setActiveVideo] = useState<KnowledgeDocument | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState('1.0x');

  // Support Chat states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'msg-1',
        sender: 'ai',
        text: 'Selam! Yenilenen **Sql & Nebim Rapor Sorguları** panelimize hoş geldiniz. \n\nBuradan sistem destek taleplerine yanıt bulabilir, **Nebim Rapor Sorguları**, **StoreProcedure** ve **Triggerlar** sekmelerinden hazır SQL ve entegrasyon şablonlarına anında erişebilirsiniz. Ayrıca **NebimDosyalar** sekmesinden önemli belgelerinizi güvenle yönetebilirsiniz. Sorularınızı buraya iletebilirsiniz!',
        timestamp: 'Şimdi'
      }
    ];
  });
  const [isAiResponding, setIsAiResponding] = useState(false);

  // Data Dictionary / Reports Tab states
  const [selectedTable, setSelectedTable] = useState<SchemaTable>(erpSchema[0]);
  const [dictionarySearch, setDictionarySearch] = useState('');

  // Procedures Tab states
  const [selectedProcedure, setSelectedProcedure] = useState<DBProcedure>(initialProcedures[0]);
  const [procedureSearch, setProcedureSearch] = useState('');

  // Triggers Tab states
  const [selectedTrigger, setSelectedTrigger] = useState<DBTrigger>(initialTriggers[0]);
  const [triggerSearch, setTriggerSearch] = useState('');

  // Document Management Tab states
  const [docSearch, setDocSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(initialDocuments[0]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadFileType, setUploadFileType] = useState<'file' | 'folder' | 'video'>('file');

  const [newDocForm, setNewDocForm] = useState({
    title: '',
    category: 'SQL' as 'SQL' | 'Rapor' | 'Case Çözümü' | 'ERP Mantığı' | 'Eğitim Videosu',
    description: '',
    content: '',
    folderName: 'SQL Prosedürleri',
    duration: '05:00'
  });

  // Cloud Storage Sync Simulation States
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'success'>('idle');
  const [cloudSyncProgress, setCloudSyncProgress] = useState(0);
  const [cloudProvider, setCloudProvider] = useState<'supabase' | 'firebase' | 'cloudinary' | 'gdrive'>('firebase');

  // System activity logs state
  const [memoryLogs, setMemoryLogs] = useState<string[]>([
    '⚙️ Entegre Sistem Veritabanı Motoru aktif hale getirildi.',
    '📊 Veritabanı şema kütüphanesi (6 ana tablo) sisteme entegre edildi.',
    '📁 Klasörleme yapısı ve döküman arşiv modülleri eşlendi.',
    `💾 Hazır ${initialDocuments.length} döküman, klasör ve entegrasyon şablonu dizine alındı.`
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiResponding]);

  // Real-time Firestore sync & seeding
  useEffect(() => {
    const syncWithFirestore = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "kb_documents"));
        if (querySnapshot.empty) {
          // If Firestore is empty, seed it with initialDocuments so that we have ready, beautiful assets
          for (const docItem of initialDocuments) {
            await setDoc(doc(db, "kb_documents", docItem.id), docItem);
          }
          setDocuments(initialDocuments);
          setMemoryLogs(prev => [
            ...prev,
            "🔥 [BULUT VERİTABANI SEED]: Hazır dökümanlar bulut veri deposuna (Firebase) başarıyla aktarıldı."
          ]);
        } else {
          const cloudDocs: KnowledgeDocument[] = [];
          querySnapshot.forEach((docSnap) => {
            cloudDocs.push(docSnap.data() as KnowledgeDocument);
          });
          setDocuments(cloudDocs);
          if (cloudDocs.length > 0) {
            setSelectedDoc(cloudDocs[0]);
          }
          setMemoryLogs(prev => [
            ...prev,
            `☁️ [BULUT SENKRONİZASYONU]: ${cloudDocs.length} adet dosya ve döküman Firebase Firestore üzerinden anlık senkronize edildi.`
          ]);
        }
      } catch (err) {
        console.error("Firebase fetch error:", err);
        onShowToast("Bulut sunucusuna bağlanılamadı, lokal veriler kullanılıyor.", "error");
        
        // Fallback to local storage
        const saved = localStorage.getItem('erp_kb_documents_v2');
        if (saved) {
          setDocuments(JSON.parse(saved));
        }
      }
    };
    syncWithFirestore();
  }, []);

  // Backup fallback to localStorage
  useEffect(() => {
    if (documents && documents.length > 0 && documents !== initialDocuments) {
      localStorage.setItem('erp_kb_documents_v2', JSON.stringify(documents));
    }
  }, [documents]);

  // Drag and drop handler logic
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await uploadFileFromDragAndDrop(file);
    }
  };

  const uploadFileFromDragAndDrop = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(10);
    onShowToast(`'${file.name}' buluta yükleniyor...`, 'info');

    try {
      const fileName = file.name;
      const fileSizeString = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${Math.ceil(file.size / 1024)} KB`;
      
      const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';

      // Determine category and folder based on extension
      let category: 'SQL' | 'Rapor' | 'Case Çözümü' | 'ERP Mantığı' | 'Eğitim Videosu' = 'SQL';
      let folderName = 'SQL Prosedürleri';

      if (fileExtension === 'sql') {
        category = 'SQL';
        folderName = 'SQL Prosedürleri';
      } else if (fileExtension === 'mp4' || fileExtension === 'mov') {
        category = 'Eğitim Videosu';
        folderName = 'Video Eğitimler';
      } else if (fileExtension === 'md' || fileExtension === 'txt') {
        category = 'Case Çözümü';
        folderName = "Çözümlü Case'ler";
      } else {
        category = 'Rapor';
        folderName = 'Haftalık Raporlar';
      }

      setUploadProgress(40);

      // Read text contents
      let fileContent = '';
      if (['sql', 'txt', 'md', 'xml', 'json', 'html', 'css', 'js', 'ts'].includes(fileExtension)) {
        fileContent = await file.text();
      } else {
        fileContent = `# ${fileName}\n\nBu dosya (${fileExtension.toUpperCase()}) buluta başarıyla yüklendi.\nBoyut: ${fileSizeString}\nTür: ${file.type || 'Bilinmeyen'}`;
      }

      setUploadProgress(65);

      // Try uploading to Firebase Storage
      let downloadUrl = '';
      try {
        const storageRef = ref(storage, `documents/${Date.now()}_${fileName}`);
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        await new Promise<void>((resolve, reject) => {
          uploadTask.on('state_changed', 
            (snapshot) => {
              const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 30) + 65; // scaled 65% to 95%
              setUploadProgress(progress);
            }, 
            (error) => {
              console.warn("Storage upload restricted/failed. Saving text metadata in Firestore.", error);
              resolve(); // Fallback cleanly
            }, 
            () => {
              getDownloadURL(uploadTask.snapshot.ref).then((url) => {
                downloadUrl = url;
                resolve();
              });
            }
          );
        });
      } catch (storageErr) {
        console.warn("Storage error skipped:", storageErr);
      }

      const docId = `kb-doc-${Date.now()}`;
      const newDoc: KnowledgeDocument = {
        id: docId,
        title: fileName,
        category: category,
        description: `'${fileName}' dosyası drag-and-drop ile sürüklenip bırakılarak Firebase bulut katmanına yüklendi.`,
        content: fileContent,
        author: 'Sistem Yöneticisi (Siz)',
        date: new Date().toLocaleDateString('tr-TR'),
        size: fileSizeString,
        folderName: folderName,
        videoUrl: downloadUrl || undefined,
        duration: category === 'Eğitim Videosu' ? '02:15' : undefined
      };

      // Save to Firestore
      await setDoc(doc(db, "kb_documents", docId), newDoc);

      setUploadProgress(100);
      setDocuments(prev => [newDoc, ...prev]);
      setSelectedDoc(newDoc);
      setIsUploading(false);
      setUploadProgress(null);

      onShowToast(`'${fileName}' buluta başarıyla yüklendi ve sistem dizinine eklendi!`, 'success');

      setMemoryLogs(prevLogs => [
        ...prevLogs,
        `🚀 [DRAG & DROP BULUT AKTARIMI]: "${fileName}" başarıyla Firebase'e yüklendi.`,
        `📁 Sistem motoru yeni döküman yapısını ve SQL şablonlarını modelledi.`
      ]);

    } catch (error) {
      console.error("Upload failed:", error);
      onShowToast("Dosya yüklenirken bir hata oluştu.", "error");
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // Video progress simulator loop
  useEffect(() => {
    let interval: any;
    if (isVideoPlaying && activeVideo) {
      interval = setInterval(() => {
        setVideoProgress(prev => {
          if (prev >= 100) {
            setIsVideoPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isVideoPlaying, activeVideo]);

  // Handle Cloud Sync Simulator Execution
  const triggerCloudSync = () => {
    setCloudSyncStatus('syncing');
    setCloudSyncProgress(0);
    onShowToast('Bulut arşiv senkronizasyonu başlatıldı...', 'info');

    const interval = setInterval(() => {
      setCloudSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setCloudSyncStatus('success');
          onShowToast('Tüm arşiv bulut depolama sunucularıyla başarıyla senkronize edildi!', 'success');
          
          setMemoryLogs(prevLogs => [
            ...prevLogs,
            `☁️ [BULUT SENKRONİZASYONU]: ${documents.length} adet dosya ve video ${cloudProvider.toUpperCase()} Storage alanına güvenle aktarıldı.`,
            '🔒 SSL/TLS şifreli bağlantı doğrulaması yapıldı.'
          ]);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  // Handle chat submission
  const handleSendMessage = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const messageToSend = customPrompt || chatInput;
    if (!messageToSend.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: messageToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setChatInput('');
    setIsAiResponding(true);

    // Update memory logs visually
    setMemoryLogs(prev => [
      ...prev,
      `🔍 "${messageToSend.substring(0, 30)}..." sorgusu analiz ediliyor...`,
      '⚡ İlişkisel veritabanı şeması ve yüklenen dökümanlar taranıyor...'
    ]);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: messageToSend,
          knowledgeBase: documents
        })
      });

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.answer || 'Üzgünüm, şu anda yanıt oluşturamıyorum. Lütfen tekrar deneyin.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, aiMsg]);
      
      setMemoryLogs(prev => [
        ...prev,
        '💡 Teknik çözüm başarıyla sentezlendi ve destek paneline iletildi.'
      ]);
    } catch (err: any) {
      console.error(err);
      onShowToast('Sistem destek yanıtı alınırken bir hata oluştu.', 'error');
    } finally {
      setIsAiResponding(false);
    }
  };

  // Create custom folder
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) {
      onShowToast('Lütfen geçerli bir klasör adı yazın.', 'error');
      return;
    }
    if (customFolders.includes(newFolderName.trim())) {
      onShowToast('Bu klasör zaten mevcut.', 'error');
      return;
    }
    setCustomFolders([...customFolders, newFolderName.trim()]);
    setNewFolderName('');
    onShowToast('Yeni klasör başarıyla oluşturuldu!', 'success');
  };

  // Real Firestore Document and Video upload handler
  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    const { title, category, description, content, folderName, duration } = newDocForm;
    if (!title || !description) {
      onShowToast('Lütfen gerekli alanları doldurun.', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const suffix = uploadFileType === 'video' ? 'mp4' : (category === 'SQL' ? 'sql' : 'md');
      const formattedTitle = title.includes('.') ? title : `${title}.${suffix}`;
      const docId = `kb-doc-${Date.now()}`;

      setUploadProgress(50);

      const newDoc: KnowledgeDocument = {
        id: docId,
        title: formattedTitle,
        category: uploadFileType === 'video' ? 'Eğitim Videosu' : category,
        description,
        content: content || `# ${formattedTitle}\n\nYüklenen dosya içeriği sisteme başarıyla endekslendi.`,
        author: 'Destek Ekibi (Siz)',
        date: new Date().toLocaleDateString('tr-TR'),
        size: uploadFileType === 'video' ? '45 MB' : `${Math.ceil((content?.length || 500) / 1024)} KB`,
        folderName: uploadFileType === 'video' ? 'Video Eğitimler' : folderName,
        duration: uploadFileType === 'video' ? duration : undefined
      };

      // Save metadata to Firestore
      await setDoc(doc(db, "kb_documents", docId), newDoc);

      setUploadProgress(100);
      setDocuments(prev => [newDoc, ...prev]);
      setSelectedDoc(newDoc);
      setIsUploading(false);
      setUploadProgress(null);
      setNewDocForm({ 
        title: '', 
        category: 'SQL', 
        description: '', 
        content: '', 
        folderName: 'SQL Prosedürleri', 
        duration: '05:00' 
      });
      
      onShowToast(`${uploadFileType === 'video' ? 'Video' : 'Dosya'} başarıyla bulut arşive kaydedildi ve sistem kütüphanesine alındı!`, 'success');

      setMemoryLogs(prevLogs => [
        ...prevLogs,
        `📁 [BULUT YÜKLEMESİ TAMAMLANDI]: "${newDoc.title}" Firebase veritabanına kaydedildi.`,
        `📁 Sistem "${newDoc.title}" dosyasını taradı ve ilişkilerini modelledi.`
      ]);
    } catch (err) {
      console.error("Firestore upload error:", err);
      onShowToast("Bulut tabanına yüklenirken bir hata oluştu.", "error");
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleDeleteDocument = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "kb_documents", id));
      const filtered = documents.filter(d => d.id !== id);
      setDocuments(filtered);
      if (selectedDoc?.id === id) {
        setSelectedDoc(filtered.length > 0 ? filtered[0] : null);
      }
      onShowToast('Belge bulut arşivden ve sistem kütüphanesinden silindi.', 'info');
      setMemoryLogs(prev => [
        ...prev,
        '🗑️ Belge bulut kütüphanesinden silindi. Sistem dizini güncellendi.'
      ]);
    } catch (err) {
      console.error("Firestore delete error:", err);
      onShowToast("Belge buluttan silinirken bir hata oluştu.", "error");
    }
  };

  // Helper to parse and render markdown nicely
  const renderFormattedText = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match ? match[1] : '';
        const code = match ? match[2].trim() : part.replace(/```/g, '').trim();
        return (
          <div key={index} className="my-3.5 rounded-2xl overflow-hidden border border-slate-800 bg-[#060a14] shadow-2xl font-mono text-xs">
            <div className="bg-slate-900/95 px-4 py-2.5 flex justify-between items-center border-b border-slate-800/80">
              <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" />
                {language || 'code'}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(code);
                  onShowToast('Kod başarıyla panoya kopyalandı.', 'success');
                }}
                className="text-slate-400 hover:text-white transition-all flex items-center gap-1.5 text-[10px] bg-slate-950 px-2.5 py-1 rounded border border-slate-800 hover:border-slate-700 cursor-pointer select-none active:scale-95"
              >
                <Copy className="w-3 h-3" />
                Kopyala
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-emerald-400 leading-relaxed whitespace-pre font-mono selection:bg-emerald-500/15">
              {code}
            </pre>
          </div>
        );
      } else {
        const textParts = part.split(/(\*\*.*?\*\*)/g);
        return (
          <span key={index} className="whitespace-pre-wrap leading-relaxed text-slate-100 text-[12px] sm:text-xs">
            {textParts.map((tPart, tIndex) => {
              if (tPart.startsWith('**') && tPart.endsWith('**')) {
                return <strong key={tIndex} className="font-extrabold text-amber-400 text-shadow-sm">{tPart.slice(2, -2)}</strong>;
              }
              return tPart;
            })}
          </span>
        );
      }
    });
  };

  // Filters
  const filteredTables = erpSchema.filter(t => 
    t.name.toLowerCase().includes(dictionarySearch.toLowerCase()) || 
    t.description.toLowerCase().includes(dictionarySearch.toLowerCase()) || 
    t.category.toLowerCase().includes(dictionarySearch.toLowerCase())
  );

  // Filter documents by selected folder and search input
  const filteredDocs = documents.filter(d => {
    const matchesFolder = selectedFolder === 'Tümü' || d.folderName === selectedFolder;
    const matchesSearch = d.title.toLowerCase().includes(docSearch.toLowerCase()) || 
                          d.description.toLowerCase().includes(docSearch.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="bg-[#0b0f19]/90 backdrop-blur-md rounded-2xl border border-amber-500/20 overflow-hidden font-sans shadow-2xl flex flex-col h-full w-full" id="module-database">
      {/* 3D HD Title Bar Banner */}
      <div className="bg-gradient-to-r from-amber-950/60 via-slate-900/40 to-slate-950/80 px-4 py-3.5 border-b border-amber-500/10 flex justify-between items-center shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-3">
          {imageUrl && (
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-500/30 bg-slate-950/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] shrink-0">
              <img 
                src={imageUrl} 
                alt="SQL Icon" 
                className="w-full h-full object-cover scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
          <div>
            <h3 className="text-white font-display font-bold tracking-wider text-[11px] sm:text-xs uppercase bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              SQL & NEBİM RAPOR SORGULARI
            </h3>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <span className="text-[9px] text-amber-400 font-mono tracking-widest bg-amber-500/5 px-2.5 py-1 rounded-full border border-amber-500/15 uppercase font-semibold">Nebim ERP Engine</span>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
        </div>
      </div>

      {/* Modern High-Contrast 3D Navigation tabs row */}
      <div className="flex border-b border-slate-900/80 bg-slate-950/60 p-1.5 gap-1.5 shrink-0 overflow-x-auto shadow-inner">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] sm:text-xs font-bold rounded-xl transition-all uppercase tracking-wider select-none cursor-pointer active:scale-95 whitespace-nowrap ${
            activeTab === 'chat' 
              ? 'text-amber-400 bg-gradient-to-b from-amber-500/20 to-amber-500/5 border border-amber-500/30 shadow-[0_4px_12px_rgba(245,158,11,0.1)] font-extrabold' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          <span>DESTEK HATTI</span>
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] sm:text-xs font-bold rounded-xl transition-all uppercase tracking-wider select-none cursor-pointer active:scale-95 whitespace-nowrap ${
            activeTab === 'reports' 
              ? 'text-amber-400 bg-gradient-to-b from-amber-500/20 to-amber-500/5 border border-amber-500/30 shadow-[0_4px_12px_rgba(245,158,11,0.1)] font-extrabold' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-500" />
          <span>Nebim Rapor Sorguları</span>
        </button>
        <button
          onClick={() => setActiveTab('procedures')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] sm:text-xs font-bold rounded-xl transition-all uppercase tracking-wider select-none cursor-pointer active:scale-95 whitespace-nowrap ${
            activeTab === 'procedures' 
              ? 'text-amber-400 bg-gradient-to-b from-amber-500/20 to-amber-500/5 border border-amber-500/30 shadow-[0_4px_12px_rgba(245,158,11,0.1)] font-extrabold' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-amber-500" />
          <span>StoreProcedure</span>
        </button>
        <button
          onClick={() => setActiveTab('triggers')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] sm:text-xs font-bold rounded-xl transition-all uppercase tracking-wider select-none cursor-pointer active:scale-95 whitespace-nowrap ${
            activeTab === 'triggers' 
              ? 'text-amber-400 bg-gradient-to-b from-amber-500/20 to-amber-500/5 border border-amber-500/30 shadow-[0_4px_12px_rgba(245,158,11,0.1)] font-extrabold' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>Triggerlar</span>
        </button>
        <button
          onClick={() => setActiveTab('files')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] sm:text-xs font-bold rounded-xl transition-all uppercase tracking-wider select-none cursor-pointer active:scale-95 whitespace-nowrap ${
            activeTab === 'files' 
              ? 'text-amber-400 bg-gradient-to-b from-amber-500/20 to-amber-500/5 border border-amber-500/30 shadow-[0_4px_12px_rgba(245,158,11,0.1)] font-extrabold' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
          }`}
        >
          <Folder className="w-3.5 h-3.5 text-amber-500" />
          <span>NebimDosyalar</span>
          {documents.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[8px] border border-amber-500/25">{documents.length}</span>
          )}
        </button>
      </div>

      {/* Main Workspace Frame */}
      <div className="flex-1 overflow-hidden relative min-h-0 bg-slate-950/40">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: AI Chat Assistant */}
          {activeTab === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-full w-full"
            >
              {/* Info alert strip */}
              <div className="bg-blue-500/5 border-b border-blue-500/10 px-4 py-2.5 flex items-center justify-between text-[10px] text-blue-300">
                <span className="flex items-center gap-1.5 font-mono">
                  <Info className="w-3.5 h-3.5" />
                  Bu sistem, ekibin yüklediği <strong>{documents.length} özel dökümana</strong> ve Nebim V3 SQL veritabanı şema referansına eşzamanlı hakimdir.
                </span>
                <span className="text-[9px] text-slate-500 font-mono hidden sm:inline">VERİ BAĞLANTISI: AKTİF</span>
              </div>

              {/* Chat Messages Frame */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] sm:max-w-[75%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    {/* Icon bubble */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600/10 border-blue-500/20 text-blue-400' 
                        : 'bg-amber-600/15 border-amber-500/35 text-amber-400 shadow-[0_4px_10px_rgba(245,158,11,0.1)]'
                    }`}>
                      {msg.sender === 'user' ? <Terminal className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5 animate-pulse" />}
                    </div>

                    {/* Content text block */}
                    <div className="space-y-1">
                      <div className={`rounded-2xl p-3.5 shadow-xl border ${
                        msg.sender === 'user' 
                          ? 'bg-blue-600/10 border-blue-500/20 rounded-tr-none text-slate-100' 
                          : 'bg-[#101524]/90 border-slate-800/80 rounded-tl-none text-slate-100'
                      }`}>
                        {renderFormattedText(msg.text)}
                      </div>
                      <span className="text-[8px] text-slate-500 block font-mono px-1">
                        {msg.sender === 'user' ? 'Siz' : 'Entegrasyon Uzmanı'} • {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}

                {isAiResponding && (
                  <div className="flex gap-3 max-w-[75%]">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border bg-amber-600/15 border-amber-500/35 text-amber-400">
                      <Cpu className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="space-y-1">
                      <div className="bg-[#101524]/60 border border-slate-800/60 rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
                        <div className="flex gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce delay-75"></span>
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce delay-150"></span>
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce delay-225"></span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider">Sorgu analiz ediliyor ve veritabanı haritalandırılıyor...</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input form bar */}
              <form onSubmit={(e) => handleSendMessage(e)} className="p-3 border-t border-slate-900/80 bg-slate-950/40 shrink-0">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Nebim V3 veritabanı şeması, SQL prosedürleri veya genel ERP mantığı hakkında sorun..."
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-500/40 text-slate-100 rounded-xl pl-4 pr-12 py-3 text-xs focus:outline-none transition-all"
                    disabled={isAiResponding}
                  />
                  <button
                    type="submit"
                    disabled={isAiResponding || !chatInput.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex gap-2.5 mt-2 justify-center flex-wrap">
                  <span className="text-[8px] text-slate-500 uppercase font-bold tracking-wider font-mono">Hızlı Önerilenler:</span>
                  <button 
                    type="button" 
                    onClick={() => handleSendMessage(undefined, "Fatura detaylarını hangi tablolar üzerinden bağlayabilirim? Örnek JOIN yazar mısın?")}
                    className="text-[9px] text-amber-500/80 bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/30 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold"
                  >
                    Fatura JOIN Yapısı
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSendMessage(undefined, "Yüklediğimiz 'nebim_v3_pos_ciro_sync.sql' dosyasının mantığını ve amacını açıklar mısın?")}
                    className="text-[9px] text-amber-500/80 bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/30 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold"
                  >
                    POS Sync SQL Analizi
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSendMessage(undefined, "Nebim V3 ERP'de e-fatura entegrasyonunda kuruş yuvarlama sorunu nasıl çözülür?")}
                    className="text-[9px] text-amber-500/80 bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/30 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold"
                  >
                    Yuvarlama Çözümü
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* TAB 2: Schema Table Explorer & Data Dictionary */}
          {activeTab === 'reports' && (
            <motion.div 
              key="reports"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex h-full w-full divide-x divide-slate-900/80 overflow-hidden"
            >
              {/* Tables selector left rail */}
              <div className="w-80 md:w-96 flex flex-col h-full bg-slate-950/25 p-3 space-y-3 shrink-0">
                <div className="space-y-1">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">Nebim Tablo Listesi</span>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Tablo ara..."
                      value={dictionarySearch}
                      onChange={(e) => setDictionarySearch(e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-800 text-slate-200 pl-8 pr-2 py-1.5 rounded-lg text-[10px] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                  {filteredTables.map((tbl) => (
                    <button
                      key={tbl.name}
                      onClick={() => setSelectedTable(tbl)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all border flex flex-col gap-1 cursor-pointer select-none active:scale-95 ${
                        selectedTable.name === tbl.name 
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold shadow-[0_4px_12px_rgba(245,158,11,0.05)]' 
                          : 'bg-slate-900/20 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-mono text-[10px] font-bold tracking-wider">{tbl.name}</span>
                        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 font-sans">{tbl.category}</span>
                      </div>
                      <p className="text-[9px] text-slate-500 line-clamp-1 leading-normal">{tbl.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Table details and Join Sandbox right pane */}
              <div className="flex-1 flex flex-col h-full bg-slate-950/10 p-4 space-y-4 overflow-y-auto">
                <div className="flex justify-between items-start gap-3 border-b border-slate-900/60 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-mono font-extrabold text-sm sm:text-base text-white tracking-wider bg-slate-900 border border-slate-800 px-3 py-1 rounded-xl">
                        {selectedTable.name}
                      </h4>
                      <span className="text-[9px] text-amber-400 font-mono tracking-wider bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">
                        {selectedTable.category}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed">{selectedTable.description}</p>
                  </div>

                  <button
                    onClick={() => {
                      setChatInput(`Bana ${selectedTable.name} tablosunun kullanım alanlarını, veri akışını ve örnek ilişkilerini anlatır mısın?`);
                      setActiveTab('chat');
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[9px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all select-none active:scale-95 cursor-pointer uppercase shadow-md shadow-amber-950/20 whitespace-nowrap"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Bu Tabloyu Sorgula</span>
                  </button>
                </div>

                {/* Columns Definition table */}
                <div className="space-y-1.5">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">Alanlar & Veri Tipleri</span>
                  <div className="bg-slate-950/80 rounded-xl border border-slate-900 overflow-hidden">
                    <table className="w-full text-[10px] text-left">
                      <thead className="bg-slate-900/60 text-slate-400 font-mono border-b border-slate-900">
                        <tr>
                          <th className="p-2 pl-3">Kolon Adı</th>
                          <th className="p-2">Veri Tipi</th>
                          <th className="p-2 pr-3">Açıklama / Rolü</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/40 text-slate-300 font-sans">
                        {selectedTable.columns.map((col) => (
                          <tr key={col.name} className="hover:bg-slate-900/20">
                            <td className="p-2 pl-3 font-mono font-bold text-amber-400 flex items-center gap-1.5">
                              {col.isKey && <Star className="w-2.5 h-2.5 text-amber-500 fill-current" />}
                              {col.name}
                            </td>
                            <td className="p-2 font-mono text-slate-500">{col.type}</td>
                            <td className="p-2 pr-3 text-slate-400 leading-normal">{col.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Join code block section */}
                <div className="flex-1 flex flex-col min-h-0 space-y-1.5">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">İlişki & Sorgu Örneği (T-SQL)</span>
                  <div className="flex-1 bg-slate-950 rounded-xl border border-slate-900 p-3 relative font-mono text-[10px] text-emerald-400 overflow-y-auto leading-normal whitespace-pre">
                    {selectedTable.joinExample}
                    
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(selectedTable.joinExample);
                          onShowToast('Sorgu şablonu başarıyla kopyalandı.', 'success');
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg border border-slate-850 transition-all cursor-pointer"
                        title="Panoya Kopyala"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setChatInput(`Şu SQL sorgu şablonunu açıklar mısın ve bunu nasıl geliştirebileceğimi anlatır mısın?\n\n\`\`\`sql\n${selectedTable.joinExample}\n\`\`\``);
                          setActiveTab('chat');
                        }}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2.5 py-1.5 rounded-lg border border-amber-500/20 hover:border-amber-500/30 transition-all text-[9px] uppercase font-bold tracking-wider cursor-pointer font-bold"
                      >
                        Sorgu Paneline Gönder
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: NebimDosyalar (Solved Cases, Folders & Video Library) */}
          {activeTab === 'files' && (
            <motion.div 
              key="files"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="flex h-full w-full divide-x divide-slate-900/80 overflow-hidden relative"
            >
              {/* Animated Drag-and-Drop Overlay */}
              <AnimatePresence>
                {isDragging && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col items-center justify-center border-4 border-dashed border-amber-500/40 m-3 rounded-3xl"
                  >
                    <motion.div
                      animate={{ y: [0, -12, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_30px_rgba(245,158,11,0.2)]"
                    >
                      <Upload className="w-10 h-10" />
                    </motion.div>
                    <h3 className="text-white text-base font-extrabold tracking-wider text-center max-w-md px-6">
                      Bırakın ve Bulut Arşive Aktarın ☁️
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-2 text-center max-w-sm px-6">
                      Desteklenen formatlar: .sql, .md, .txt, .pdf, .xlsx, .mp4, .mov vb.
                    </p>
                    <span className="text-[9px] text-amber-500 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-widest mt-6 animate-pulse">
                      Firebase Cloud Storage Etkin
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Folder & Category Left sidebar */}
              <div className="w-80 md:w-96 flex flex-col h-full bg-slate-950/25 p-3 space-y-3 shrink-0">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] font-mono">Arşiv Klasörleri</span>
                    <button
                      onClick={() => setIsUploading(!isUploading)}
                      className="bg-gradient-to-b from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-[8px] px-2.5 py-1 rounded-md flex items-center gap-1 uppercase transition-all select-none active:scale-95 cursor-pointer shadow-[0_2px_10px_rgba(245,158,11,0.2)] border border-amber-400/20"
                    >
                      <Plus className="w-3 h-3" />
                      YÜKLE
                    </button>
                  </div>

                  {/* Folder Selection Pills Grid */}
                  <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-slate-900">
                    <button
                      onClick={() => setSelectedFolder('Tümü')}
                      className={`text-[9px] font-bold p-1.5 rounded-lg text-left transition-all flex items-center gap-1 cursor-pointer select-none border ${
                        selectedFolder === 'Tümü' 
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-400 font-extrabold' 
                          : 'bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Layers className="w-3 h-3 text-amber-500" />
                      <span>Hepsi ({documents.length})</span>
                    </button>
                    {customFolders.map(folder => {
                      const count = documents.filter(d => d.folderName === folder).length;
                      return (
                        <button
                          key={folder}
                          onClick={() => setSelectedFolder(folder)}
                          className={`text-[9px] font-bold p-1.5 rounded-lg text-left transition-all flex items-center gap-1 cursor-pointer select-none border truncate ${
                            selectedFolder === folder 
                              ? 'bg-amber-500/15 border-amber-500/30 text-amber-400 font-extrabold' 
                              : 'bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Folder className="w-3 h-3 text-amber-500" />
                          <span className="truncate">{folder} ({count})</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Create Folder mini-input */}
                  <div className="flex gap-1">
                    <input
                      type="text"
                      placeholder="Yeni klasör adı..."
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      className="flex-1 bg-slate-900/50 border border-slate-800 text-slate-200 px-2 py-1 rounded-lg text-[9px] focus:outline-none"
                    />
                    <button
                      onClick={handleCreateFolder}
                      className="bg-slate-800 hover:bg-slate-750 text-slate-300 px-2 py-1 rounded-lg text-[9px] font-bold border border-slate-700 active:scale-95 cursor-pointer select-none"
                    >
                      Ekle
                    </button>
                  </div>
                </div>

                {/* Doc search input */}
                <div className="relative shrink-0">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Arşivde ara..."
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-800 text-slate-200 pl-7 pr-2 py-1.5 rounded-lg text-[9px] focus:outline-none"
                  />
                </div>

                {/* Scrollable Document List inside folders */}
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                  {filteredDocs.map((doc) => {
                    const isVideo = doc.category === 'Eğitim Videosu';
                    return (
                      <button
                        key={doc.id}
                        onClick={() => {
                          setSelectedDoc(doc);
                          setIsUploading(false);
                          if (isVideo) {
                            setActiveVideo(doc);
                            setIsVideoPlaying(false);
                            setVideoProgress(0);
                          } else {
                            setActiveVideo(null);
                          }
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-all border flex flex-col gap-1.5 cursor-pointer relative overflow-hidden group select-none ${
                          selectedDoc?.id === doc.id && !isUploading
                            ? 'bg-amber-500/10 border-amber-500/35 text-amber-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' 
                            : 'bg-slate-900/20 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                        }`}
                      >
                        {/* Interactive glow border on hover */}
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/5 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                        
                        <div className="flex justify-between items-start w-full relative z-10">
                          <span className="font-mono text-[9px] font-extrabold tracking-wider line-clamp-1 truncate block flex-1 flex items-center gap-1.5 text-slate-200">
                            {isVideo ? <Video className="w-3 h-3 text-red-400 shrink-0" /> : <FileText className="w-3 h-3 text-amber-500 shrink-0" />}
                            {doc.title}
                          </span>
                          <span className={`text-[7px] px-1.5 py-0.5 rounded-full border shrink-0 font-sans ml-1 font-extrabold tracking-wide uppercase ${
                            doc.category === 'SQL' ? 'bg-purple-500/10 border-purple-500/25 text-purple-400' :
                            doc.category === 'Rapor' ? 'bg-blue-500/10 border-blue-500/25 text-blue-400' :
                            doc.category === 'Case Çözümü' ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' :
                            doc.category === 'Eğitim Videosu' ? 'bg-red-500/10 border-red-500/25 text-red-400' :
                            'bg-amber-500/10 border-amber-500/25 text-amber-400'
                          }`}>
                            {doc.category === 'Eğitim Videosu' ? 'VIDEO' : doc.category}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 line-clamp-2 leading-normal relative z-10">{doc.description}</p>
                        
                        <div className="flex justify-between items-center text-[7px] text-slate-600 font-mono pt-1.5 mt-0.5 border-t border-slate-900/40 relative z-10">
                          <span>Yazar: {doc.author.split(' ')[0]}</span>
                          <div className="flex items-center gap-2">
                            <span>{doc.size}</span>
                            {doc.duration && <span className="text-red-400/80">⏱️ {doc.duration}</span>}
                            <Trash 
                              className="w-2.5 h-2.5 hover:text-red-400 transition-colors cursor-pointer" 
                              onClick={(e) => handleDeleteDocument(doc.id, e)} 
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                  {filteredDocs.length === 0 && (
                    <div className="text-center py-6 text-slate-600 font-mono text-[9px]">Uyuşan döküman bulunamadı.</div>
                  )}
                </div>
              </div>

              {/* Right Panel: Upload Switcher & Visual Previews */}
              <div className="flex-1 bg-slate-950/20 p-4 h-full overflow-y-auto">
                {isUploading ? (
                  /* Form to add a new file / video / folder with rich type selectors */
                  <form onSubmit={handleAddDocument} className="space-y-4 max-w-xl mx-auto bg-slate-900/40 p-5 rounded-2xl border border-slate-800 shadow-2xl">
                    <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-white font-extrabold text-xs tracking-wider flex items-center gap-1.5">
                          <Upload className="w-4 h-4 text-amber-500" />
                          YENİ BELGE & VİDEO İNDEKSLİYİCİ
                        </h4>
                        <p className="text-[9px] text-slate-500 mt-0.5">Yüklenen veriler anında sistem kütüphanesine endekslenecektir.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsUploading(false)}
                        className="text-[9px] text-slate-400 hover:text-white"
                      >
                        Vazgeç
                      </button>
                    </div>

                    {/* Rich 3D File Type Selectors */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUploadFileType('file');
                          setNewDocForm(prev => ({ ...prev, category: 'SQL' }));
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all select-none cursor-pointer active:scale-95 ${
                          uploadFileType === 'file' 
                            ? 'bg-amber-500/15 border-amber-500/45 text-amber-400 font-bold shadow-lg' 
                            : 'bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                        <span className="text-[8px] uppercase tracking-wider font-bold">SQL / Markdown</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUploadFileType('video');
                          setNewDocForm(prev => ({ ...prev, category: 'Eğitim Videosu', folderName: 'Video Eğitimler' }));
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all select-none cursor-pointer active:scale-95 ${
                          uploadFileType === 'video' 
                            ? 'bg-red-500/15 border-red-500/45 text-red-400 font-bold shadow-lg' 
                            : 'bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Video className="w-5 h-5 text-red-500" />
                        <span className="text-[8px] uppercase tracking-wider font-bold">Video Eğitim (.mp4)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onShowToast('Toplu klasör yükleme simülasyonu etkinleştirildi. Dosyalar SQL klasörüne aktarılıyor.', 'info');
                          setUploadFileType('file');
                          setNewDocForm(prev => ({ ...prev, folderName: 'SQL Prosedürleri' }));
                        }}
                        className="p-3 rounded-xl border bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-300 flex flex-col items-center justify-center gap-1.5 transition-all select-none cursor-pointer active:scale-95"
                      >
                        <FolderPlus className="w-5 h-5 text-blue-400" />
                        <span className="text-[8px] uppercase tracking-wider font-bold">Klasör Yükle</span>
                      </button>
                    </div>

                    {uploadProgress !== null ? (
                      /* Progress loading indicator */
                      <div className="py-6 space-y-3">
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                          <span>VERİLER ŞİFRELENİYOR VE BULUTA AKTARILIYOR...</span>
                          <span className="text-amber-400 font-bold">{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <motion.div 
                            className="h-full bg-amber-500 rounded-full" 
                            initial={{ width: '0%' }}
                            animate={{ width: `${uploadProgress}%` }}
                            transition={{ duration: 0.3 }}
                          ></motion.div>
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono block text-center">Dosya boyutu ve bütünlük kontrolü yapılıyor...</span>
                      </div>
                    ) : (
                      /* Active Input Form Fields */
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Dosya / Video Adı *</label>
                            <input
                              type="text"
                              required
                              value={newDocForm.title}
                              onChange={(e) => setNewDocForm(prev => ({ ...prev, title: e.target.value }))}
                              placeholder={uploadFileType === 'video' ? 'fatura_egitimi.mp4' : 'sp_NebimRaporSync.sql'}
                              className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-2 rounded-lg text-xs focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Hedef Klasör *</label>
                            <select
                              value={newDocForm.folderName}
                              onChange={(e) => setNewDocForm(prev => ({ ...prev, folderName: e.target.value }))}
                              className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-2.5 rounded-lg text-xs focus:outline-none font-sans"
                            >
                              {customFolders.map(folder => (
                                <option key={folder} value={folder}>{folder}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {uploadFileType === 'video' ? (
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Video Süresi (dakika:saniye) *</label>
                              <input
                                type="text"
                                required
                                value={newDocForm.duration}
                                onChange={(e) => setNewDocForm(prev => ({ ...prev, duration: e.target.value }))}
                                placeholder="12:45"
                                className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-2 rounded-lg text-xs focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Eğitmen / Konuşmacı</label>
                              <input
                                type="text"
                                value="Siz (ERP Danışmanı)"
                                disabled
                                className="w-full bg-slate-950/30 border border-slate-800/50 text-slate-500 p-2 rounded-lg text-xs focus:outline-none"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Belge Kategorisi *</label>
                            <select
                              value={newDocForm.category}
                              onChange={(e) => setNewDocForm(prev => ({ ...prev, category: e.target.value as any }))}
                              className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-2.5 rounded-lg text-xs focus:outline-none"
                            >
                              <option value="SQL">SQL Prosedürü / View</option>
                              <option value="Rapor">Rapor Sorgu Şablonu</option>
                              <option value="Case Çözümü">Çözülmüş Destek Case'i</option>
                              <option value="ERP Mantığı">Nebim ERP Konsepti</option>
                            </select>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">Kısa Açıklama / Özet *</label>
                          <input
                            type="text"
                            required
                            value={newDocForm.description}
                            onChange={(e) => setNewDocForm(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Örn: E-faturada oluşan yuvarlama hatasını çözmek için hazırlanan T-SQL yaması."
                            className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-2 rounded-lg text-xs focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-slate-400 block font-mono">
                            {uploadFileType === 'video' ? 'Video Özeti ve Notlar (Markdown)' : 'Belge İçeriği / SQL Kod Bloğu *'}
                          </label>
                          <textarea
                            required
                            rows={6}
                            value={newDocForm.content}
                            onChange={(e) => setNewDocForm(prev => ({ ...prev, content: e.target.value }))}
                            placeholder={uploadFileType === 'video' ? '# Video Eğitim İçerik Başlıkları\n1. Fatura başlık kayıtları\n2. Optimizasyon...' : '-- SQL kodunu veya döküman detaylarını yapıştırın...'}
                            className="w-full bg-slate-950/60 border border-slate-800 text-slate-200 p-3 rounded-lg text-xs focus:outline-none font-mono resize-none leading-normal"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-gradient-to-b from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-[10px] py-3 rounded-xl border border-amber-400/20 transition-all flex items-center justify-center gap-1.5 uppercase select-none active:scale-95 shadow-lg shadow-amber-950/40"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Dosyayı Arşive Yükle ve Hafızaya Al⚡</span>
                        </button>
                      </div>
                    )}
                  </form>
                ) : selectedDoc ? (
                  /* Standard file & Video preview layout */
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-4 border-b border-slate-900 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-mono font-extrabold text-xs sm:text-sm text-white tracking-wider bg-slate-900 border border-slate-800 px-3 py-1 rounded-xl flex items-center gap-2">
                            {selectedDoc.category === 'Eğitim Videosu' ? <Video className="w-3.5 h-3.5 text-red-500" /> : <FileText className="w-3.5 h-3.5 text-amber-500" />}
                            {selectedDoc.title}
                          </h4>
                          <span className={`text-[8px] px-2 py-0.5 rounded-full border font-bold uppercase ${
                            selectedDoc.category === 'SQL' ? 'bg-purple-500/10 border-purple-500/25 text-purple-400' :
                            selectedDoc.category === 'Rapor' ? 'bg-blue-500/10 border-blue-500/25 text-blue-400' :
                            selectedDoc.category === 'Case Çözümü' ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' :
                            selectedDoc.category === 'Eğitim Videosu' ? 'bg-red-500/10 border-red-500/25 text-red-400' :
                            'bg-amber-500/10 border-amber-500/25 text-amber-400'
                          }`}>
                            {selectedDoc.category}
                          </span>
                        </div>
                        <p className="text-[10px] sm:text-xs text-slate-400 mt-2 leading-normal">{selectedDoc.description}</p>
                      </div>

                      <button
                        onClick={() => {
                          setChatInput(`Bize yüklediğimiz '${selectedDoc.title}' kütüphane belgesinin mantığını anlatıp buna benzer yeni bir çözüm kurgular mısın?`);
                          setActiveTab('chat');
                        }}
                        className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[9px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all select-none active:scale-95 cursor-pointer uppercase shadow-md shadow-amber-950/20 whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Belgeyi Çözümle</span>
                      </button>
                    </div>

                    {/* Metadata strip */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 shrink-0 bg-[#101524]/40 border border-slate-900 rounded-xl p-2.5 text-[9px] text-slate-400 font-mono">
                      <div>YAZAR: <span className="text-slate-200 font-bold block mt-0.5">{selectedDoc.author}</span></div>
                      <div>YÜKLEME TARİHİ: <span className="text-slate-200 font-bold block mt-0.5">{selectedDoc.date}</span></div>
                      <div>BOYUT: <span className="text-slate-200 font-bold block mt-0.5">{selectedDoc.size}</span></div>
                      <div>KLASÖR: <span className="text-amber-400 font-bold block mt-0.5">{selectedDoc.folderName}</span></div>
                    </div>

                    {/* Simulating HD Video Player for Video category */}
                    {selectedDoc.category === 'Eğitim Videosu' && (
                      <div className="my-4 rounded-2xl overflow-hidden border border-red-500/20 bg-[#080d1a] shadow-2xl">
                        <div className="bg-slate-950 aspect-video w-full relative flex flex-col justify-between p-4 group">
                          
                          {/* Top video bar */}
                          <div className="flex justify-between items-center z-10">
                            <span className="text-[8px] font-mono font-bold bg-red-600 px-2 py-0.5 rounded text-white tracking-widest flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                              HD EĞİTİM SEMİNERİ
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
                              Çözünürlük: 1080p 60fps
                            </span>
                          </div>

                          {/* Middle video body (Play button) */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            {isVideoPlaying ? (
                              <div className="text-center space-y-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => setIsVideoPlaying(false)}
                                  className="w-14 h-14 rounded-full bg-slate-900/80 border border-red-500/40 hover:border-red-500 flex items-center justify-center text-red-500 shadow-lg select-none cursor-pointer"
                                >
                                  <Pause className="w-6 h-6 fill-current" />
                                </button>
                                <span className="text-[9px] text-slate-400 block font-mono">Video Oynatılıyor</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setIsVideoPlaying(true);
                                  onShowToast('Video oynatıcısı başlatıldı...', 'success');
                                }}
                                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center text-white shadow-2xl transition-all scale-100 hover:scale-110 active:scale-95 select-none cursor-pointer"
                              >
                                <Play className="w-7 h-7 fill-current ml-1" />
                              </button>
                            )}
                          </div>

                          {/* Bottom controls panel */}
                          <div className="bg-gradient-to-t from-slate-950 to-transparent p-3 absolute bottom-0 left-0 right-0 space-y-2.5 z-10 pt-8">
                            {/* Track bar progress */}
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden cursor-pointer relative">
                              <div className="h-full bg-red-600 rounded-full" style={{ width: `${videoProgress}%` }}></div>
                            </div>

                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                                  className="text-white hover:text-red-500 transition-colors select-none cursor-pointer"
                                >
                                  {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                </button>
                                <Volume2 className="w-4 h-4 text-slate-400" />
                                <span className="text-[10px] text-slate-300 font-mono font-semibold">
                                  {isVideoPlaying ? `00:${videoProgress.toString().padStart(2, '0')}` : '00:00'} / {selectedDoc.duration}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <select
                                  value={videoPlaybackSpeed}
                                  onChange={(e) => setVideoPlaybackSpeed(e.target.value)}
                                  className="bg-slate-900 text-slate-300 text-[9px] font-mono border border-slate-800 p-1 rounded focus:outline-none cursor-pointer"
                                >
                                  <option value="0.75x">0.75x</option>
                                  <option value="1.0x">1.0x</option>
                                  <option value="1.25x">1.25x</option>
                                  <option value="1.5x">1.5x</option>
                                  <option value="2.0x">2.0x</option>
                                </select>
                                <Maximize2 className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Markdown Document Content Details */}
                    <div className="space-y-1.5 flex flex-col min-h-0">
                      <div className="flex justify-between items-center text-[10px] text-slate-500">
                        <span className="uppercase font-bold font-mono tracking-wider">İçerik Notları & T-SQL Kılavuzu</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedDoc.content);
                            onShowToast('Dosya içeriği panoya kopyalandı.', 'success');
                          }}
                          className="text-slate-400 hover:text-white flex items-center gap-1 transition-all"
                        >
                          <Copy className="w-3 h-3" />
                          Kopyala
                        </button>
                      </div>
                      <div className="bg-slate-950 rounded-xl border border-slate-900 p-4 font-mono text-[10px] leading-relaxed text-emerald-400 overflow-y-auto max-h-[350px] whitespace-pre select-all selection:bg-emerald-500/15">
                        {selectedDoc.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-600 font-mono text-[10px]">Lütfen önizlemek için soldan bir döküman seçin veya yeni bir tane yükleyin.</div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: StoreProcedure */}
          {activeTab === 'procedures' && (
            <motion.div 
              key="procedures"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex h-full w-full divide-x divide-slate-900/80 overflow-hidden"
            >
              {/* Procedures selector left rail */}
              <div className="w-80 md:w-96 flex flex-col h-full bg-slate-950/25 p-3 space-y-3 shrink-0">
                <div className="space-y-1">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">StoreProcedure Listesi</span>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Prosedür ara..."
                      value={procedureSearch}
                      onChange={(e) => setProcedureSearch(e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-800 text-slate-200 pl-8 pr-2 py-1.5 rounded-lg text-[10px] focus:outline-none font-sans"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-sans">
                  {initialProcedures
                    .filter(p => 
                      p.name.toLowerCase().includes(procedureSearch.toLowerCase()) || 
                      p.description.toLowerCase().includes(procedureSearch.toLowerCase()) || 
                      p.category.toLowerCase().includes(procedureSearch.toLowerCase())
                    )
                    .map((proc) => (
                      <button
                        key={proc.name}
                        onClick={() => setSelectedProcedure(proc)}
                        className={`w-full text-left p-2.5 rounded-xl transition-all border flex flex-col gap-1 cursor-pointer select-none active:scale-95 ${
                          selectedProcedure.name === proc.name 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold shadow-[0_4px_12px_rgba(245,158,11,0.05)]' 
                            : 'bg-slate-900/20 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-mono text-[10px] font-bold tracking-wider truncate">{proc.name}</span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 font-sans">{proc.category}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 line-clamp-1 leading-normal">{proc.description}</p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Procedure details right pane */}
              <div className="flex-1 flex flex-col h-full bg-slate-950/10 p-4 space-y-4 overflow-y-auto font-sans">
                <div className="flex justify-between items-start gap-3 border-b border-slate-900/60 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-mono font-extrabold text-sm sm:text-base text-white tracking-wider bg-slate-900 border border-slate-800 px-3 py-1 rounded-xl">
                        {selectedProcedure.name}
                      </h4>
                      <span className="text-[9px] text-amber-400 font-mono tracking-wider bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">
                        {selectedProcedure.category}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed">{selectedProcedure.description}</p>
                    <div className="text-[9px] text-slate-500 font-mono pt-1">
                      Etki Ettiği Tablo: <strong className="text-slate-300">{selectedProcedure.targetTable}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setChatInput(`Bana ${selectedProcedure.name} prosedürünün detaylı analizini, Nebim ERP üzerindeki çalışma mantığını ve olası hata çözümlerini anlatır mısın?`);
                      setActiveTab('chat');
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[9px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all select-none active:scale-95 cursor-pointer uppercase shadow-md shadow-amber-950/20 whitespace-nowrap"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Sorgula</span>
                  </button>
                </div>

                {/* Procedure T-SQL Code Block */}
                <div className="flex-1 flex flex-col min-h-0 space-y-1.5 font-sans">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">T-SQL Kaynak Kodu</span>
                  <div className="flex-1 bg-slate-950 rounded-xl border border-slate-900 p-3 relative font-mono text-[10px] text-emerald-400 overflow-y-auto leading-normal whitespace-pre">
                    {selectedProcedure.code}
                    
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(selectedProcedure.code);
                          onShowToast('Prosedür kodu panoya kopyalandı.', 'success');
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg border border-slate-850 transition-all cursor-pointer"
                        title="Panoya Kopyala"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setChatInput(`Şu SQL prosedür kodunu optimize etmeme yardım eder misin?\n\n\`\`\`sql\n${selectedProcedure.code}\n\`\`\``);
                          setActiveTab('chat');
                        }}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2.5 py-1.5 rounded-lg border border-amber-500/20 hover:border-amber-500/30 transition-all text-[9px] uppercase font-bold tracking-wider cursor-pointer font-bold"
                      >
                        Sorgu Paneline Gönder
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: Triggerlar */}
          {activeTab === 'triggers' && (
            <motion.div 
              key="triggers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex h-full w-full divide-x divide-slate-900/80 overflow-hidden"
            >
              {/* Triggers selector left rail */}
              <div className="w-80 md:w-96 flex flex-col h-full bg-slate-950/25 p-3 space-y-3 shrink-0">
                <div className="space-y-1">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">Trigger Listesi</span>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Trigger ara..."
                      value={triggerSearch}
                      onChange={(e) => setTriggerSearch(e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-800 text-slate-200 pl-8 pr-2 py-1.5 rounded-lg text-[10px] focus:outline-none font-sans"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-sans">
                  {initialTriggers
                    .filter(t => 
                      t.name.toLowerCase().includes(triggerSearch.toLowerCase()) || 
                      t.description.toLowerCase().includes(triggerSearch.toLowerCase()) || 
                      t.category.toLowerCase().includes(triggerSearch.toLowerCase())
                    )
                    .map((trig) => (
                      <button
                        key={trig.name}
                        onClick={() => setSelectedTrigger(trig)}
                        className={`w-full text-left p-2.5 rounded-xl transition-all border flex flex-col gap-1 cursor-pointer select-none active:scale-95 ${
                          selectedTrigger.name === trig.name 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold shadow-[0_4px_12px_rgba(245,158,11,0.05)]' 
                            : 'bg-slate-900/20 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-mono text-[10px] font-bold tracking-wider truncate">{trig.name}</span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 font-sans">{trig.category}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 line-clamp-1 leading-normal">{trig.description}</p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Trigger details right pane */}
              <div className="flex-1 flex flex-col h-full bg-slate-950/10 p-4 space-y-4 overflow-y-auto font-sans">
                <div className="flex justify-between items-start gap-3 border-b border-slate-900/60 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-mono font-extrabold text-sm sm:text-base text-white tracking-wider bg-slate-900 border border-slate-800 px-3 py-1 rounded-xl">
                        {selectedTrigger.name}
                      </h4>
                      <span className="text-[9px] text-amber-400 font-mono tracking-wider bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">
                        {selectedTrigger.category}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed">{selectedTrigger.description}</p>
                    <div className="text-[9px] text-slate-500 font-mono pt-1">
                      Tetikleme Tablosu: <strong className="text-slate-300">{selectedTrigger.targetTable}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setChatInput(`Bana ${selectedTrigger.name} trigger yapısının veri akışını, SQL Server üzerindeki performans etkilerini ve çalışma mantığını detaylandırır mısın?`);
                      setActiveTab('chat');
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[9px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all select-none active:scale-95 cursor-pointer uppercase shadow-md shadow-amber-950/20 whitespace-nowrap"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Sorgula</span>
                  </button>
                </div>

                {/* Trigger T-SQL Code Block */}
                <div className="flex-1 flex flex-col min-h-0 space-y-1.5 font-sans">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block font-mono">T-SQL Kaynak Kodu</span>
                  <div className="flex-1 bg-slate-950 rounded-xl border border-slate-900 p-3 relative font-mono text-[10px] text-emerald-400 overflow-y-auto leading-normal whitespace-pre">
                    {selectedTrigger.code}
                    
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(selectedTrigger.code);
                          onShowToast('Trigger kodu panoya kopyalandı.', 'success');
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg border border-slate-850 transition-all cursor-pointer"
                        title="Panoya Kopyala"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setChatInput(`Şu SQL trigger kodunu optimize etmeme veya Nebim ERP entegrasyonu için uyarlamama yardım eder misin?\n\n\`\`\`sql\n${selectedTrigger.code}\n\`\`\``);
                          setActiveTab('chat');
                        }}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2.5 py-1.5 rounded-lg border border-amber-500/20 hover:border-amber-500/30 transition-all text-[9px] uppercase font-bold tracking-wider cursor-pointer font-bold"
                      >
                        Sorgu Paneline Gönder
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
