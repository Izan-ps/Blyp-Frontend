import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { CabeceraPublica, PiePublico } from '../components/Publica';

const LISTA = [
  { nombre: 'Leche', meta: 'Quedan 2 l · mínimo 2', cant: '4 l', hecho: true },
  { nombre: 'Huevos', meta: 'Quedan 4 · mínimo 6', cant: '8', hecho: true },
  { nombre: 'Plátano', meta: 'Quedan 0', cant: '6', hecho: false },
  { nombre: 'Pechuga de pollo', meta: 'Quedan 0', cant: '2 bandejas', hecho: false },
  { nombre: 'Papel de horno', meta: 'Añadido por ti', cant: '1', hecho: false },
];

const DESPENSA = [
  { nombre: 'Yogur natural', cant: '3', pct: 38, bajo: false },
  { nombre: 'Tomate', cant: '5', pct: 62, bajo: false },
  { nombre: 'Pan de molde', cant: '1 paquete', pct: 30, bajo: true },
];

const PREGUNTAS = [
  ['¿Tengo que apuntar todo lo que como?', 'No. Apunta solo lo que quieras controlar. Mucha gente empieza con lo básico (leche, huevos, café, pan) y va añadiendo. Sacar algo es un toque en el botón −.'],
  ['¿Cómo sabe Blyp qué tengo que comprar?', 'Cada producto tiene un mínimo. Cuando la cantidad baja hasta ahí, entra solo en la lista con lo que falta para volver a tener suficiente. Si no fijas nada, entra cuando se acaba.'],
  ['¿Y lo que no compro siempre?', 'Lo añades a mano en la lista de la compra. Al terminar la compra entra en la despensa como lo demás.'],
  ['¿Tengo que apuntar todo lo que ya tengo en casa?', 'No hace falta ir uno por uno: haz una foto a la nevera o a un armario y la IA apunta lo que ve. Tú lo revisas antes de guardarlo. Con el plan gratis tienes 2 fotos al año.'],
  ['¿Y si compro marcas distintas de lo mismo?', 'Cuentan como lo mismo. Si tienes 3 bricks de leche de una marca y 2 de otra, en tu despensa hay 5 de leche, no dos productos.'],
  ['¿Qué pasa con las fotos que hago?', 'Del ticket leemos los alimentos, las cantidades y los precios; de la nevera, lo que se ve. Tú lo revisas y lo guardas. La imagen no se almacena.'],
  ['¿Funciona en el móvil?', 'Sí. Se usa desde el navegador del móvil, la tablet o el ordenador, con la misma cuenta. El escáner usa la cámara del móvil.'],
  ['¿Cuánto cuesta?', 'La despensa, la lista de la compra y el escáner son gratis. Blyp Pro cuesta 2,99 € al mes, se paga con Stripe y se cancela desde la cuenta cuando quieras.'],
];

