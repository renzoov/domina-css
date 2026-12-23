// Cuadro «¡A practicar!»: un ejercicio a la vez. Al acertar se abre el siguiente.
import { descartes } from '../motor/descartes';
import { igualar, type Diferencia } from '../motor/igualar';
import { Marco } from '../motor/marco';
import { escapar } from '../util/resaltar';
import { alAcercarse, pintarDescartes, todos, uno } from './comun';
import type { Editor } from './editor';
import { datos, marcarEjercicio, marcarLeida } from './progreso';

/** Lo que un tipo de ejercicio recibe para avisar de su resultado. */
interface Mesa { r: HTMLElement; d: any; bien(): void; mal(texto?: string): void; hecho(): boolean }
/** Cada tipo devuelve qué hacer al resolverse y al practicar otra vez. */
type Tipo = (m: Mesa) => { cierra(): void; reinicia(): void };

const NOMBRE_MEDIDA: Record<string, string> = { x: 'su posición horizontal', y: 'su posición vertical', ancho: 'su ancho', alto: 'su alto' };
const di = (f: Diferencia) => f.que === 'falta' ? `Falta <code>${escapar(f.elemento)}</code>.` : `<code>${escapar(f.elemento)}</code>: ${NOMBRE_MEDIDA[f.que] ?? `<code>${f.que}</code>`} es ${escapar(f.tuyo!)} y debería ser ${escapar(f.esperado!)}.`;

const opciones: Tipo = ({ r, d, bien, mal }) => {
  const ops = todos<HTMLButtonElement>('.pr-ops button', r), ok = ops.find((b) => +b.dataset.k! === d.correcta)!;
  ops.forEach((b) => { b.onclick = () => { if (b === ok) return bien(); b.classList.add('mal'); b.disabled = true; mal(); }; });
  return {
    cierra() { ops.forEach((b) => { b.disabled = true; }); ok.classList.add('si'); },
    reinicia() { ops.forEach((b) => { b.disabled = false; b.className = ''; }); },
  };
};

/** Se tocan de lo más antiguo a lo más nuevo. Cada acierto enseña su fecha. */
const ordenar: Tipo = ({ r, bien, mal }) => {
  const ops = todos<HTMLButtonElement>('.pr-ord button', r), nota = uno('.pr-n', r);
  let n = 0;
  const pon = (b: HTMLButtonElement) => { b.disabled = true; b.className = 'si'; };
  ops.forEach((b) => { b.onclick = () => {
    if (+b.dataset.k! !== n) { b.classList.add('mal'); return mal(); }
    ops.forEach((x) => x.classList.remove('mal'));
    pon(b);
    if (++n === ops.length) return bien();
    nota.className = 'pr-n';
    nota.innerHTML = `<b>Bien.</b> <span>Ahora, lo que vino después. Van ${n} de ${ops.length}.</span>`;
  }; });
  return {
    cierra() { n = ops.length; ops.forEach((b) => { pon(b); b.style.order = b.dataset.k!; }); },
    reinicia() { n = 0; ops.forEach((b) => { b.disabled = false; b.className = ''; b.style.order = ''; }); },
  };
};

const cascada: Tipo = ({ r, d, bien, mal }) => {
  const reglas = todos<HTMLButtonElement>('[data-regla]', r), razones = todos<HTMLButtonElement>('[data-razon]', r), ok = reglas[d.gana], okR = razones.find((b) => b.dataset.razon === d.porque)!;
  const acierta = () => { reglas.forEach((b) => { b.disabled = true; b.classList.remove('mal'); }); ok.classList.add('si'); };
  reglas.forEach((b) => { b.onclick = () => {
    if (b !== ok) { b.classList.add('mal'); b.disabled = true; return mal(); }
    acierta();
    razones.forEach((x) => { x.disabled = false; });
    uno('.pr-n', r).innerHTML = '<b>Esa es.</b> <span>Ahora di por qué gana.</span>';
    razones[0].focus();
  }; });
  razones.forEach((b) => { b.onclick = () => { if (b === okR) return bien(); b.classList.add('mal'); b.disabled = true; mal('La regla es esa, pero el motivo es otro. Mira qué se compara primero.'); }; });
  return {
    cierra() { acierta(); razones.forEach((b) => { b.disabled = true; b.classList.remove('mal'); }); okR.classList.add('si'); },
    reinicia() { reglas.forEach((b) => { b.disabled = false; b.className = ''; }); razones.forEach((b) => { b.disabled = true; b.className = ''; }); },
  };
};

