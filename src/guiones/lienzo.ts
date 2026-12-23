// Dibujos en canvas de la web: el 1994 lleno de agua, la franja del barquito y la firma.
export type Pincel = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FUENTE = '"Fredoka Variable", sans-serif';
const TINTA = '#04213f';
const azar = (hasta = 1, desde = 0) => desde + Math.random() * (hasta - desde);

/** Dibuja solo mientras el canvas se ve. Con «reducir movimiento», un cuadro fijo. */
export function lienzo(c: HTMLCanvasElement, dibuja: (x: Pincel, w: number, h: number, t: number) => void, maxDpr = 1.5) {
  const x = c.getContext('2d')!;
  let w = 0, h = 0, id = 0, visible = false;
  const cuadro = (t: number) => {
    x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, w, h);
    dibuja(x, w, h, t);
  };
  const bucle = (t: number) => {
    if (!visible || quieto) return;
    id = requestAnimationFrame(bucle);
    if (w) cuadro(t / 1000);
  };
  new ResizeObserver(() => {
    w = c.clientWidth;
    h = c.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio, maxDpr);
    c.width = w * d;
    c.height = h * d;
    cuadro(3);
  }).observe(c);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(id);
    if (visible) id = requestAnimationFrame(bucle);
  }).observe(c);
  // Las letras se dibujan con la fuente de la web: se repite al llegar
  document.fonts.load(`700 40px ${FUENTE}`).then(() => w && cuadro(3), () => {});
}

/** Pez que mira a la derecha si `d` es 1; `s` es la mitad de su largo. */
function pez(x: Pincel, X: number, Y: number, s: number, d: number, cuerpo: string, cola: string, t: number) {
  const k = 1.55 + 0.22 * Math.sin(t * 9);
  x.save();
  x.translate(X, Y);
  x.scale(d * s, s);
  x.fillStyle = cola;
  x.beginPath(); x.moveTo(-0.7, 0); x.lineTo(-k, -0.55); x.quadraticCurveTo(-1.2, 0, -k, 0.55); x.fill();
  x.fillStyle = cuerpo;
  x.beginPath(); x.moveTo(-0.95, 0); x.quadraticCurveTo(0, -1.05, 1, 0); x.quadraticCurveTo(0, 1.05, -0.95, 0); x.fill();
  x.fillStyle = TINTA;
  x.beginPath(); x.arc(0.52, -0.1, 0.1, 0, TAU); x.fill();
  x.restore();
}
function onda(x: Pincel, w: number, h: number, base: number, alto: number, largo: number, fase: number, color: string) {
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(0, h);
  for (let i = 0; i <= w + 12; i += 12) x.lineTo(i, base + Math.sin(i / largo + fase) * alto);
  x.lineTo(w + 12, h);
  x.fill();
}
const forma = (x: Pincel, color: string, puntos: number[]) => {
  x.fillStyle = color;
  x.beginPath();
  for (let i = 0; i < puntos.length; i += 2) x.lineTo(puntos[i], puntos[i + 1]);
  x.fill();
};

/** Escribe lo más grande que quepa, para rellenarlo después con «source-atop». */
function molde(x: Pincel, texto: string, w: number, h: number, color: string) {
  x.font = `700 100px ${FUENTE}`;
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  const m = x.measureText(texto), alto = m.actualBoundingBoxAscent;
  const s = Math.min((w * 0.84) / m.width, (h * 0.76) / alto);
  x.font = `700 ${100 * s}px ${FUENTE}`;
  x.fillStyle = color;
  x.fillText(texto, w / 2, h / 2 + (alto * s) / 2);
}

