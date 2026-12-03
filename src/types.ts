export interface ConnectionProfile {
  id: string;
  title: string;          // Başlık / Ünvan (e.g., "Karaköy Depo VPN", "Muhasebe AnyDesk")
  description: string;    // Açıklama / Detay (e.g., "Karaköy şubesinin yerel ERP sunucusudur")
  contactPerson: string;  // İletişim / İlgili Kişi (e.g., "Ahmet Yılmaz - Bilgi İşlem")
  type: 'VPN' | 'AnyDesk' | 'SQL' | 'RDP';
  
  // Credentials & Details
  host?: string;
  ip?: string;
  user?: string;
  pass?: string;
  port?: string;
  dbName?: string;
  anydeskId?: string;
}

export interface Customer {
  id: string;
  name: string;
  taxNo: string;
  taxOffice?: string;
  authorizedPerson: string;
  phone: string;
  email: string;
  registrationDate: string;
  address: string;
  notes: string;
  
  // Backward-compatible individual credentials (default fallback)
  vpnHost?: string;
  vpnUser?: string;
  vpnPass?: string;
  vpnIp?: string;
  anydeskId?: string;
  anydeskPass?: string;
  anydeskDeviceName?: string;
  sqlHost?: string;
  sqlDb?: string;
  sqlUser?: string;
  sqlPass?: string;
  sqlPort?: string;
  
  // New: Multiple connection profiles per customer
  connections?: ConnectionProfile[];
  
  // Licensing & Contracts
  erpLicenseStatus: 'Active' | 'Passive' | 'Expired';
  maintenanceAgreement: 'Active' | 'Passive';
  modules?: string[];
  
  // Files
  files: { name: string; size: string; date: string; type: string }[];
}

export interface Case {
  id: string;
  customerName: string;
  issue: string;
  status: 'New' | 'Assigned' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  connectionType: 'VPN' | 'AnyDesk' | 'RDP' | 'None';
  createdAt: string;
  description?: string;
  assignedTo?: string;
  remoteInfo?: string;
  files?: { name: string; size: string; date: string; type: string }[];
  replies?: { id: string; sender: string; senderRole: string; content: string; time: string }[];
}

export interface TrainingVideo {
  id: string;
  title: string;
  category: 'SQL' | 'Uygulama' | 'Analiz' | 'Sistem';
  duration: string;
  thumbnail: string;
  progress?: number; // percentage complete, if any
  isFeatured?: boolean;
}

export interface SystemNotification {
  id: string;
  message: string;
  time: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'case' | 'training' | 'system';
}

export type UserRole = 'Admin' | 'Support' | 'Customer';
