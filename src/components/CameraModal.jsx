import { useState, useRef, useEffect } from 'react';
import { BrowserMultiFormatReader, BrowserCodeReader } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import {
  X, RotateCcw, Plus, Minus, Camera, Pencil,
  CheckSquare, Square, Loader2, Upload, FileText,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './CameraModal.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

async function fetchProductByBarcode(barcode, token) {
  const res = await fetch(`${API}/api/productos/barcode/${barcode}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Producto no encontrado');
  return res.json();
}

async function compressImage(dataUrl, maxPx = 1400) {
  if (!dataUrl.startsWith('data:image/')) return dataUrl;
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxPx / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width  * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function analyzeTicketImage(dataUrl, token) {
  const compressed = await compressImage(dataUrl);
  const res = await fetch(`${API}/api/tickets/analizar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ imagenBase64: compressed }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? data.message ?? 'Error al analizar el ticket');
  }
  const data = await res.json();
  const items = (data.items ?? data).map((p, i) => ({ ...p, id: i + 1 }));
  return { tienda: data.tienda ?? null, items };
}

// mode: 'ticket' | 'photo' | 'barcode'
export default function CameraModal({ mode, onClose, onAddProducts, action = 'add', token, productos = [] }) {
  const { t } = useTranslation();

  // Barcode scanner refs
  const barcodeVideoRef = useRef(null);
  // Photo capture refs
  const photoVideoRef   = useRef(null);
  const photoStreamRef  = useRef(null);
  // File upload ref
  const fileInputRef    = useRef(null);

  const initialPhase = mode === 'ticket' ? 'upload' : 'scanning';
  const [phase,        setPhase]        = useState(initialPhase);
  const [uploadedSrc,  setUploadedSrc]  = useState(null);
  const [uploadedType, setUploadedType] = useState(null);
  const [isDragging,   setIsDragging]   = useState(false);
  const [camError,     setCamError]     = useState(null);
  const [ticketProducts, setTicketProducts] = useState([]);
  const [ticketTienda,   setTicketTienda]   = useState(null);
  const [selected,       setSelected]       = useState([]);
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [barcodeNombre,  setBarcodeNombre]  = useState('');
  const [barcodeQty,     setBarcodeQty]     = useState(1);
  const [barcodePrice,   setBarcodePrice]   = useState('');
  const [barcodeRaw,     setBarcodeRaw]     = useState('');
  const [editingNameId,  setEditingNameId]  = useState(null);

  // ── Liberar stream de foto (helper compartido) ───────────────────────────────
  function stopPhotoStream() {
    if (photoStreamRef.current) {
      photoStreamRef.current.getTracks().forEach(tr => tr.stop());
      photoStreamRef.current = null;
    }
    if (photoVideoRef.current) {
      photoVideoRef.current.srcObject = null;
    }
  }

  // Garantía de limpieza al desmontar el modal, sea cual sea el phase
  useEffect(() => () => stopPhotoStream(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Barcode scanner ──────────────────────────────────────────────────────────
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
      if (mediaStream) { mediaStream.getTracks().forEach(tr => tr.stop()); mediaStream = null; }
      if (barcodeVideoRef.current) barcodeVideoRef.current.srcObject = null;
    }

    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } },
    }).then(stream => {
      if (detected) { stream.getTracks().forEach(tr => tr.stop()); return; }
      mediaStream = stream;
      if (barcodeVideoRef.current) barcodeVideoRef.current.srcObject = stream;
      return codeReader.decodeFromVideoElement(barcodeVideoRef.current, (result, _, controls) => {
        scanControls = controls;
        if (detected) return;
        if (result) {
          detected = true;
          stopAll();
          const value = result.getText();
          setPhase('analyzing');
          setBarcodeRaw(value);
          fetchProductByBarcode(value, token)
            .then(p => { setBarcodeProduct(p); setBarcodeNombre(p.nombre); setPhase('detected'); })
            .catch(() => setCamError(t('camera.barcode_error')));
        }
      });
    }).catch(() => {
      if (!detected) setCamError(t('camera.scanner_error'));
    });

    return () => {
      detected = true;
      stopAll();
      BrowserCodeReader.drawImageOnCanvas = originalDraw;
    };
  }, [mode, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Photo camera stream ──────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'photo' || phase !== 'scanning') return;

    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    }).then(stream => {
      photoStreamRef.current = stream;
      if (photoVideoRef.current) photoVideoRef.current.srcObject = stream;
    }).catch(() => setCamError(t('camera.cam_error')));

    return () => {
      if (photoStreamRef.current) {
        photoStreamRef.current.getTracks().forEach(tr => tr.stop());
        photoStreamRef.current = null;
      }
      if (photoVideoRef.current) photoVideoRef.current.srcObject = null;
    };
  }, [mode, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Photo capture ────────────────────────────────────────────────────────────
  async function capturePhoto() {
    const video = photoVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCamError('La cámara aún no está lista. Espera un momento e inténtalo de nuevo.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopPhotoStream();
    setUploadedSrc(dataUrl);
    setUploadedType('image');
    setPhase('analyzing');
    try {
      const { tienda, items } = await analyzeTicketImage(dataUrl, token);
      setTicketTienda(tienda);
      setTicketProducts(items);
      setSelected(items.map(p => p.id));
      setPhase('results');
    } catch (err) {
      setCamError(err.message || t('camera.ticket_error'));
    }
  }

  // ── File upload ──────────────────────────────────────────────────────────────
  async function handleFileSelect(file) {
    if (!file) return;
    setUploadedType(file.type === 'application/pdf' ? 'pdf' : 'image');
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target.result;
      setUploadedSrc(dataUrl);
      setPhase('analyzing');
      try {
        const { tienda, items } = await analyzeTicketImage(dataUrl, token);
        setTicketTienda(tienda);
        setTicketProducts(items);
        setSelected(items.map(p => p.id));
        setPhase('results');
      } catch (err) {
        setCamError(err.message || t('camera.ticket_error'));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }

  function retry() {
    setUploadedSrc(null);
    setUploadedType(null);
    setCamError(null);
    setTicketProducts([]);
    setSelected([]);
    setPhase(mode === 'photo' ? 'scanning' : 'upload');
  }

  // ── Ticket/photo result helpers ──────────────────────────────────────────────
  function changeResultQty(id, delta) {
    setTicketProducts(prev =>
      prev.map(p => p.id === id ? { ...p, cantidad: Math.max(1, (p.cantidad || 1) + delta) } : p)
    );
  }

  function changeResultName(id, nombre) {
    setTicketProducts(prev =>
      prev.map(p => p.id === id ? { ...p, nombre } : p)
    );
  }

  function toggleSelect(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function confirmTicket() {
    const selected_products = ticketProducts.filter(p => selected.includes(p.id));
    const products = selected_products.map(({ nombre, cantidad, precio_unidad }) => ({ nombre, cantidad, precio: precio_unidad ?? 0 }));
    onAddProducts(products);

    if (selected_products.length > 0 && token) {
      const items = selected_products.map(({ nombre, cantidad, precio_unidad, categoria }) => ({
        nombre,
        cantidad,
        precioUnidad: precio_unidad ?? 0,
        categoria: categoria ?? 'Otros',
      }));
      fetch(`${API}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fecha: new Date().toISOString().split('T')[0], tienda: ticketTienda, items }),
      }).catch(() => {});
    }

    handleClose();
  }

  // ── Barcode helpers ──────────────────────────────────────────────────────────
  function rescan() {
    setBarcodeProduct(null); setBarcodeNombre(''); setBarcodeQty(1);
    setBarcodePrice(''); setCamError(null); setPhase('scanning');
  }

  function confirmBarcode() {
    onAddProducts([{
      nombre: barcodeNombre.trim() || barcodeProduct.nombre,
      cantidad: barcodeQty,
      precio: parseFloat(barcodePrice) || 0,
      codigoBarras: barcodeRaw,
    }]);
    handleClose();
  }

  function handleClose() {
    stopPhotoStream();
    onClose();
  }

  const selectedCount = selected.length;
  const isTicketMode = mode === 'ticket' || mode === 'photo';

  const TITLES = {
    ticket: t('camera.scan_ticket'),
    photo:  t('camera.take_photo'),
    barcode: t('camera.barcode'),
  };

  return (
    <div className="cam-modal" role="dialog" aria-modal="true">
      <div className="cam-modal__panel">

        <div className="cam-modal__header">
          <span className="cam-modal__title">{TITLES[mode]}</span>
          <button className="cam-modal__close" onClick={handleClose} aria-label={t('camera.close')}>
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        <div className="cam-modal__body">
          <datalist id="cam-modal__nombres-list">
            {productos.map(p => <option key={p.id} value={p.nombre} />)}
          </datalist>

          {camError ? (
            <div className="cam-modal__error">
              <p>{camError}</p>
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                {isTicketMode && (
                  <button className="cam-modal__btn-secondary" onClick={retry}>
                    <RotateCcw size={14} strokeWidth={2} />
                    {t('camera.retry')}
                  </button>
                )}
                <button className="cam-modal__btn-primary" onClick={handleClose}>{t('camera.close')}</button>
              </div>
            </div>

          ) : isTicketMode ? (
            <>
              {/* ── Zona de subida (solo ticket) ── */}
              {phase === 'upload' && mode === 'ticket' && (
                <div className="cam-modal__upload-area">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: 'none' }}
                    onChange={e => handleFileSelect(e.target.files[0])}
                  />
                  <div
                    className={`cam-modal__upload-zone${isDragging ? ' cam-modal__upload-zone--dragging' : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                  >
                    <Upload size={36} strokeWidth={1.5} className="cam-modal__upload-icon" />
                    <p className="cam-modal__upload-text">{t('camera.upload_hint')}</p>
                    <p className="cam-modal__upload-sub">{t('camera.upload_sub')}</p>
                  </div>
                </div>
              )}

              {/* ── Cámara para foto (solo photo) ── */}
              {phase === 'scanning' && mode === 'photo' && (
                <>
                  <div className="cam-modal__viewfinder">
                    <video ref={photoVideoRef} autoPlay playsInline muted className="cam-modal__video" />
                  </div>
                  <div className="cam-modal__controls">
                    <p className="cam-modal__hint">{t('camera.hint_photo')}</p>
                    <button className="cam-modal__capture-btn" onClick={capturePhoto}>
                      <Camera size={28} strokeWidth={1.5} />
                    </button>
                  </div>
                </>
              )}

              {/* ── Analizando (compartido) ── */}
              {phase === 'analyzing' && (
                <div className="cam-modal__viewfinder">
                  {uploadedType === 'image' && uploadedSrc && (
                    <img src={uploadedSrc} alt="" className="cam-modal__video" />
                  )}
                  {uploadedType === 'pdf' && (
                    <div className="cam-modal__pdf-preview">
                      <FileText size={48} strokeWidth={1} />
                      <span>PDF</span>
                    </div>
                  )}
                  <div className="cam-modal__analyzing-overlay">
                    <Loader2 size={36} strokeWidth={1.5} className="cam-modal__spinner" />
                    <p>{t('camera.analyzing')}</p>
                  </div>
                </div>
              )}

              {/* ── Resultados (compartido) ── */}
              {phase === 'results' && (
                <div className="cam-modal__results">
                  <p className="cam-modal__results-hint">
                    {action === 'remove' ? t('camera.results_hint_remove') : t('camera.results_hint_add')}
                  </p>
                  <ul className="cam-modal__product-list">
                    {ticketProducts.map(p => {
                      const isOn = selected.includes(p.id);
                      const editing = editingNameId === p.id;
                      return (
                        <li
                          key={p.id}
                          className={`cam-modal__product-item${isOn ? ' cam-modal__product-item--on' : ''}`}
                          onClick={() => !editing && toggleSelect(p.id)}
                        >
                          <span className="cam-modal__check">
                            {isOn ? <CheckSquare size={18} strokeWidth={1.5} /> : <Square size={18} strokeWidth={1.5} />}
                          </span>
                          <span className="cam-modal__product-name">
                            {editing ? (
                              <input
                                className="cam-modal__name-input"
                                value={p.nombre}
                                list="cam-modal__nombres-list"
                                autoFocus
                                onClick={e => e.stopPropagation()}
                                onChange={e => changeResultName(p.id, e.target.value)}
                                onBlur={() => setEditingNameId(null)}
                                onKeyDown={e => { if (e.key === 'Enter') setEditingNameId(null); e.stopPropagation(); }}
                              />
                            ) : (
                              <span
                                className="cam-modal__product-nombre"
                                onClick={e => { e.stopPropagation(); setEditingNameId(p.id); }}
                              >
                                {p.nombre}
                                <Pencil size={10} strokeWidth={2} className="cam-modal__edit-icon" />
                              </span>
                            )}
                            {p.precio_unidad != null && (
                              <span className="cam-modal__product-price">
                                {(p.cantidad * p.precio_unidad).toLocaleString(undefined, { style: 'currency', currency: 'EUR' })}
                              </span>
                            )}
                          </span>
                          <div className="cam-modal__result-qty" onClick={e => e.stopPropagation()}>
                            <button className="cam-modal__qty-btn" onClick={() => changeResultQty(p.id, -1)}>
                              <Minus size={12} strokeWidth={2.5} />
                            </button>
                            <span className="cam-modal__qty-val">{p.cantidad}</span>
                            <button className="cam-modal__qty-btn" onClick={() => changeResultQty(p.id, 1)}>
                              <Plus size={12} strokeWidth={2.5} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="cam-modal__footer">
                    <button className="cam-modal__btn-secondary" onClick={retry}>
                      <RotateCcw size={14} strokeWidth={2} />
                      {mode === 'photo' ? t('camera.retake') : t('camera.reupload')}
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
            /* ── Modo barcode ── */
            <>
              {phase === 'scanning' && (
                <>
                  <div className="cam-modal__viewfinder cam-modal__viewfinder--barcode">
                    <video ref={barcodeVideoRef} autoPlay playsInline muted className="cam-modal__video" />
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
                    <p>{t('camera.analyzing_barcode')}</p>
                  </div>
                </div>
              )}

              {phase === 'detected' && barcodeProduct && (() => {
                const enNevera     = action === 'remove'
                  ? productos.find(p => p.nombre.toLowerCase() === barcodeNombre.trim().toLowerCase())
                  : null;
                const maxQty       = enNevera ? enNevera.cantidad : null;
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
                        list="cam-modal__nombres-list"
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
                                type="number" min="0" step="0.01" placeholder="0.00"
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
      </div>
    </div>
  );
}
