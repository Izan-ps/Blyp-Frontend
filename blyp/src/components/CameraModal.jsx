import { useState, useRef, useEffect } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import {
  X, Camera, RotateCcw, Plus, Minus,
  CheckSquare, Square, Loader2,
} from 'lucide-react';
import './CameraModal.css';

// ── Mock ticket — sustituir por respuesta real de la IA ───────────────────────
// La IA devuelve precio_unidad extraído del ticket
const MOCK_TICKET_PRODUCTS = [
  { id: 1, nombre: 'Leche semidesnatada',   cantidad: 2, precio_unidad: 1.45 },
  { id: 2, nombre: 'Pan de molde integral', cantidad: 1, precio_unidad: 2.30 },
  { id: 3, nombre: 'Yogur natural',         cantidad: 4, precio_unidad: 0.65 },
  { id: 4, nombre: 'Zumo de naranja',       cantidad: 1, precio_unidad: 1.89 },
];

// ── Consulta barcode al servidor ──────────────────────────────────────────────
// TODO: reemplazar por llamada real cuando el back esté listo
async function fetchProductByBarcode(barcode) {
  // const res  = await fetch(`/api/productos/barcode/${barcode}`);
  // const data = await res.json();
  // return { nombre: data.nombre, categoria: data.categoria };
  // Nota: el precio lo introduce el usuario manualmente tras detectar el barcode.

  // Mock temporal:
  console.log('[barcode detectado]', barcode);
  return { nombre: 'Leche entera Pascual 1L', categoria: 'Lácteos' };
}

// ── Envía imagen del ticket a la IA ──────────────────────────────────────────
// TODO: reemplazar por llamada real cuando el back esté listo
async function analyzeTicketImage(dataUrl) {
  // const res  = await fetch('/api/ticket/analizar', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ image: dataUrl }),
  // });
  // const data = await res.json();
  // return data.productos; // [{ nombre, cantidad, precio_unidad }]

  // Mock temporal:
  await new Promise(r => setTimeout(r, 2500));
  return MOCK_TICKET_PRODUCTS;
}
// ─────────────────────────────────────────────────────────────────────────────

