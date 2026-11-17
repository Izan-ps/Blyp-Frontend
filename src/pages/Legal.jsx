import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CabeceraPublica, PiePublico } from '../components/Publica';

const ACTUALIZADO = '17 de noviembre de 2026';
const CORREO = 'privacidad@appblyp.com';

const DOCUMENTOS = {
  privacidad: {
    titulo: 'Política de privacidad',
    intro: 'Qué datos guarda Blyp, para qué y qué puedes hacer con ellos, conforme al Reglamento General de Protección de Datos (RGPD) y la LOPDGDD.',
    secciones: [
      ['Responsable', <p key="1">El responsable del tratamiento es Blyp. Para cualquier cuestión sobre tus datos escríbenos a <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>],
      ['Qué datos tratamos', (
        <ul key="2">
          <li><strong>Cuenta:</strong> nombre, correo electrónico y contraseña (guardada siempre cifrada con un hash irreversible).</li>
          <li><strong>Despensa:</strong> los productos que registras, sus cantidades, unidades, categorías y los mínimos que fijas.</li>
          <li><strong>Movimientos:</strong> el historial de entradas y salidas, con fecha y forma de registro, y tu lista de la compra.</li>
          <li><strong>Tickets:</strong> cuando lees un ticket, la imagen se envía a nuestro proveedor de IA para extraer los productos y no se guarda. Sí guardamos los productos, cantidades, precios y la tienda que confirmas.</li>
          <li><strong>Códigos de barras:</strong> para identificar un producto consultamos la base de datos pública Open Food Facts enviando solo el número del código, nunca datos tuyos.</li>
          <li><strong>Pagos:</strong> si te suscribes a Pro guardamos el identificador de cliente y de suscripción de Stripe. Los datos de la tarjeta los trata solo Stripe.</li>
          <li><strong>Datos técnicos:</strong> dirección IP y datos del navegador, solo para seguridad (por ejemplo, limitar intentos de acceso).</li>
        </ul>
      )],
      ['Para qué los usamos', (
        <ul key="3">
          <li>Darte acceso a tu cuenta y mantener tu despensa y tu lista de la compra.</li>
          <li>Calcular qué falta en casa y preparar la lista automáticamente.</li>
          <li>Enviarte los códigos de verificación por correo.</li>
          <li>Proteger el servicio frente a abusos y cumplir obligaciones legales.</li>
        </ul>
      )],
      ['Base jurídica', <p key="4">La ejecución del servicio que aceptas al registrarte (art. 6.1.b RGPD) y nuestro interés legítimo en mantenerlo seguro (art. 6.1.f RGPD).</p>],
      ['Encargados del tratamiento', <p key="5">Usamos proveedores para alojar la aplicación, enviar correos, leer tickets y generar recetas con IA, y cobrar el plan Pro (Stripe, que trata los datos de pago: Blyp nunca ve el número de tu tarjeta). Solo reciben los datos imprescindibles para su función y están obligados por contrato a protegerlos.</p>],
      ['Cuánto tiempo los guardamos', <p key="6">Mientras tengas la cuenta. Si la eliminas desde Cuenta, borramos al momento tu despensa, tu lista y tu historial. Las copias de seguridad se sobrescriben en un máximo de 30 días.</p>],
      ['Tus derechos', <p key="7">Puedes pedir acceso, rectificación, supresión, portabilidad, oposición o limitación escribiendo a <a href={`mailto:${CORREO}`}>{CORREO}</a>. Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>],
      ['Seguridad', <p key="8">Toda la comunicación va cifrada con TLS. Cada usuario solo puede ver y modificar sus propios datos.</p>],
    ],
  },
  terminos: {
    titulo: 'Términos de uso',
    intro: 'Las condiciones para usar Blyp. Al crear una cuenta las aceptas.',
    secciones: [
      ['El servicio', <p key="1">Blyp permite llevar el inventario de los alimentos de casa registrando lo que entra y lo que sale, y genera una lista de la compra a partir de los mínimos que defines, a la que puedes añadir cosas a mano. Con el plan Pro además ves tus gastos en comida y recibes recetas con lo que tienes.</p>],
      ['Tu cuenta', (
        <ul key="2">
          <li>Necesitas un correo válido y una contraseña segura.</li>
          <li>Eres responsable de mantener tu contraseña en secreto y de la actividad de tu cuenta.</li>
          <li>Avísanos si sospechas de un acceso no autorizado.</li>
        </ul>
      )],
      ['Plan Pro y pagos', <p key="2b">Blyp tiene un plan gratuito y un plan Pro de pago mensual, con el precio que se indica en la web antes de pagar. El pago lo gestiona Stripe y la suscripción se renueva cada mes hasta que la canceles desde Cuenta. Al cancelar pierdes las funciones Pro, pero no tus datos.</p>],
      ['Lectura de tickets', <p key="3">La lectura con IA puede equivocarse. Revisa los productos detectados antes de guardarlos. Cada cuenta puede leer un número limitado de tickets al mes; la propia aplicación te indica cuántos te quedan.</p>],
      ['Uso aceptable', <p key="4">No está permitido intentar acceder a datos de otros usuarios, saturar el servicio, automatizar peticiones de forma abusiva ni usar Blyp para fines ilícitos. Podemos suspender las cuentas que lo hagan.</p>],
      ['Tus datos', <p key="5">Lo que registras es tuyo. Solo lo tratamos para prestarte el servicio, como explica la <Link to="/privacidad">política de privacidad</Link>.</p>],
      ['Responsabilidad', <p key="6">Ofrecemos Blyp tal cual. Trabajamos para que funcione siempre, pero no podemos garantizar que no haya interrupciones o errores. Blyp es una ayuda para organizarte: comprueba siempre el estado y la caducidad de los alimentos.</p>],
      ['Cambios', <p key="7">Si cambiamos estos términos de forma relevante te avisaremos con al menos 15 días de antelación.</p>],
      ['Ley aplicable', <p key="8">Estos términos se rigen por la legislación española, sin perjuicio de los derechos que te reconozca la normativa de consumidores.</p>],
    ],
  },
  cookies: {
    titulo: 'Cookies',
    intro: 'Blyp no usa cookies de publicidad ni de análisis.',
    secciones: [
      ['Qué guardamos en tu navegador', (
        <ul key="1">
          <li><strong>Sesión:</strong> un identificador para que no tengas que entrar cada vez. Se borra al cerrar sesión.</li>
          <li><strong>Lista marcada:</strong> qué productos has marcado como metidos en el carro, para no perderlo si se cierra la pestaña en el súper.</li>
        </ul>
      )],
      ['Cómo lo guardamos', <p key="2">Estos datos se guardan en el almacenamiento local del navegador, no en cookies, y nunca se comparten con terceros. Son imprescindibles para que la aplicación funcione, por eso no pedimos consentimiento.</p>],
      ['Fuentes', <p key="3">Cargamos la tipografía desde Google Fonts. Google puede registrar la petición técnica (dirección IP) al servir el archivo.</p>],
      ['Cómo borrarlos', <p key="4">Cierra sesión o borra los datos del sitio desde la configuración de tu navegador.</p>],
    ],
  },
};

export default function Legal({ documento }) {
  const doc = DOCUMENTOS[documento];
  useEffect(() => { document.title = `${doc.titulo} · Blyp`; }, [doc.titulo]);

  return (
    <div className="pub">
      <CabeceraPublica />
      <main className="pub-ancho legal">
        <nav className="legal__indice" aria-label="Documentos legales">
          <Link to="/privacidad" aria-current={documento === 'privacidad' ? 'page' : undefined}>Privacidad</Link>
          <Link to="/terminos" aria-current={documento === 'terminos' ? 'page' : undefined}>Términos</Link>
          <Link to="/cookies" aria-current={documento === 'cookies' ? 'page' : undefined}>Cookies</Link>
        </nav>
        <article className="legal__texto">
          <h1>{doc.titulo}</h1>
          <p className="legal__fecha">Actualizado el {ACTUALIZADO}</p>
          <p className="legal__intro">{doc.intro}</p>
          {doc.secciones.map(([t, c]) => (
            <section key={t}>
              <h2>{t}</h2>
              {c}
            </section>
          ))}
        </article>
      </main>
      <PiePublico />
    </div>
  );
}