export default function Inicio() {
  useEffect(() => { document.title = 'Blyp · La despensa que lleva la cuenta por ti'; }, []);

  return (
    <div className="pub">
      <CabeceraPublica />

      <main>
        <section className="pub-ancho portada">
          <div className="portada__texto">
            <h1>Sabes lo que hay en casa. Y lo que falta, también.</h1>
            <p className="portada__entradilla">
              Una lista te dice lo que apuntaste. Blyp sabe lo que te falta: apunta lo que entra en tu despensa
              (con una foto al ticket) y lo que sale, y con eso te prepara la lista de la compra. Y la compartes con tu casa.
            </p>
            <div className="portada__acciones">
              <Link to="/registro" className="btn btn--primary btn--lg">Crear cuenta gratis</Link>
              <Link to="/entrar" className="btn btn--secondary btn--lg">Ya tengo cuenta</Link>
            </div>
            <p className="portada__nota">Gratis y sin tarjeta. Funciona en el móvil, la tablet y el ordenador.</p>
          </div>

          <div className="portada__vista" aria-hidden="true">
            <div className="ventana">
              <div className="ventana__barra">
                <span>Lista de la compra</span>
                <span className="ventana__dato">5 cosas · 2 en el carro</span>
              </div>
              {LISTA.map((i, n) => (
                <div key={i.nombre}>
                  {n === 0 && <div className="ventana__grupo">Se está acabando</div>}
                  {i.meta === 'Añadido por ti' && <div className="ventana__grupo">Añadido a mano</div>}
                <div className={`ventana__item${i.hecho ? ' is-hecho' : ''}`}>
                  <span className={`ventana__check${i.hecho ? ' is-on' : ''}`} />
                  <span className="ventana__nombre">
                    <strong>{i.nombre}</strong>
                    <small>{i.meta}</small>
                  </span>
                  <span className="ventana__cant num">{i.cant}</span>
                </div>
                </div>
              ))}
              <div className="ventana__carro">
                <span><strong>2</strong> de 5 en el carro</span>
                <span className="ventana__boton">Terminar compra</span>
              </div>
            </div>

            <div className="ventana ventana--mini">
              <div className="ventana__barra"><span>Despensa</span></div>
              {DESPENSA.map((p) => (
                <div key={p.nombre} className="ventana__fila">
                  <strong>{p.nombre}</strong>
                  <span className={`ventana__nivel${p.bajo ? ' is-bajo' : ''}`}><span style={{ width: `${p.pct}%` }} /></span>
                  <span className="num">{p.cant}</span>
                  <span className="ventana__botones"><Minus /><Plus /></span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pub-ancho pasos" aria-labelledby="como">
          <h2 id="como" className="pub-titulo">Cómo funciona</h2>
          <ol className="pasos__lista">
            <li>
              <span className="pasos__num num">01</span>
              <h3>Entra comida</h3>
              <p>Empieza con una foto a la nevera. Luego escanea el código al vaciar las bolsas o haz una foto al ticket. Da igual la marca: si ya lo tenías, se suma.</p>
            </li>
            <li>
              <span className="pasos__num num">02</span>
              <h3>Sale comida</h3>
              <p>Cuando gastas algo, un toque en el botón −. También puedes escanear el envase vacío antes de tirarlo.</p>
            </li>
            <li>
              <span className="pasos__num num">03</span>
              <h3>La lista se hace sola</h3>
              <p>Lo que baja de su mínimo pasa a la lista. En el súper marcas lo que coges y, al terminar, todo entra en la despensa.</p>
            </li>
          </ol>
        </section>

        <section className="pub-ancho detalle-minimo">
          <div className="detalle-minimo__texto">
            <h2 className="pub-titulo">Cada producto, con su mínimo</h2>
            <p>
              No compras la leche igual que el aceite. Por eso cada producto tiene dos números: cuándo avisarte y hasta cuánto
              comprar. Si un día no te apetece que algo salga en la lista, lo desactivas y listo.
            </p>
            <p>
              Y si la cuenta no cuadra con lo que ves en el armario, la corriges en un momento. Queda apuntado como corrección,
              para que el historial siga teniendo sentido.
            </p>
          </div>
          <figure className="ejemplo" aria-label="Ejemplo con la leche">
            <div className="ejemplo__cabecera">
              <strong>Leche</strong>
              <span className="tag tag--low">Se acaba</span>
            </div>
            <div className="ejemplo__escala" aria-hidden="true">
              <div className="ejemplo__barra"><span style={{ width: '33%' }} /></div>
              <div className="ejemplo__marcas">
                <span style={{ left: '33.3%' }}>mín. 2</span>
                <span style={{ left: '100%' }}>ideal 6</span>
              </div>
            </div>
            <div className="ejemplo__datos">
              <div><span>En casa</span><strong className="num">2 l</strong></div>
              <div><span>Avisar cuando queden</span><strong className="num">2 l</strong></div>
              <div><span>Comprar hasta tener</span><strong className="num">6 l</strong></div>
            </div>
            <figcaption>Resultado: <strong>4 l de leche</strong> en tu lista de la compra.</figcaption>
          </figure>
        </section>

        <section className="pub-ancho precios" aria-labelledby="precios">
          <h2 id="precios" className="pub-titulo">Precio</h2>
          <div className="precios__rejilla">
            <div className="precio">
              <h3>Gratis</h3>
              <p className="precio__cifra"><strong>0 €</strong></p>
              <ul>
                <li>Despensa con entradas y salidas</li>
                <li>Lista de la compra automática y manual</li>
                <li>Escáner de códigos de barras</li>
                <li>4 tickets leídos con IA al mes</li>
                <li>2 fotos de la despensa al año</li>
              </ul>
              <Link to="/registro" className="btn btn--secondary btn--block">Crear cuenta</Link>
            </div>
            <div className="precio precio--pro">
              <h3>Pro</h3>
              <p className="precio__cifra"><strong>2,99 €</strong><span>/mes</span></p>
              <ul>
                <li>Todo lo del plan gratis</li>
                <li>Gastos por mes, tienda y categoría</li>
                <li>Recetas con lo que tienes en casa</li>
                <li>20 tickets leídos con IA al mes</li>
                <li>12 fotos de la despensa al año</li>
              </ul>
              <Link to="/registro" className="btn btn--primary btn--block">Empezar y pasar a Pro</Link>
            </div>
          </div>
        </section>

        <section className="pub-ancho preguntas" aria-labelledby="faq">
          <h2 id="faq" className="pub-titulo">Preguntas frecuentes</h2>
          <div className="preguntas__lista">
            {PREGUNTAS.map(([p, r]) => (
              <details key={p}>
                <summary>{p}</summary>
                <p>{r}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="pub-ancho cierre">
          <h2>Empieza por la nevera.</h2>
          <p>En cinco minutos tienes lo básico apuntado.</p>
          <Link to="/registro" className="btn btn--primary btn--lg">Crear cuenta gratis</Link>
        </section>
      </main>

      <PiePublico />
    </div>
  );
}
