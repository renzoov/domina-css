// Marco de un ejemplo: un iframe aislado con el HTML y el CSS del alumno.
//
// - `sandbox="allow-scripts"` sin `allow-same-origin`: no comparte origen con la web, así que no
//   puede leer el progreso guardado ni tocar la página.
// - La política de contenido solo deja correr nuestro script (con un número de un solo uso) y no
//   permite descargar nada de fuera, salvo imágenes y fuentes incrustadas o de esta web.
import cascada from './cascada.js?raw';
import agente from './agente.js?raw';
import type { Medida } from './igualar';

const ESPERA_MAX_MS = 4000;

export interface Candidata {
  propiedad: string;
  selector: string;
  valor: string;
  importante: boolean;
  enLinea: boolean;
  capa: string | null;
  especificidad: [number, number, number];
  gana: boolean;
  pierdePor: 'importancia' | 'en-linea' | 'capa' | 'especificidad' | 'cercania' | 'orden' | 'revert-layer' | null;
}

export interface Explicacion {
  propiedad: string;
  valorFinal: string;
  origen: 'autor' | 'navegador' | 'heredado' | 'inicial';
  palabra: string | null;
  heredadoDe: { camino: number[]; etiqueta: string; origen: string; ganadora: Candidata | null } | null;
  capasDescartadas: number;
  candidatas: Candidata[];
  avisos: string[];
}

/** Un selector o el camino de un elemento desde `<body>`. */
export type Que = string | number[];

export interface Dibujo { modo: 'cajas' | 'ejes' | 'luz' | 'meta'; que: Que[] }

const documento = (numero: string) => `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${numero}'; style-src 'unsafe-inline'; img-src data: ${location.origin}; font-src data: ${location.origin}">
<meta name="viewport" content="width=device-width"><style id="css-del-alumno"></style></head>
<body></body><script nonce="${numero}">${cascada}\n${agente}</script></html>`;

export class Marco {
  readonly iframe = document.createElement('iframe');
  #listo: Promise<void>;
  #id = 0;
  #esperas = new Map<number, { bien: (v: any) => void; mal: (e: Error) => void }>();

  constructor(contenedor: Element, titulo: string) {
    this.iframe.setAttribute('sandbox', 'allow-scripts');
    this.iframe.title = titulo;
    this.#listo = new Promise((bien) => {
      addEventListener('message', (e) => {
        if (e.source !== this.iframe.contentWindow) return;
        if (e.data?.listo) return bien();
        const espera = this.#esperas.get(e.data?.id);
        if (!espera) return;
        this.#esperas.delete(e.data.id);
        if (e.data.error) espera.mal(new Error(e.data.error));
        else espera.bien(e.data.valor);
      });
    });
    // getRandomValues funciona también sin https, por ejemplo al abrir la web desde un teléfono de la misma red
    this.iframe.srcdoc = documento([...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''));
    contenedor.append(this.iframe);
  }

  async #pedir<T>(orden: string, datos: object): Promise<T> {
    await this.#listo;
    const id = ++this.#id;
    return new Promise<T>((bien, mal) => {
      const reloj = setTimeout(() => {
        this.#esperas.delete(id);
        mal(new Error('El ejemplo tardó demasiado en responder.'));
      }, ESPERA_MAX_MS);
      const fin = <A>(f: (a: A) => void) => (a: A) => (clearTimeout(reloj), f(a));
      this.#esperas.set(id, { bien: fin(bien), mal: fin(mal) });
      this.iframe.contentWindow!.postMessage({ id, orden, datos }, '*');
    });
  }

  poner = (que: { html?: string; css?: string }) => this.#pedir<null>('poner', que);
  explicar = (que: Que, propiedad: string) => this.#pedir<Explicacion | null>('explicar', { que, propiedad });
  encender = (selector: string) => this.#pedir<{ error?: true; caminos: number[][] }>('encender', { selector });
  dibujar = (capas: Dibujo[] | null) => this.#pedir<null>('dibujar', { capas });
  /** Con `tamano`, espera a que el marco mida eso antes de medir. */
  medir = (elementos: Que[], propiedades: string[], tamano?: { ancho: number; alto: number }) => this.#pedir<(Medida | null)[]>('medir', { elementos, propiedades, ...tamano });
}