const signos = (r: HTMLElement, mete: (s: string) => void) => todos('[data-signo]', r).forEach((b) => { b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => mete(b.dataset.signo!); });

const caza: Tipo = ({ r, d, bien, mal, hecho }) => {
  const m = new Marco(uno('[data-mio]', r), 'Página del ejercicio'), form = uno<HTMLFormElement>('form', r), campo = uno<HTMLInputElement>('input', r), boton = uno<HTMLButtonElement>('button', form);
  const pinta = async (s: string) => {
    const e = s.trim() ? await m.encender(s) : { caminos: [] as number[][] };
    await m.dibujar([{ modo: 'luz', que: e.caminos }, { modo: 'meta', que: [d.solucion] }]);
    return e;
  };
  void m.poner({ html: d.html, css: d.css }).then(() => pinta(hecho() ? d.solucion : ''));
  campo.oninput = () => void pinta(campo.value);
  signos(r, (s) => { campo.setRangeText(s, campo.selectionStart!, campo.selectionEnd!, 'end'); campo.focus(); void pinta(campo.value); });
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!campo.value.trim()) return campo.focus();
    const mio = await pinta(campo.value), suyo = await m.encender(d.solucion), clave = (c: number[][]) => c.map(String).sort().join('|');
    if ('error' in mio) return mal('Ese selector no es válido: el navegador ignoraría la regla entera.');
    if (clave(mio.caminos) === clave(suyo.caminos)) return bien();
    const pedidos = new Set(suyo.caminos.map(String)), dentro = mio.caminos.filter((c) => pedidos.has(String(c))).length, sobran = mio.caminos.length - dentro;
    mal(!mio.caminos.length ? 'Ese selector no enciende nada.' : sobran ? `Enciende ${sobran} que no ${sobran > 1 ? 'se piden' : 'se pide'}${dentro < pedidos.size ? ' y falta alguno' : ''}.` : `Vas bien: faltan ${pedidos.size - dentro}.`);
  };
  return {
    cierra() { campo.disabled = boton.disabled = true; if (!campo.value) campo.value = d.solucion; },
    reinicia() { campo.disabled = boton.disabled = false; campo.value = ''; void pinta(''); },
  };
};

