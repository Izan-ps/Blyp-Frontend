import { useState, useRef, useEffect } from 'react';
import { BrowserMultiFormatReader, BrowserCodeReader } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import {
  X, Camera, RotateCcw, Plus, Minus,
  CheckSquare, Square, Loader2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './CameraModal.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const MOCK_TICKET_PRODUCTS = [
  { id: 1, nombre: 'Leche semidesnatada',   cantidad: 2, precio_unidad: 1.45 },
  { id: 2, nombre: 'Pan de molde integral', cantidad: 1, precio_unidad: 2.30 },
  { id: 3, nombre: 'Yogur natural',         cantidad: 4, precio_unidad: 0.65 },
  { id: 4, nombre: 'Zumo de naranja',       cantidad: 1, precio_unidad: 1.89 },
];

async function fetchProductByBarcode(barcode, token) {
  const res = await fetch(`${API}/api/productos/barcode/${barcode}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Producto no encontrado');
  return res.json();
}

async function analyzeTicketImage(_dataUrl) {
  await new Promise(r => setTimeout(r, 2500));
  return MOCK_TICKET_PRODUCTS;
}

export default function CameraModal({ mode, onClose, onAddProducts, action = 'add', token, productos = [] }) {
  const { t } = useTranslation();
  const videoRef  = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);

  const [phase,          setPhase]          = useState(mode === 'ticket' ? 'camera' : 'scanning');
  const [capturedSrc,    setCapturedSrc]    = useState(null);
  const [camError,       setCamError]       = useState(null);
  const [ticketProducts, setTicketProducts] = useState([]);
  const [selected,       setSelected]       = useState([]);
  const [barcodeProduct,   setBarcodeProduct]   = useState(null);
  const [barcodeNombre,    setBarcodeNombre]    = useState('');
  const [barcodeQty,       setBarcodeQty]       = useState(1);
  const [barcodePrice,     setBarcodePrice]     = useState('');
  const [barcodeRaw,       setBarcodeRaw]       = useState('');

  useEffect(() => {
    if (mode !== 'ticket') return;
    let cancelled = false;
    openCamera().catch(() => {
      if (!cancelled) setCamError(t('camera.cam_error'));
    });
    return () => { cancelled = true; stopCamera(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (mode !== 'barcode' || phase !== 'scanning') return;

    const hints = new Map([
      [DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13, BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,  BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_128, BarcodeFormat.CODE_39,
        BarcodeFormat.QR_CODE,
      ]],
      [DecodeHintType.TRY_HARDER, true],
    ]);
    const codeReader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 });
    let detected = false;
    let scanControls = null;

    const originalDraw = BrowserCodeReader.drawImageOnCanvas;
    BrowserCodeReader.drawImageOnCanvas = function stretchContrast(ctx, src) {
      ctx.drawImage(src, 0, 0);
      const { width, height } = ctx.canvas;
      if (!width || !height) return;
      const img = ctx.getImageData(0, 0, width, height);
      const d = img.data;
      let lo = 255, hi = 0;
      for (let i = 0; i < d.length; i += 4) {
        const v = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      const range = hi - lo || 1;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.round(((d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8) - lo) * 255 / range;
        d[i] = d[i + 1] = d[i + 2] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
      ctx.putImageData(img, 0, 0);
    };

    let mediaStream = null;

    function stopAll() {
      try { scanControls?.stop(); } catch (_) {}
      if (mediaStream) {
        mediaStream.getTracks().forEach(tr => tr.stop());
        mediaStream = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }

    navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width:  { ideal: 1920, min: 1280 },
        height: { ideal: 1080, min: 720 },
      },
    }).then(stream => {
      if (detected) { stream.getTracks().forEach(tr => tr.stop()); return; }
      mediaStream = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      return codeReader.decodeFromVideoElement(
        videoRef.current,
        (result, _, controls) => {
          scanControls = controls;
          if (detected) return;
          if (result) {
            detected = true;
            stopAll();
            const value = result.getText();
            setPhase('analyzing');
            setBarcodeRaw(value);
            fetchProductByBarcode(value, token)
              .then(producto => { setBarcodeProduct(producto); setBarcodeNombre(producto.nombre); setPhase('detected'); })
              .catch(() => setCamError(t('camera.barcode_error')));
          }
        },
      );
    }).catch(() => {
      if (!detected) setCamError(t('camera.scanner_error'));
    });

    return () => {
      detected = true;
      stopAll();
      BrowserCodeReader.drawImageOnCanvas = originalDraw;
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
    streamRef.current?.getTracks().forEach(tr => tr.stop());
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
    setBarcodeNombre('');
    setBarcodeQty(1);
    setBarcodePrice('');
    setCapturedSrc(null);
    setCamError(null);
    setPhase('scanning');
  }

  function confirmBarcode() {
    const precio = parseFloat(barcodePrice) || 0;
    onAddProducts([{
      nombre: barcodeNombre.trim() || barcodeProduct.nombre,
      cantidad: barcodeQty,
      precio,
      codigoBarras: barcodeRaw,
    }]);
    onClose();
  }

  const selectedCount = selected.length;

  return (
    <div className="cam-modal" role="dialog" aria-modal="true">
      <div className="cam-modal__panel">

        <div className="cam-modal__header">
          <span className="cam-modal__title">
            {mode === 'ticket' ? t('camera.scan_ticket') : t('camera.barcode')}
          </span>
          <button className="cam-modal__close" onClick={onClose} aria-label={t('camera.close')}>
            <X size={20} strokeWidth={2} />
          </button>
        </div>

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

              {phase === 'analyzing' && (
                <div className="cam-modal__viewfinder">
                  <div className="cam-modal__analyzing-overlay cam-modal__analyzing-overlay--full">
                    <Loader2 size={36} strokeWidth={1.5} className="cam-modal__spinner" />
                    <p>{t('camera.analyzing')}</p>
                  </div>
                </div>
              )}

              {phase === 'detected' && barcodeProduct && (() => {
                const enNevera = action === 'remove'
                  ? productos.find(p => p.nombre.toLowerCase() === barcodeNombre.trim().toLowerCase())
                  : null;
                const maxQty = enNevera ? enNevera.cantidad : null;
                const noDisponible = action === 'remove' && !enNevera;
                return (
                  <div className="cam-modal__results">
                    <div className="cam-modal__barcode-card">
                      <p className="cam-modal__barcode-label">
                        {barcodeProduct.nombrePersonalizado ? t('camera.detected_saved') : t('camera.detected')}
                      </p>
                      <input
                        className="cam-modal__barcode-name-input"
                        type="text"
                        value={barcodeNombre}
                        onChange={e => setBarcodeNombre(e.target.value)}
                      />
                      {barcodeRaw && (
                        <p style={{ fontSize: '0.7rem', color: '#888', fontFamily: 'monospace', margin: '2px 0 0' }}>{barcodeRaw}</p>
                      )}
                      {barcodeProduct.categoria && (
                        <span className="cam-modal__barcode-cat">{barcodeProduct.categoria}</span>
                      )}
                      {noDisponible ? (
                        <p className="cam-modal__not-in-fridge">{t('nevera.not_found')}</p>
                      ) : (
                        <>
                          <div className="cam-modal__qty-row">
                            <span className="cam-modal__qty-label">{t('camera.qty_label')}</span>
                            <div className="cam-modal__qty-ctrl">
                              <button className="cam-modal__qty-btn" onClick={() => setBarcodeQty(v => Math.max(1, v - 1))}>
                                <Minus size={14} strokeWidth={2.5} />
                              </button>
                              <span className="cam-modal__qty-val">
                                {barcodeQty}{maxQty ? ` / ${maxQty}` : ''}
                              </span>
                              <button className="cam-modal__qty-btn" onClick={() => setBarcodeQty(v => maxQty ? Math.min(v + 1, maxQty) : v + 1)}>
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
                        </>
                      )}
                    </div>
                    <div className="cam-modal__footer">
                      <button className="cam-modal__btn-secondary" onClick={rescan}>
                        <RotateCcw size={14} strokeWidth={2} />
                        {t('camera.rescan')}
                      </button>
                      {!noDisponible && (
                        <button className="cam-modal__btn-primary" onClick={confirmBarcode}>
                          {action === 'remove' ? t('camera.confirm_remove') : t('camera.confirm_add')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </>
          )}

        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}
