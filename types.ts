export interface UserProfile {
  name: string;
  nif: string;
  contact: string;
}

export interface ReceiptData {
  id: string;
  client: string;
  nif_client: string;
  product: string;
  qty: number;
  unit: number;
  total: number;
  seller: string;
  nif_seller: string;
  contact: string;
  date: string;
  code: string;
}

// Type for global libraries loaded via CDN
declare global {
  interface Window {
    html2canvas: (element: HTMLElement, options?: Partial<any>) => Promise<HTMLCanvasElement>;
    jspdf: {
      jsPDF: new (options?: any) => any;
    };
    QRious: new (options: {
        element?: HTMLElement;
        value: string;
        size?: number;
        level?: 'L' | 'M' | 'Q' | 'H';
        padding?: number;
    }) => any;
  }
}