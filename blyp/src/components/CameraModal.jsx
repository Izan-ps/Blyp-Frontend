import { useState, useRef, useEffect } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import {
  X, Camera, RotateCcw, Plus, Minus,
  CheckSquare, Square, Loader2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './CameraModal.css';

// Mock ticket — sustituir por respuesta real de la IA
const MOCK_TICKET_PRODUCTS = [
  { id: 1, nombre: 'Leche semidesnatada',   cantidad: 2, precio_unidad: 1.45 },
  { id: 2, nombre: 'Pan de molde integral', cantidad: 1, precio_unidad: 2.30 },
  { id: 3, nombre: 'Yogur natural',         cantidad: 4, precio_unidad: 0.65 },
  { id: 4, nombre: 'Zumo de naranja',       cantidad: 1, precio_unidad: 1.89 },
];

// TODO: reemplazar por llamada real cuando el back esté listo
async function fetchProductByBarcode(barcode) {
  console.log('[barcode detectado]', barcode);
  return { nombre: 'Leche entera Pascual 1L', categoria: 'Lácteos' };
}

// TODO: reemplazar por llamada real cuando el back esté listo
async function analyzeTicketImage(dataUrl) {
  await new Promise(r => setTimeout(r, 2500));
  return MOCK_TICKET_PRODUCTS;
}

export default function CameraModal({ mode, onClose, onAddProducts, action = 'add' }) {
  const { t } = useTranslation();
  const videoRef    = useRef(null);
  const streamRef   = useRef(null);
  const canvasRef   = useRef(null);
  const readerRef   = useRef(null);

  const [phase,          setPhase]          = useState(mode === 'ticket' ? 'camera' : 'scanning');
  const [capturedSrc,    setCapturedSrc]    = useState(null);
  const [camError,       setCamError]       = useState(null);
  const [ticketProducts, setTicketProducts] = useState([]);
  const [selected,       setSelected]       = useState([]);
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [barcodeQty,     setBarcodeQty]     = useState(1);
  const [barcodePrice,   setBarcodePrice]   = useState('');

  // Ticket: abre cámara al montar
  useEffect(() => {
    if (mode !== 'ticket') return;
    let cancelled = false;
    openCamera().catch(() => {
      if (!cancelled) setCamError(t('camera.cam_error'));
    });
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Barcode: gestión manual de stream + polling con ZXing decode()
  // (evita el playVideoOnLoadAsync de ZXing que falla en iOS Safari)
  useEffect(() => {
    if (mode !== 'barcode' || phase !== 'scanning') return;

    let cancelled = false;
    let timerId = null;
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    async function startScanner() {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
      } catch {
        if (!cancelled) setCamError(t('camera.scanner_error'));
        return;
      }

      if (cancelled) { stream.getTracks().forEach(tr => tr.stop()); return; }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) { stream.getTracks().forEach(tr => tr.stop()); return; }

      // Asegurar atributos HTML (React no setea muted/playsinline como atributos en iOS)
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('autoplay', '');
      video.srcObject = stream;

      try { await video.play(); } catch { /* política autoplay — continuar */ }

      if (cancelled) return;

      timerId = setInterval(() => {
        if (cancelled || !video.srcObject || video.readyState < 2) return;
        try {
          const result = reader.decode(video);
          cancelled = true;
          clearInterval(timerId);
          fetchProductByBarcode(result.getText())
            .then(producto => { setBarcodeProduct(producto); setPhase('detected'); })
            .catch(() => setCamError(t('camera.barcode_error')));
        } catch {
          // NotFoundException: sin código en este fotograma, continuar
        }
      }, 250);
    }

    startScanner();

    return () => {
      cancelled = true;
      if (timerId) clearInterval(timerId);
      streamRef.current?.getTracks().forEach(tr => tr.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [mode, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  async function openCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    });
    streamRef.current = stream;
    if (videoRef.current) videoRef.current.srcObject = stream;
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }

  async function capturePhoto() {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedSrc(dataUrl);
    stopCamera();
    setPhase('analyzing');

    try {
      const productos = await analyzeTicketImage(dataUrl);
      setTicketProducts(productos);
      setSelected(productos.map(p => p.id));
      setPhase('results');
    } catch {
      setCamError(t('camera.ticket_error'));
    }
  }

  async function retake() {
    setCapturedSrc(null);
    setCamError(null);
    setPhase('camera');
    try { await openCamera(); } catch { setCamError(t('camera.cam_retry_error')); }
  }

  function toggleSelect(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function confirmTicket() {
    const products = ticketProducts
      .filter(p => selected.includes(p.id))
      .map(({ nombre, cantidad, precio_unidad }) => ({ nombre, cantidad, precio: precio_unidad ?? 0 }));
    onAddProducts(products);
    onClose();
  }

  function rescan() {
    setBarcodeProduct(null);
    setBarcodeQty(1);
    setBarcodePrice('');
    setCamError(null);
    setPhase('scanning'); // el useEffect se encarga de abrir la cámara
  }

  function confirmBarcode() {
    const precio = parseFloat(barcodePrice) || 0;
    onAddProducts([{ nombre: barcodeProduct.nombre, cantidad: barcodeQty, precio }]);
    onClose();
  }

  const selectedCount = selected.length;

  return (
    <div className="cam-modal" role="dialog" aria-modal="true">
      <div className="cam-modal__panel">

        {/* Header */}
        <div className="cam-modal__header">
          <span className="cam-modal__title">
            {mode === 'ticket' ? t('camera.scan_ticket') : t('camera.barcode')}
          </span>
          <button className="cam-modal__close" onClick={onClose} aria-label={t('camera.close')}>
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="cam-modal__body">

          {camError ? (
            <div className="cam-modal__error">
              <p>{camError}</p>
              <button className="cam-modal__btn-primary" onClick={onClose}>{t('camera.close')}</button>
            </div>

          ) : mode === 'ticket' ? (
            <>
              {(phase === 'camera' || phase === 'analyzing') && (
                <div className="cam-modal__viewfinder">
                  {phase === 'camera'
                    ? <video ref={videoRef} autoPlay playsInline muted className="cam-modal__video" />
                    : <>
                        {capturedSrc && <img src={capturedSrc} alt={t('camera.scan_ticket')} className="cam-modal__video" />}
                        <div className="cam-modal__analyzing-overlay">
                          <Loader2 size={36} strokeWidth={1.5} className="cam-modal__spinner" />
                          <p>{t('camera.analyzing')}</p>
                        </div>
                      </>
                  }
                </div>
              )}

              {phase === 'camera' && (
                <div className="cam-modal__controls">
                  <p className="cam-modal__hint">{t('camera.hint_ticket')}</p>
                  <button className="cam-modal__capture-btn" onClick={capturePhoto} aria-label={t('camera.scan_ticket')}>
                    <Camera size={28} strokeWidth={1.5} />
                  </button>
                </div>
              )}

              {phase === 'results' && (
                <div className="cam-modal__results">
                  <p className="cam-modal__results-hint">
                    {action === 'remove' ? t('camera.results_hint_remove') : t('camera.results_hint_add')}
                  </p>
                  <ul className="cam-modal__product-list">
                    {ticketProducts.map(p => {
                      const isOn = selected.includes(p.id);
                      return (
                        <li
                          key={p.id}
                          className={`cam-modal__product-item${isOn ? ' cam-modal__product-item--on' : ''}`}
                          onClick={() => toggleSelect(p.id)}
                        >
                          <span className="cam-modal__check">
                            {isOn
                              ? <CheckSquare size={18} strokeWidth={1.5} />
                              : <Square size={18} strokeWidth={1.5} />}
                          </span>
                          <span className="cam-modal__product-name">{p.nombre}</span>
                          <span className="cam-modal__product-qty">
                            {p.cantidad} {p.cantidad === 1 ? t('nevera.unit_singular') : t('nevera.unit_plural')}
                            {p.precio_unidad != null && (
                              <> · {(p.cantidad * p.precio_unidad).toLocaleString(undefined, { style: 'currency', currency: 'EUR' })}</>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="cam-modal__footer">
                    <button className="cam-modal__btn-secondary" onClick={retake}>
                      <RotateCcw size={14} strokeWidth={2} />
                      {t('camera.retake')}
                    </button>
                    <button
                      className="cam-modal__btn-primary"
                      onClick={confirmTicket}
                      disabled={selectedCount === 0}
                    >
                      {selectedCount > 0
                        ? t(action === 'remove' ? 'camera.remove_count_other' : 'camera.add_count_other', { count: selectedCount })
                        : action === 'remove' ? t('camera.remove_btn') : t('camera.add_btn')}
                    </button>
                  </div>
                </div>
              )}
            </>

          ) : (
            <>
              {phase === 'scanning' && (
                <>
                  <div className="cam-modal__viewfinder cam-modal__viewfinder--barcode">
                    <video ref={videoRef} autoPlay playsInline muted className="cam-modal__video" />
                    <div className="cam-modal__scan-overlay">
                      <div className="cam-modal__scan-frame">
                        <div className="cam-modal__scan-line" />
                      </div>
                    </div>
                  </div>
                  <div className="cam-modal__controls">
                    <p className="cam-modal__hint">{t('camera.hint_barcode')}</p>
                  </div>
                </>
              )}

              {phase === 'detected' && barcodeProduct && (
                <div className="cam-modal__results">
                  <div className="cam-modal__barcode-card">
                    <p className="cam-modal__barcode-label">{t('camera.detected')}</p>
                    <p className="cam-modal__barcode-name">{barcodeProduct.nombre}</p>
                    {barcodeProduct.categoria && (
                      <span className="cam-modal__barcode-cat">{barcodeProduct.categoria}</span>
                    )}
                    <div className="cam-modal__qty-row">
                      <span className="cam-modal__qty-label">{t('camera.qty_label')}</span>
                      <div className="cam-modal__qty-ctrl">
                        <button className="cam-modal__qty-btn" onClick={() => setBarcodeQty(v => Math.max(1, v - 1))}>
                          <Minus size={14} strokeWidth={2.5} />
                        </button>
                        <span className="cam-modal__qty-val">{barcodeQty}</span>
                        <button className="cam-modal__qty-btn" onClick={() => setBarcodeQty(v => v + 1)}>
                          <Plus size={14} strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                    {action === 'add' && (
                      <div className="cam-modal__qty-row">
                        <span className="cam-modal__qty-label">{t('camera.price_label')}</span>
                        <input
                          className="cam-modal__price-input"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={barcodePrice}
                          onChange={e => setBarcodePrice(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                  <div className="cam-modal__footer">
                    <button className="cam-modal__btn-secondary" onClick={rescan}>
                      <RotateCcw size={14} strokeWidth={2} />
                      {t('camera.rescan')}
                    </button>
                    <button className="cam-modal__btn-primary" onClick={confirmBarcode}>
                      {action === 'remove' ? t('camera.confirm_remove') : t('camera.confirm_add')}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}
