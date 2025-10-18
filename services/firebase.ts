import type { UserProfile, ReceiptData } from '../types';

const USER_PROFILE_KEY = 'userProfile';

export const saveUserProfile = (profile: UserProfile) => {
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
};

export const getUserProfile = (): UserProfile | null => {
  const profileJson = localStorage.getItem(USER_PROFILE_KEY);
  return profileJson ? JSON.parse(profileJson) : null;
};

export const clearUserProfile = () => {
  localStorage.removeItem(USER_PROFILE_KEY);
};

const getReceiptsKey = (nif: string) => `receipts_${nif}`;

export const fetchReceipts = (nif: string): ReceiptData[] => {
  const receiptsJson = localStorage.getItem(getReceiptsKey(nif));
  return receiptsJson ? JSON.parse(receiptsJson) : [];
};

export const saveReceipt = (nif: string, receiptData: Omit<ReceiptData, 'id'>): ReceiptData => {
  const receipts = fetchReceipts(nif);
  // A simple unique ID for the key prop
  const newId = new Date().toISOString() + Math.random(); 
  const newReceipt: ReceiptData = { ...receiptData, id: newId };
  const updatedReceipts = [...receipts, newReceipt];
  localStorage.setItem(getReceiptsKey(nif), JSON.stringify(updatedReceipts));
  return newReceipt;
};

export const translations = {
  pt: {
    miniReceipt: "Mini-Recibo",
    enterYourDetails: "Insira os Seus Dados",
    yourName: "Seu Nome",
    yourNamePlaceholder: "Ex: João Pereira",
    yourNif: "Seu NIF ou BI",
    yourNifPlaceholder: "Ex: 123456789",
    yourContact: "Seu Contacto (Tel)",
    yourContactPlaceholder: "Ex: +244 912 345 678",
    startSession: "Iniciar Sessão",
    fillFieldsError: "Por favor, preencha todos os campos para começar.",
    noteBrowser: "Nota: Todos os dados são salvos no seu navegador.",
    seller: "Vendedor",
    nif: "NIF",
    contact: "Contacto",
    newReceipt: "Novo Recibo",
    logout: "Sair",
    mySales: "📊 Minhas Vendas",
    savedReceipts: "Recibos Salvos",
    noReceipts: "Nenhum recibo salvo ainda.",
    view: "Ver",
    companyFooter: "X-TAY TECHNOLOGIE — Luanda",
    contactFooter: "email: xtaytecnologie@gmail.com",
    fillMiniReceipt: "Preencher Mini-Recibo",
    clientProfessional: "Cliente / Profissional",
    clientNif: "NIF (Cliente)",
    product: "Produto",
    quantity: "Quantidade",
    unitValue: "Valor Unitário",
    totalAuto: "Total",
    generateButton: "Gerar, Salvar & Baixar PDF",
    clearButton: "Limpar",
    statusSaving: "A salvar recibo...",
    statusGeneratingPDF: "A gerar PDF...",
    statusDone: "Recibo gerado, salvo e PDF baixado.",
    previewTitle: "X-TAY TECHNOLOGIE",
    previewSubtitle: "MINI-RECIBO COMERCIAL",
    previewDate: "Data",
    previewCode: "Código",
    previewClient: "Cliente",
    previewNifClient: "NIF (Cliente)",
    previewProduct: "Produto",
    previewQty: "Quantidade",
    previewUnit: "Valor Unit.",
    previewTotal: "Total",
    previewSeller: "Vendedor",
    previewNifSeller: "NIF (Vendedor)",
    previewContactSeller: "Contacto (Vendedor)",
    previewSignature: "Assinatura Digital",
    previewQRCode: "Código QR de Verificação",
    previewThanks: "Obrigado pela preferência!",
    salesHistoryTitle: "Minhas Vendas (Histórico)",
    salesHistoryDate: "Data",
    salesHistoryCode: "Código",
    salesHistoryClient: "Cliente",
    salesHistoryTotal: "Total",
    noSales: "Nenhum histórico de vendas encontrado.",
    closeButton: "Fechar",
    totalSold: "Total Vendido",
    generateHistoryReport: "Gerar Relatório de Vendas",
    salesReportTitle: "Relatório de Vendas",
    generatedOn: "Gerado em",
    generatingReport: "A gerar relatório...",
  },
  en: {
    miniReceipt: "Mini-Receipt",
    enterYourDetails: "Enter Your Details",
    yourName: "Your Name",
    yourNamePlaceholder: "Ex: John Doe",
    yourNif: "Your NIF or ID",
    yourNifPlaceholder: "Ex: 123456789",
    yourContact: "Your Contact (Tel)",
    yourContactPlaceholder: "Ex: +1 555 123 4567",
    startSession: "Start Session",
    fillFieldsError: "Please fill in all fields to start.",
    noteBrowser: "Note: All data is saved in your browser.",
    seller: "Seller",
    nif: "NIF",
    contact: "Contact",
    newReceipt: "New Receipt",
    logout: "Logout",
    mySales: "📊 My Sales",
    savedReceipts: "Saved Receipts",
    noReceipts: "No receipts saved yet.",
    view: "View",
    companyFooter: "X-TAY TECHNOLOGIE — Luanda",
    contactFooter: "email: xtaytecnologie@gmail.com",
    fillMiniReceipt: "Fill Mini-Receipt",
    clientProfessional: "Client / Professional",
    clientNif: "NIF (Client)",
    product: "Product",
    quantity: "Quantity",
    unitValue: "Unit Value",
    totalAuto: "Total",
    generateButton: "Generate, Save & Download PDF",
    clearButton: "Clear",
    statusSaving: "Saving receipt...",
    statusGeneratingPDF: "Generating PDF...",
    statusDone: "Receipt generated, saved, and PDF downloaded.",
    previewTitle: "X-TAY TECHNOLOGIE",
    previewSubtitle: "COMMERCIAL MINI-RECEIPT",
    previewDate: "Date",
    previewCode: "Code",
    previewClient: "Client",
    previewNifClient: "NIF (Client)",
    previewProduct: "Product",
    previewQty: "Quantity",
    previewUnit: "Unit Value",
    previewTotal: "Total",
    previewSeller: "Seller",
    previewNifSeller: "NIF (Seller)",
    previewContactSeller: "Contact (Seller)",
    previewSignature: "Digital Signature",
    previewQRCode: "Verification QR Code",
    previewThanks: "Thank you for your preference!",
    salesHistoryTitle: "My Sales (History)",
    salesHistoryDate: "Date",
    salesHistoryCode: "Code",
    salesHistoryClient: "Client",
    salesHistoryTotal: "Total",
    noSales: "No sales history found.",
    closeButton: "Close",
    totalSold: "Total Sold",
    generateHistoryReport: "Generate Sales Report",
    salesReportTitle: "Sales Report",
    generatedOn: "Generated on",
    generatingReport: "Generating report...",
  },
};