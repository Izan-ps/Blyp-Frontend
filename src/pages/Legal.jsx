import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CabeceraPublica, PiePublico } from '../components/Publica';

const ACTUALIZADO = '18 de noviembre de 2026';
const CORREO = 'privacidad@appblyp.com';

// Titular del servicio (art. 10 LSSI-CE y art. 13 RGPD)
const TITULAR = {
  nombre: 'Izan Ponce de León Sufuentes',
  nif: '58020729D',
  domicilio: 'Rúa León 57, bajo, 15008 A Coruña (España)',
  web: 'appblyp.com',
};

// Proveedores que tratan datos por cuenta de Blyp (art. 28 RGPD)
const ENCARGADOS = [
  ['Vercel Inc. (EE. UU.)', 'Sirve la web.', 'Red mundial; datos de uso técnicos (IP).'],
  ['Render Services, Inc. (EE. UU.)', 'Ejecuta el servidor de la aplicación.', 'Servidores en Fráncfort (Alemania).'],
  ['Neon (EE. UU.)', 'Base de datos con tu cuenta, despensa, lista e historial.', 'Servidores en Fráncfort (Alemania).'],
  ['Resend (EE. UU.)', 'Envía los correos con los códigos de verificación.', 'Recibe tu nombre y tu correo.'],
  ['Groq, Inc. (EE. UU.)', 'Lee los tickets, transcribe y entiende lo que dictas de tu despensa y propone recetas con inteligencia artificial.', 'Recibe solo la imagen del ticket, la grabación o el texto de lo que dictas, los nombres de tus productos o tu petición; nunca tu nombre ni tu correo.'],
  ['Stripe Payments Europe, Ltd. (Irlanda)', 'Cobra el plan Pro.', 'Trata los datos de pago; Blyp nunca ve tu tarjeta.'],
];

