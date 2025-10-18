import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchReceipts, saveReceipt } from '../services/firebase';
import type { UserProfile, ReceiptData } from '../types';
import ReceiptEditor from './ReceiptEditor';
import { useTranslation } from '../contexts';

interface ReceiptManagerProps {
  userProfile: UserProfile;
  onLogout: () => void;
}

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setLanguage('pt')}
        className={`px-2 py-1 text-xs rounded ${language === 'pt' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700'}`}
      >
        PT
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-2 py-1 text-xs rounded ${language === 'en' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700'}`}
      >
        EN
      </button>
    </div>
  );
};


const SavedReceiptItem: React.FC<{ receipt: ReceiptData; onSelect: (receipt: ReceiptData) => void; }> = ({ receipt, onSelect }) => {
    const { t } = useTranslation();
    return (
        <div className="p-2 border-b border-gray-200 flex justify-between items-center">
            <div>
                <strong className="text-sm text-gray-800">{receipt.code}</strong>
                <div className="text-xs text-gray-500">{receipt.date} • {receipt.client}</div>
            </div>
            <button onClick={() => onSelect(receipt)} className="text-xs py-1 px-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50">{t('view')}</button>
        </div>
    );
};

const SalesHistoryReport: React.FC<{ 
    receipts: ReceiptData[], 
    userProfile: UserProfile, 
    totalSold: number,
    innerRef: React.Ref<HTMLDivElement> 
}> = ({ receipts, userProfile, totalSold, innerRef }) => {
    const { t } = useTranslation();
    return (
        <div ref={innerRef} className="p-8 bg-white text-black w-[794px]"> {/* A4 width in pixels */}
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold uppercase">{t('salesReportTitle')}</h2>
                <p className="text-sm">{t('generatedOn')}: {new Date().toLocaleString('pt-PT')}</p>
            </div>
            
            <div className="mb-6 border-b border-t py-4">
                <h3 className="text-lg font-bold uppercase mb-2">{t('seller')}</h3>
                <p><span className="font-semibold">{t('yourName')}:</span> {userProfile.name}</p>
                <p><span className="font-semibold">{t('yourNif')}:</span> {userProfile.nif}</p>
                <p><span className="font-semibold">{t('yourContact')}:</span> {userProfile.contact}</p>
            </div>

            <table className="w-full text-left border-collapse text-sm">
                <thead>
                    <tr className="border-b-2 border-black">
                        <th className="p-2 w-12 font-bold">#</th>
                        <th className="p-2 font-bold">{t('salesHistoryDate')}</th>
                        <th className="p-2 font-bold">{t('salesHistoryCode')}</th>
                        <th className="p-2 font-bold">{t('salesHistoryClient')}</th>
                        <th className="p-2 text-right font-bold">{t('salesHistoryTotal')}</th>
                    </tr>
                </thead>
                <tbody>
                    {receipts.map((r, index) => (
                        <tr key={r.id} className="border-b">
                            <td className="p-2">{index + 1}</td>
                            <td className="p-2">{r.date}</td>
                            <td className="p-2 font-mono">{r.code}</td>
                            <td className="p-2">{r.client}</td>
                            <td className="p-2 text-right font-semibold">{r.total.toFixed(2)} Kz</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="border-t-2 border-black font-bold">
                        <td colSpan={4} className="p-2 text-right text-base">{t('totalSold')}:</td>
                        <td className="p-2 text-right text-base font-extrabold">{totalSold.toFixed(2)} Kz</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
};

const SalesHistoryView: React.FC<{ receipts: ReceiptData[]; userProfile: UserProfile }> = ({ receipts, userProfile }) => {
    const { t } = useTranslation();
    const [isGenerating, setIsGenerating] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    const totalSold = receipts.reduce((sum, r) => sum + r.total, 0);

    useEffect(() => {
        if (isGenerating && reportRef.current) {
            window.html2canvas(reportRef.current, { scale: 2 }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new window.jspdf.jsPDF({
                    orientation: 'p',
                    unit: 'mm',
                    format: 'a4'
                });
                
                const pdfWidth = pdf.internal.pageSize.getWidth();
                // Calculate height to maintain aspect ratio
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                pdf.save(`sales-report-${userProfile.nif}-${new Date().toISOString().split('T')[0]}.pdf`);
                
                setIsGenerating(false); 
            });
        }
    }, [isGenerating, userProfile.nif, receipts]);

    const handleGenerateReport = () => {
        if (receipts.length > 0) {
            setIsGenerating(true);
        }
    };

    return (
        <div>
            {isGenerating && (
                <div style={{ position: 'absolute', left: '-9999px', top: 'auto', zIndex: -1 }}>
                     <SalesHistoryReport 
                        receipts={receipts} 
                        userProfile={userProfile} 
                        totalSold={totalSold}
                        innerRef={reportRef} 
                    />
                </div>
            )}

            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">{t('salesHistoryTitle')}</h2>
                <button 
                    onClick={handleGenerateReport}
                    disabled={isGenerating || receipts.length === 0}
                    className="py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                    {isGenerating ? t('generatingReport') : t('generateHistoryReport')}
                </button>
            </div>
            <div className="border rounded-md">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-4 py-3">{t('salesHistoryDate')}</th>
                            <th scope="col" className="px-4 py-3">{t('salesHistoryCode')}</th>
                            <th scope="col" className="px-4 py-3">{t('salesHistoryClient')}</th>
                            <th scope="col" className="px-4 py-3 text-right">{t('salesHistoryTotal')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {receipts.length > 0 ? receipts.map(r => (
                            <tr key={r.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-4 py-3">{r.date}</td>
                                <td className="px-4 py-3 font-medium text-gray-900">{r.code}</td>
                                <td className="px-4 py-3">{r.client}</td>
                                <td className="px-4 py-3 text-right font-semibold">{r.total.toFixed(2)} Kz</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center p-6 text-gray-500">{t('noSales')}</td>
                            </tr>
                        )}
                    </tbody>
                    {receipts.length > 0 && (
                        <tfoot className="bg-gray-100">
                           <tr className="font-semibold text-gray-900">
                                <th scope="row" colSpan={3} className="px-4 py-3 text-base text-right">{t('totalSold')}</th>
                                <td className="px-4 py-3 text-base text-right font-extrabold">{totalSold.toFixed(2)} Kz</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </div>
    );
};

const SavedReceiptsView: React.FC<{ receipts: ReceiptData[]; onSelect: (receipt: ReceiptData) => void; }> = ({ receipts, onSelect }) => {
    const { t } = useTranslation();
    return (
        <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">{t('savedReceipts')}</h2>
            <div className="border rounded-md border-gray-200 bg-white max-h-[60vh] overflow-auto">
                {receipts.length > 0 ? (
                    [...receipts].reverse().map(r => <SavedReceiptItem key={r.id} receipt={r} onSelect={onSelect} />)
                ) : (
                    <div className="p-4 text-center text-sm text-gray-500">{t('noReceipts')}</div>
                )}
            </div>
        </div>
    );
}

const ReceiptManager: React.FC<ReceiptManagerProps> = ({ userProfile, onLogout }) => {
  const [receipts, setReceipts] = useState<ReceiptData[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);
  const [activeView, setActiveView] = useState<'editor' | 'sales' | 'saved'>('editor');
  const { t } = useTranslation();

  const loadReceipts = useCallback(() => {
    const userReceipts = fetchReceipts(userProfile.nif);
    setReceipts(userReceipts);
  }, [userProfile.nif]);

  useEffect(() => {
    loadReceipts();
  }, [loadReceipts]);

  const handleLogout = () => {
    onLogout();
  };
  
  const handleNewReceipt = () => {
    setSelectedReceipt(null);
    setActiveView('editor');
  }

  const handleViewReceipt = (receipt: ReceiptData) => {
    setSelectedReceipt(receipt);
    setActiveView('editor');
  };

  const handleSaveAndGenerate = async (receiptData: Omit<ReceiptData, 'id' | 'code' | 'date'>) => {
    const code = `RC-${Math.floor(Math.random() * 1000000)}`;
    const date = new Date().toLocaleString('pt-PT');
    const fullReceiptData: Omit<ReceiptData, 'id'> = { ...receiptData, code, date };
    
    const newReceipt = saveReceipt(userProfile.nif, fullReceiptData);
    setReceipts(prevReceipts => [...prevReceipts, newReceipt]);
    setSelectedReceipt(newReceipt);
    return newReceipt;
  };

  return (
    <div className="w-full max-w-7xl flex flex-col md:flex-row gap-5">
      <aside className="w-full md:w-80 bg-white p-4 rounded-lg shadow-lg flex-shrink-0 self-start">
        <div className="flex justify-between items-center mb-2">
            <div className="text-base font-extrabold text-gray-800">X-TAY TECHNOLOGIE</div>
            <LanguageSwitcher />
        </div>
        <div className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-200 text-sm space-y-1">
            <div className="text-gray-500">{t('seller')}: <strong className="text-gray-800">{userProfile.name}</strong></div>
            <div className="text-gray-500">{t('nif')}: <strong className="text-gray-800">{userProfile.nif}</strong></div>
            <div className="text-gray-500">{t('contact')}: <strong className="text-gray-800">{userProfile.contact}</strong></div>
        </div>
        <div className="flex gap-2 mt-3">
            <button onClick={handleNewReceipt} className="flex-1 text-sm py-2 px-3 border border-blue-600 text-blue-600 rounded hover:bg-blue-50">{t('newReceipt')}</button>
            <button onClick={handleLogout} className="flex-1 text-sm py-2 px-3 bg-red-600 text-white rounded hover:bg-red-700">{t('logout')}</button>
        </div>
        <footer className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-500">
            <div>{t('companyFooter')}</div>
            <div>{t('contactFooter')}</div>
        </footer>
      </aside>

      <main className="flex-1 bg-white p-5 rounded-lg shadow-lg">
        <div className="flex border-b border-gray-200 mb-4">
            <button
                onClick={() => setActiveView('editor')}
                className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${activeView === 'editor' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
            >
                {t('fillMiniReceipt')}
            </button>
            <button
                onClick={() => setActiveView('sales')}
                className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${activeView === 'sales' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
            >
                {t('mySales')}
            </button>
             <button
                onClick={() => setActiveView('saved')}
                className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${activeView === 'saved' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
            >
                {t('savedReceipts')}
            </button>
        </div>
        
        <div className="mt-2">
          {activeView === 'editor' && <ReceiptEditor userProfile={userProfile} receiptToView={selectedReceipt} onGenerate={handleSaveAndGenerate} onNew={handleNewReceipt} />}
          {activeView === 'sales' && <SalesHistoryView receipts={receipts} userProfile={userProfile} />}
          {activeView === 'saved' && <SavedReceiptsView receipts={receipts} onSelect={handleViewReceipt} />}
        </div>
      </main>
      
    </div>
  );
};

export default ReceiptManager;