const taller: Tipo = ({ r, d, bien, mal, hecho }) => {
  const modelo = new Marco(uno('[data-modelo]', r), 'Cómo debe verse'), mio = new Marco(uno('[data-mio]', r), 'Tu versión'), boton = uno<HTMLButtonElement>('[data-comprobar]', r), ver = uno('[data-solucion]', r);
  let ed: Editor | undefined, fallos = 0;
  const inicial = hecho() ? d.solucion : d.inicio;
  const texto = () => ed?.texto() ?? inicial;
  const alDia = () => { void mio.poner({ css: `${d.base}\n${texto()}` }); pintarDescartes(uno('[data-descartes]', r), descartes(texto())); };
  void modelo.poner({ html: d.html, css: `${d.base}\n${d.solucion}` });
  void mio.poner({ html: d.html });
  alDia();
  import('./editor').then(({ crearEditor }) => { ed = crearEditor(uno('[data-editor]', r), inicial, 'css', 'Tu CSS', alDia); r.dataset.listo = '1'; }, () => mal('No se pudo abrir el editor. Revisa tu conexión y recarga la página.'));
  signos(r, (s) => ed?.mete(s));
  boton.onclick = async () => {
    try {
      const [a, b] = await Promise.all([modelo.medir(d.elementos, d.propiedades), mio.medir(d.elementos, d.propiedades)]);
      const difs = igualar(a, b, d.elementos, d.propiedades);
      if (!difs.length && d.prohibe && new RegExp(d.prohibe.patron, 'i').test(texto().replace(/\/\*[\s\S]*?\*\//g, ''))) return mal(d.prohibe.mensaje);
      if (!difs.length) return bien();
      if (++fallos >= 2) ver.hidden = false;
      mal(`${fallos > 1 ? r.dataset.mal + ' ' : ''}${difs.slice(0, 2).map(di).join(' ')}${difs.length > 2 ? ` Y ${difs.length - 2} diferencias más.` : ''}`);
    } catch { mal('El ejemplo no respondió. Prueba otra vez.'); }
  };
  ver.onclick = () => ed?.poner(d.solucion);
  return {
    cierra() { boton.disabled = true; ver.hidden = true; },
    reinicia() { boton.disabled = false; fallos = 0; ed?.poner(d.inicio); },
  };
};
const TIPOS: Record<string, Tipo> = { opciones, ordenar, cascada, caza, iguala: taller, detective: taller };

function practica(caja: HTMLElement) {
  const leccion = caja.dataset.practica!, retos = todos('[data-ej]', caja), pasos = todos<HTMLButtonElement>('.pr-pasos button', caja), cuenta = uno('[data-cuenta]', caja);
  const idDe = (i: number) => `${leccion}#${retos[i].dataset.ej}`, hecho = retos.map((_, i) => !!datos().ej[idDe(i)]), abiertos = new Set<number>();
  let n = 0;
  const tope = () => { const k = hecho.indexOf(false); return k < 0 ? retos.length - 1 : k; };
  const barra = () => {
    pasos.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; b.classList.toggle('ok', hecho[i]); b.textContent = hecho[i] ? '✓' : String(i + 1); b.disabled = i > tope(); });
    cuenta.textContent = `${hecho.filter(Boolean).length} de ${retos.length}`;
  };
  // Un ejercicio se prepara al abrirse por primera vez: sus marcos necesitan estar a la vista para medir
  const prepara = (i: number) => {
    if (abiertos.has(i)) return;
    abiertos.add(i);
    const r = retos[i], nota = uno('.pr-n', r), sig = uno<HTMLButtonElement>('.pr-sig', r), ultimo = i === retos.length - 1;
    const boton = () => { sig.disabled = !hecho[i]; sig.textContent = !hecho[i] ? 'Acierta para continuar' : ultimo ? 'Practicar otra vez' : 'Siguiente ejercicio'; };
    const dice = (si: boolean, t: string) => { nota.className = si ? 'pr-n' : 'pr-n no'; nota.innerHTML = `<b>${si ? 'Correcto.' : 'Todavía no.'}</b> <span>${t}</span>`; };
    const tipo = TIPOS[r.dataset.tipo!]({
      r, d: JSON.parse(r.dataset.datos!), hecho: () => hecho[i],
      bien() { hecho[i] = true; dice(true, r.dataset.bien!); tipo.cierra(); marcarEjercicio(idDe(i)); if (hecho.every(Boolean)) marcarLeida(leccion, true); barra(); boton(); },
      mal: (t = r.dataset.mal!) => dice(false, t),
    });
    sig.onclick = () => {
      if (!ultimo) { ver(i + 1); pasos[i + 1].focus({ preventScroll: true }); return; }
      retos.forEach((_, k) => { hecho[k] = false; });
      reinicios.forEach((f) => f());
      ver(0);
    };
    reinicios.push(() => { nota.replaceChildren(); tipo.reinicia(); boton(); });
    if (hecho[i]) { dice(true, r.dataset.bien!); tipo.cierra(); }
    boton();
  };
  const reinicios: (() => void)[] = [];
  const ver = (i: number) => { n = i; retos.forEach((r, k) => { r.hidden = k !== i; }); prepara(i); barra(); };
  pasos.forEach((b, i) => { b.onclick = () => ver(i); b.onkeydown = (e) => { const k = i + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0); if (k !== i && pasos[k] && !pasos[k].disabled) { ver(k); pasos[k].focus(); } }; });
  ver(tope());
}
todos('[data-practica]').forEach((c) => alAcercarse(c, () => practica(c)));