export default function CameraModal({ mode, onClose, onAddProducts, action = 'add' }) {
  const videoRef    = useRef(null);
  const streamRef   = useRef(null);
  const canvasRef   = useRef(null);
  const readerRef   = useRef(null); // ZXing reader

  // ticket phases:  'camera' | 'analyzing' | 'results'
  // barcode phases: 'scanning' | 'detected'
  const [phase,          setPhase]          = useState(mode === 'ticket' ? 'camera' : 'scanning');
  const [capturedSrc,    setCapturedSrc]    = useState(null);
  const [camError,       setCamError]       = useState(null);
  const [ticketProducts, setTicketProducts] = useState([]);
  const [selected,       setSelected]       = useState([]);
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [barcodeQty,     setBarcodeQty]     = useState(1);
  const [barcodePrice,   setBarcodePrice]   = useState('');

  // ── Cámara: abrir al montar ───────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    openCamera().catch(() => {
      if (!cancelled)
        setCamError('No se pudo acceder a la cámara. Comprueba los permisos del navegador.');
    });
    return () => {
      cancelled = true;
      stopCamera();
      readerRef.current?.reset();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── ZXing: escanear cuando phase === 'scanning' ───────────────────────────
  useEffect(() => {
    if (mode !== 'barcode' || phase !== 'scanning') return;
    if (!videoRef.current) return;

    let controls = null;
    let cancelled = false;

    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    reader
      .decodeFromVideoElement(videoRef.current, async (result, err) => {
        if (cancelled || !result) return;
        cancelled = true;          // evitar múltiples disparos
        controls?.stop();
        stopCamera();

        try {
          const producto = await fetchProductByBarcode(result.getText());
          setBarcodeProduct(producto);
          setPhase('detected');
        } catch {
          setCamError('Error al buscar el producto. Inténtalo de nuevo.');
        }
      })
      .then(c => { if (cancelled) c.stop(); else controls = c; })
      .catch(() => setCamError('No se pudo iniciar el escáner de códigos.'));

    return () => {
      cancelled = true;
      controls?.stop();
    };
  }, [mode, phase]);

  // ── Helpers de cámara ─────────────────────────────────────────────────────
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

  // ── Ticket: capturar foto ─────────────────────────────────────────────────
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
      setCamError('Error al analizar el ticket. Inténtalo de nuevo.');
    }
  }

  async function retake() {
    setCapturedSrc(null);
    setCamError(null);
    setPhase('camera');
    try { await openCamera(); } catch { setCamError('No se pudo acceder a la cámara.'); }
  }

  // ── Ticket: confirmar ─────────────────────────────────────────────────────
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

  // ── Barcode: volver a escanear ────────────────────────────────────────────
  async function rescan() {
    readerRef.current?.reset();
    setBarcodeProduct(null);
    setBarcodeQty(1);
    setBarcodePrice('');
    setCamError(null);
    try {
      await openCamera();
      setPhase('scanning'); // dispara el useEffect de ZXing
    } catch {
      setCamError('No se pudo acceder a la cámara.');
    }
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

        {/* ── Header ── */}
        <div className="cam-modal__header">
          <span className="cam-modal__title">
            {mode === 'ticket' ? 'Escanear ticket' : 'Código de barras'}
          </span>
          <button className="cam-modal__close" onClick={onClose} aria-label="Cerrar">
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="cam-modal__body">

          {camError ? (
            <div className="cam-modal__error">
              <p>{camError}</p>
              <button className="cam-modal__btn-primary" onClick={onClose}>Cerrar</button>
            </div>

          ) : mode === 'ticket' ? (
            /* ════ TICKET ════ */
            <>
              {(phase === 'camera' || phase === 'analyzing') && (
                <div className="cam-modal__viewfinder">
                  {phase === 'camera'
                    ? <video ref={videoRef} autoPlay playsInline muted className="cam-modal__video" />
                    : <>
                        {capturedSrc && <img src={capturedSrc} alt="Ticket capturado" className="cam-modal__video" />}
                        <div className="cam-modal__analyzing-overlay">
                          <Loader2 size={36} strokeWidth={1.5} className="cam-modal__spinner" />
                          <p>Analizando ticket con IA…</p>
                        </div>
                      </>
                  }
                </div>
              )}

              {phase === 'camera' && (
                <div className="cam-modal__controls">
                  <p className="cam-modal__hint">Apunta al ticket y captura</p>
                  <button className="cam-modal__capture-btn" onClick={capturePhoto} aria-label="Capturar foto">
                    <Camera size={28} strokeWidth={1.5} />
                  </button>
                </div>
              )}

              {phase === 'results' && (
                <div className="cam-modal__results">
                  <p className="cam-modal__results-hint">Selecciona los productos a {action === 'remove' ? 'eliminar' : 'añadir'}</p>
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
                            {p.cantidad} {p.cantidad === 1 ? 'ud' : 'uds'}
                            {p.precio_unidad != null && (
                              <> · {(p.cantidad * p.precio_unidad).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="cam-modal__footer">
                    <button className="cam-modal__btn-secondary" onClick={retake}>
                      <RotateCcw size={14} strokeWidth={2} />
                      Repetir
                    </button>
                    <button
                      className="cam-modal__btn-primary"
                      onClick={confirmTicket}
                      disabled={selectedCount === 0}
                    >
                      {selectedCount > 0
                        ? `${action === 'remove' ? 'Eliminar' : 'Añadir'} ${selectedCount} producto${selectedCount > 1 ? 's' : ''}`
                        : action === 'remove' ? 'Eliminar' : 'Añadir'}
                    </button>
                  </div>
                </div>
              )}
            </>

          ) : (
            /* ════ BARCODE ════ */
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
                    <p className="cam-modal__hint">Apunta al código de barras del producto</p>
                  </div>
                </>
              )}

              {phase === 'detected' && barcodeProduct && (
                <div className="cam-modal__results">
                  <div className="cam-modal__barcode-card">
                    <p className="cam-modal__barcode-label">Producto detectado</p>
                    <p className="cam-modal__barcode-name">{barcodeProduct.nombre}</p>
                    {barcodeProduct.categoria && (
                      <span className="cam-modal__barcode-cat">{barcodeProduct.categoria}</span>
                    )}
                    <div className="cam-modal__qty-row">
                      <span className="cam-modal__qty-label">Cantidad</span>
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
                        <span className="cam-modal__qty-label">Precio / ud (€)</span>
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
                      Otro producto
                    </button>
                    <button className="cam-modal__btn-primary" onClick={confirmBarcode}>
                      {action === 'remove' ? 'Eliminar de la nevera' : 'Añadir a la nevera'}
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