const DOCUMENTOS = {
  privacidad: {
    titulo: 'Política de privacidad',
    intro: 'Qué datos guarda Blyp, para qué y qué puedes hacer con ellos, conforme al Reglamento General de Protección de Datos (RGPD) y la LOPDGDD.',
    secciones: [
      ['Responsable', <p key="1">El responsable del tratamiento es {TITULAR.nombre} (NIF {TITULAR.nif}), con domicilio en {TITULAR.domicilio}, titular de Blyp. Para cualquier cuestión sobre tus datos escríbenos a <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>],
      ['Qué datos tratamos', (
        <ul key="2">
          <li><strong>Cuenta:</strong> nombre, correo electrónico y contraseña (guardada siempre cifrada con un hash irreversible).</li>
          <li><strong>Foto de perfil (opcional):</strong> solo si la añades. Se reduce en tu móvil antes de subirla (512 px, sin la ubicación ni otros datos de la foto original) y puedes quitarla cuando quieras.</li>
          <li><strong>Despensa:</strong> los productos que registras, sus cantidades, unidades, categorías y los mínimos que fijas.</li>
          <li><strong>Movimientos:</strong> el historial de entradas y salidas, con fecha y forma de registro, y tu lista de la compra.</li>
          <li><strong>Tickets:</strong> cuando lees un ticket, la imagen se envía a nuestro proveedor de IA para extraer los productos y no se guarda. Sí guardamos los productos, cantidades, precios y la tienda que confirmas.</li>
          <li><strong>Dictado de la despensa:</strong> cuando dictas lo que tienes en casa, la grabación de tu voz (o el texto, si lo escribes) se envía al mismo proveedor de IA para pasarla a texto y sacar los alimentos, junto con los nombres de los productos que ya tienes, para que coincidan. La grabación no se guarda. Guardamos los productos y cantidades que confirmas y la fecha, para contar los dictados del año.</li>
          <li><strong>Códigos de barras:</strong> para identificar un producto consultamos la base de datos pública Open Food Facts enviando solo el número del código, nunca datos tuyos. El nombre que nos devuelve se pasa a la IA para quedarnos con el nombre de casa («Leche» en vez de la marca), y guardamos qué códigos corresponden a cada producto de tu despensa.</li>
          <li><strong>Pagos:</strong> si te suscribes a Pro guardamos el identificador de cliente y de suscripción de Stripe. Los datos de la tarjeta los trata solo Stripe.</li>
          <li><strong>Casa compartida:</strong> si invitas a alguien a tu casa o te unes a la de otra persona, todos los de la casa ven y cambian la misma despensa, lista, historial y gastos, y ven el nombre de los demás. Puedes salir o quitar a alguien cuando quieras.</li>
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
      ['Encargados del tratamiento', (
        <div key="5">
          <p>Estos proveedores tratan datos por cuenta de Blyp. Solo reciben lo imprescindible para su función y están obligados por contrato a protegerlos:</p>
          <ul>
            {ENCARGADOS.map(([quien, para, como]) => <li key={quien}><strong>{quien}:</strong> {para} {como}</li>)}
          </ul>
          <p>Varios tienen sede en Estados Unidos. Esas transferencias se amparan en el Marco de Privacidad de Datos UE-EE. UU. o en las cláusulas contractuales tipo de la Comisión Europea incluidas en sus contratos de tratamiento.</p>
        </div>
      )],
      ['Cuánto tiempo los guardamos', <p key="6">Mientras tengas la cuenta. Si la eliminas desde Cuenta, borramos al momento tu despensa, tu lista y tu historial. Las copias de seguridad se sobrescriben en un máximo de 30 días.</p>],
      ['Edad mínima', <p key="6b">Blyp es para mayores de 14 años. Si eres menor de esa edad, no crees una cuenta.</p>],
      ['Tus derechos', <p key="7">Puedes descargar todos tus datos desde <strong>Cuenta → Tus datos</strong> y borrarlos desde <strong>Cuenta → Eliminar cuenta</strong>. También puedes pedir acceso, rectificación, supresión, portabilidad, oposición o limitación escribiendo a <a href={`mailto:${CORREO}`}>{CORREO}</a>. Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>],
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
          <li>Tienes que tener al menos 14 años.</li>
          <li>Necesitas un correo válido y una contraseña segura.</li>
          <li>Eres responsable de mantener tu contraseña en secreto y de la actividad de tu cuenta.</li>
          <li>Avísanos si sospechas de un acceso no autorizado.</li>
        </ul>
      )],
      ['Plan Pro y pagos', <p key="2b">Blyp tiene un plan gratuito y un plan Pro de pago mensual, con el precio que se indica en la web antes de pagar. El pago lo gestiona Stripe y la suscripción se renueva cada mes hasta que la canceles desde Cuenta. Al cancelar pierdes las funciones Pro, pero no tus datos.</p>],
      ['Derecho de desistimiento', <p key="2c">Como consumidor, tienes 14 días naturales desde que te suscribes para desistir sin dar explicaciones: escríbenos a <a href={`mailto:${CORREO}`}>{CORREO}</a>. Como Pro empieza a funcionar en cuanto pagas, si desistes te devolvemos lo pagado descontando solo la parte proporcional de los días que ya lo has tenido.</p>],
      ['Lectura de tickets', <p key="3">La lectura con IA puede equivocarse. Revisa los productos detectados antes de guardarlos. Cada casa puede leer un número limitado de tickets al mes y de dictados de la despensa al año; la propia aplicación te indica cuántos te quedan.</p>],
      ['Uso aceptable', <p key="4">No está permitido intentar acceder a datos de otros usuarios, saturar el servicio, automatizar peticiones de forma abusiva ni usar Blyp para fines ilícitos. Podemos suspender las cuentas que lo hagan.</p>],
      ['Tus datos', <p key="5">Lo que registras es tuyo. Solo lo tratamos para prestarte el servicio, como explica la <Link to="/privacidad">política de privacidad</Link>.</p>],
      ['Responsabilidad', <p key="6">Ofrecemos Blyp tal cual. Trabajamos para que funcione siempre, pero no podemos garantizar que no haya interrupciones o errores. Blyp es una ayuda para organizarte: comprueba siempre el estado y la caducidad de los alimentos.</p>],
      ['Cambios', <p key="7">Si cambiamos estos términos de forma relevante te avisaremos con al menos 15 días de antelación.</p>],
      ['Ley aplicable', <p key="8">Estos términos se rigen por la legislación española, sin perjuicio de los derechos que te reconozca la normativa de consumidores.</p>],
    ],
  },
  'aviso-legal': {
    titulo: 'Aviso legal',
    intro: 'Información sobre el titular de Blyp, conforme a la Ley 34/2002 de servicios de la sociedad de la información (LSSI-CE).',
    secciones: [
      ['Titular', (
        <ul key="1">
          <li><strong>Nombre:</strong> {TITULAR.nombre}</li>
          <li><strong>NIF:</strong> {TITULAR.nif}</li>
          <li><strong>Domicilio:</strong> {TITULAR.domicilio}</li>
          <li><strong>Correo:</strong> <a href={`mailto:${CORREO}`}>{CORREO}</a></li>
          <li><strong>Web:</strong> {TITULAR.web}</li>
        </ul>
      )],
      ['Condiciones', <p key="2">El uso de Blyp se rige por los <Link to="/terminos">términos de uso</Link>, la <Link to="/privacidad">política de privacidad</Link> y la <Link to="/cookies">política de cookies</Link>.</p>],
      ['Propiedad intelectual', <p key="3">El diseño, el código y la marca Blyp pertenecen a su titular. Los datos que registras son tuyos.</p>],
      ['Resolución de litigios', <p key="4">Si eres consumidor, puedes acudir también a la plataforma europea de resolución de litigios en línea: <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer">ec.europa.eu/consumers/odr</a>.</p>],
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
      ['Tipografía', <p key="3">La letra de la web se sirve desde nuestro propio servidor: no se carga nada de Google ni de otros terceros al visitarla.</p>],
      ['Pagos', <p key="3b">Si te suscribes a Pro, el pago se hace en la página de Stripe, que usa sus propias cookies para prevenir el fraude. Puedes consultarlas en su política de cookies.</p>],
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
          <Link to="/aviso-legal" aria-current={documento === 'aviso-legal' ? 'page' : undefined}>Aviso legal</Link>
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
