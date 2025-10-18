import React, { useState, useEffect, useRef } from 'react';
import type { UserProfile, ReceiptData } from '../types';
import { useTranslation } from '../contexts';

interface ReceiptEditorProps {
    userProfile: UserProfile;
    receiptToView: ReceiptData | null;
    onGenerate: (data: Omit<ReceiptData, 'id' | 'code' | 'date'>) => Promise<ReceiptData>;
    onNew: () => void;
}

const ReceiptPreview: React.FC<{ receipt: ReceiptData, innerRef: React.Ref<HTMLDivElement> }> = ({ receipt, innerRef }) => {
    const { t } = useTranslation();
    const qrCodeRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (qrCodeRef.current && receipt) {
            const qrCodeValue = `Client: ${receipt.client}\nProduct: ${receipt.product}\nDate: ${receipt.date}\nCode: ${receipt.code}`;
            new window.QRious({
                element: qrCodeRef.current,
                value: qrCodeValue,
                size: 80,
                padding: 5,
                level: 'H'
            });
        }
    }, [receipt]);

    return (
        <div ref={innerRef} className="w-[300px] flex-shrink-0 p-4 border border-gray-300 bg-white rounded-lg text-black text-xs font-mono shadow-md">
            <h3 className="text-center font-bold text-sm uppercase">{t('previewTitle')}</h3>
            <div className="text-center text-[10px] mb-2 uppercase">{t('previewSubtitle')}</div>
            <p>{t('previewDate')}: <span className="font-semibold">{receipt.date}</span></p>
            <p>{t('previewCode')}: <span className="font-semibold">{receipt.code}</span></p>
            <hr className="my-2 border-solid border-black" />
            <p>{t('previewClient')}: <span className="font-semibold">{receipt.client}</span></p>
            <p>{t('previewNifClient')}: <span className="font-semibold">{receipt.nif_client}</span></p>
            <p>{t('previewProduct')}: <span className="font-semibold">{receipt.product}</span></p>
            <p>{t('previewQty')}: <span className="font-semibold">{receipt.qty}</span></p>
            <p>{t('previewUnit')}: <span className="font-semibold">{receipt.unit.toFixed(2)}</span></p>
            <p className="mt-1 text-sm"><strong>{t('previewTotal')}: <span className="font-extrabold">{receipt.total.toFixed(2)}</span></strong></p>
            <hr className="my-2 border-solid border-black" />
            <p>{t('previewSeller')}: <span className="font-semibold">{receipt.seller}</span></p>
            <p>{t('previewNifSeller')}: <span className="font-semibold">{receipt.nif_seller}</span></p>
            <p>{t('previewContactSeller')}: <span className="font-semibold">{receipt.contact}</span></p>
            
            <div className="flex items-start justify-between mt-2 pt-2 border-t border-solid border-black">
                <div className="max-w-[170px]">
                    <div className="text-[10px]">{t('previewSignature')}:</div>
                    <div className="text-[10px] break-all font-semibold">{`${receipt.code}|${receipt.total}|${receipt.date}`}</div>
                </div>
                <div className="text-center">
                    <canvas ref={qrCodeRef}></canvas>
                    <div className="text-[9px] -mt-1">{t('previewQRCode')}</div>
                </div>
            </div>

            <div className="mt-2 text-center text-[10px]">{t('previewThanks')}</div>
        </div>
    );
};


