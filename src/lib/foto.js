// Reduce la foto en el propio móvil antes de subirla: recorte cuadrado, máx. 512 px y JPG.
// Así pesa unos 30-60 KB y el servidor nunca recibe la foto original (ni sus datos de GPS).
const MAX = 190_000; // el servidor acepta hasta 200 000 caracteres

export async function reducirFoto(archivo) {
  if (!archivo.type.startsWith('image/')) throw new Error('Elige una imagen.');
  let imagen;
  try {
    imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No se ha podido abrir esa imagen. Prueba con otra.');
  }
  const lado = Math.min(imagen.width, imagen.height);
  const x = (imagen.width - lado) / 2;
  const y = (imagen.height - lado) / 2;
  try {
    for (const [tam, calidad] of [[512, 0.85], [512, 0.7], [384, 0.7], [256, 0.7]]) {
      const lienzo = document.createElement('canvas');
      lienzo.width = lienzo.height = Math.min(tam, lado);
      lienzo.getContext('2d').drawImage(imagen, x, y, lado, lado, 0, 0, lienzo.width, lienzo.height);
      const url = lienzo.toDataURL('image/jpeg', calidad);
      if (url.length <= MAX) return url;
    }
  } finally {
    imagen.close?.();
  }
  throw new Error('La foto es demasiado grande. Prueba con otra.');
}