const SIGNOS = ['{', '}', ':', ';', '#', '.', '&', '>', '*', '@', '%', '( )', '~', '+'];
export function anio(c: HTMLCanvasElement) {
  // Burbujas con los signos de CSS, repartidas a lo ancho para que no se amontonen
  const signos = SIGNOS.map((s, i) => ({ s, x: ((i * 5) % SIGNOS.length + azar(0.8, 0.2)) / SIGNOS.length, y: azar(), v: azar(0.11, 0.06), r: azar(1.25, 0.9) }));
  const burbujas = Array.from({ length: 48 }, () => [azar(), azar(), azar(0.3, 0.1), azar(9, 2)]);
  const peces = Array.from({ length: 13 }, (_, i) => ({ x: azar(), y: azar(0.85, 0.3), v: azar(0.09, 0.04), s: azar(26, 14), c: ['#ff9a80', '#ffdc5a', '#ffffff', '#8fb8ff'][i % 4] }));
  lienzo(c, (x, w, h, t) => {
    molde(x, '1994', w, h, '#d5f7ff');
    x.globalCompositeOperation = 'source-atop';
    ['#6fd6f5', '#1f8fd0', '#0f6cab'].forEach((color, k) => onda(x, w, h, h * (0.3 + k * 0.15 + 0.07 * Math.sin(t * 0.6)), h * 0.035, 59, t * (1.5 - k * 0.5) + k * 2, color));
    for (const p of peces) pez(x, ((p.x + t * p.v) % 1.1) * w - 20, p.y * h + Math.sin(t * 2 + p.x * 9) * 5, p.s, 1, p.c, '#ff7f66', t + p.x * 5);
    x.globalCompositeOperation = 'source-over';
    x.strokeStyle = '#d5f7ff';
    x.lineWidth = 1.6;
    x.globalAlpha = 0.7;
    for (const [a, b, v, r] of burbujas) { x.beginPath(); x.arc(a * w + Math.sin(t * 2 + b * 20) * 6, h - ((b + t * v) % 1) * h, r, 0, TAU); x.stroke(); }
    x.globalAlpha = 1;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    // En pantallas pequeñas, la mitad: el año tiene que leerse
    for (const b of w < 600 ? signos.slice(0, 7) : signos) {
      const sube = (b.y + t * b.v) % 1, r = b.r * Math.min(14.5, Math.max(11, w / 70)), X = r + 8 + b.x * (w - 2 * r - 16) + Math.sin(t * 1.4 + b.y * 20) * 6, Y = h - r - 2 - sube * (h - 2 * r - 4);
      // Aparece abajo y se deshace arriba, sin cortarse en el borde
      x.globalAlpha = Math.min(1, sube * 9, (1 - sube) * 9);
      x.fillStyle = '#052c52c9';
      x.strokeStyle = '#8fdcff';
      x.lineWidth = 1.8;
      x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = '#ffffffc0';
      x.beginPath(); x.arc(X, Y, r * 0.74, Math.PI * 1.08, Math.PI * 1.4); x.stroke();
      x.fillStyle = '#ffdc5a';
      x.font = `700 ${r * (b.s.length > 1 ? 0.8 : 1.15)}px "Red Hat Mono Variable", monospace`;
      x.fillText(b.s, X, Y + r * 0.06);
    }
  });
}

/** Capas de agua, como la cascada, y un barco de papel. */
export function franja(c: HTMLCanvasElement) {
  lienzo(c, (x, w, h, t) => {
    const fase = t * 0.9, X = ((t * 22 + 60) % (w + 120)) - 60;
    onda(x, w, h, h * 0.4, 9, 95, t * 0.6 + 2, '#d5f7ff');
    x.save();
    x.translate(X, h * 0.5 + Math.sin(X / 80 + fase) * 9 + 3);
    x.rotate(Math.cos(X / 80 + fase) * 0.11);
    forma(x, '#ffdc5a', [0, -44, 21, -12, -21, -12]);
    forma(x, '#e0a92c', [0, -44, 21, -12, 0, -12]);
    forma(x, '#ff7f66', [-42, -20, -19, -10, 19, -10, 42, -20, 25, 10, -25, 10]);
    x.restore();
    onda(x, w, h, h * 0.5, 9, 80, fase, '#6fd6f5');
    onda(x, w, h, h * 0.64, 8, 105, -t * 0.7, '#1f8fd0');
    onda(x, w, h, h * 0.8, 7, 130, t * 0.5, '#0f6cab');
    pez(x, w - ((t * 34) % (w + 80)) + 20, h * 0.76, 13, -1, '#ff9a80', '#ffdc5a', t);
    pez(x, ((t * 27 + w * 0.4) % (w + 80)) - 40, h * 0.9, 10, 1, '#ffdc5a', '#ff7f66', t);
  });
}

/** El agua sube por las letras de la firma y pasan peces, como en el 1994. */
export function firma(c: HTMLCanvasElement, nombre: string) {
  lienzo(c, (x, w, h, t) => {
    x.font = `700 100px ${FUENTE}`;
    const s = Math.min(h * 0.72, ((w - 12) / x.measureText(nombre).width) * 100);
    x.font = `700 ${s}px ${FUENTE}`;
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#d5f7ff';
    x.fillText(nombre, 6, h / 2 + s * 0.28);
    x.globalCompositeOperation = 'source-atop';
    // Olas y peces, a la medida de la letra
    const k = h / 84;
    onda(x, w, h, h * 0.42, 4 * k, 30 * k, t * 1.6, '#6fd6f5');
    onda(x, w, h, h * 0.6, 4 * k, 38 * k, -t * 1.2, '#2a9be0');
    ['#ff7f66', '#ffdc5a', '#c94f6d'].forEach((color, i) => pez(x, ((t * (24 + i * 7) * k + i * 110 * k) % (w + 40 * k)) - 20 * k, h * (0.42 + i * 0.13), 9 * k, 1, color, '#fff', t));
  }, 2);
}
