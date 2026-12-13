/** Formato que sabe grabar este navegador (Chrome/Android: webm; Safari/iPhone: mp4). null si no puede grabar. */
export function tipoAudio() {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const t of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) {
    if (MediaRecorder.isTypeSupported?.(t)) return t;
  }
  return '';
}

export function puedeGrabar() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && tipoAudio() !== null;
}