const ReceiptEditor: React.FC<ReceiptEditorProps> = ({ userProfile, receiptToView, onGenerate, onNew }) => {
    const { t } = useTranslation();
    const [client, setClient] = useState('');
    const [nifClient, setNifClient] = useState('');
    const [product, setProduct] = useState('');
    const [qty, setQty] = useState<number | string>('');
    const [unit, setUnit] = useState<number | string>('');
    const [total, setTotal] = useState(0);
    const [receiptForPreview, setReceiptForPreview] = useState<ReceiptData | null>(null);
    const [receiptToDownload, setReceiptToDownload] = useState<ReceiptData | null>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState('');

    // Effect to handle viewing a saved receipt or starting a new one
    useEffect(() => {
        // When a receipt is selected to be viewed, we show its preview.
        setReceiptForPreview(receiptToView);

        // We clear the form fields regardless, so the user can start a new receipt
        // while viewing an old one. This also handles the "New Receipt" case where
        // receiptToView is null.
        setClient('');
        setNifClient('');
        setProduct('');
        setQty('');
        setUnit('');
        setStatus('');
    }, [receiptToView]);

    // Effect to automatically calculate total
    useEffect(() => {
        setTotal((Number(qty) || 0) * (Number(unit) || 0));
    }, [qty, unit]);
    
    // Effect to handle PDF generation after a new receipt is created and rendered
    useEffect(() => {
        if (receiptToDownload && previewRef.current) {
            setStatus(t('statusGeneratingPDF'));
            window.html2canvas(previewRef.current, { scale: 3 }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                
                // Set a standard width for the receipt (e.g., 80mm)
                const receiptWidthMM = 80;
                // Calculate height based on the canvas's aspect ratio to avoid distortion
                const receiptHeightMM = (canvas.height * receiptWidthMM) / canvas.width;

                // Create a PDF with custom dimensions
                const pdf = new window.jspdf.jsPDF({
                    orientation: 'p',
                    unit: 'mm',
                    format: [receiptWidthMM, receiptHeightMM]
                });
                
                // Add the image to fill the entire page with no margins
                pdf.addImage(imgData, 'PNG', 0, 0, receiptWidthMM, receiptHeightMM);
                
                pdf.save(`${receiptToDownload.code}.pdf`);
                setStatus(t('statusDone'));
                setReceiptToDownload(null); // Reset trigger
            });
        }
    }, [receiptToDownload, t]);

    const handleGenerateClick = async () => {
        setStatus(t('statusSaving'));

        const dataToSave = {
            client: client.trim() || '--',
            nif_client: nifClient.trim() || '--',
            product: product.trim() || '--',
            qty: Number(qty) || 0,
            unit: Number(unit) || 0,
            total,
            seller: userProfile.name,
            nif_seller: userProfile.nif,
            contact: userProfile.contact,
        };

        const generatedReceipt = await onGenerate(dataToSave);
        
        setReceiptForPreview(generatedReceipt);
        setReceiptToDownload(generatedReceipt);
    };
    
    const handleClearClick = () => {
        onNew();
    };

    const handleClosePreview = () => {
        setReceiptForPreview(null);
    };

    return (
        <>
            <div className="flex-1 w-full min-w-[300px]">
                <h2 className="text-xl font-bold text-gray-800">{t('fillMiniReceipt')}</h2>
                <div className="space-y-3 mt-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600">{t('clientProfessional')}</label>
                        <input value={client} onChange={e => setClient(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-600">{t('clientNif')}</label>
                        <input value={nifClient} onChange={e => setNifClient(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-600">{t('product')}</label>
                        <input value={product} onChange={e => setProduct(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-600">{t('quantity')}</label>
                            <input type="number" min="0" value={qty} onChange={e => setQty(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-600">{t('unitValue')}</label>
                            <input type="number" step="0.01" min="0" value={unit} onChange={e => setUnit(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-600">{t('totalAuto')}</label>
                        <input value={total.toFixed(2)} readOnly className="mt-1 w-full p-2 border bg-gray-100 border-gray-300 rounded-md text-black font-semibold" />
                    </div>
                </div>
                <div className="flex gap-2 mt-4">
                    <button onClick={handleGenerateClick} className="py-2 px-4 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">{t('generateButton')}</button>
                    <button onClick={handleClearClick} className="py-2 px-4 border border-gray-400 text-gray-700 font-semibold rounded-md hover:bg-gray-100">{t('clearButton')}</button>
                </div>
                {status && <div className="mt-2 text-sm text-green-700">{status}</div>}
            </div>
            
            {receiptForPreview && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
                    <div className="flex flex-col items-center">
                        <ReceiptPreview receipt={receiptForPreview} innerRef={previewRef} />
                        <button
                            onClick={handleClosePreview}
                            disabled={receiptToDownload !== null}
                            className="mt-4 w-48 py-2 px-4 bg-white text-gray-800 rounded-md shadow-lg hover:bg-gray-200 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-wait font-semibold"
                        >
                            {receiptToDownload !== null ? t('statusGeneratingPDF') : t('closeButton')}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ReceiptEditor;