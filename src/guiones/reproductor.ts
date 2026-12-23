// El único reproductor de la web: reproducir, pausar, avanzar por pasos y cambiar la velocidad.
// GSAP se descarga al llegar a la animación. Nada arranca solo.
import { alAcercarse, todos, uno } from './comun';
import { quieto } from './lienzo';

export interface Movimiento { /** Lleva un elemento a su nuevo estado; sin movimiento, de golpe. */ (el: Element | Element[], a: gsap.TweenVars): void }
export interface Escena { pasos: number; /** Texto del paso, en HTML */ texto(i: number): string; pinta(i: number, mueve: Movimiento): void }

export function reproductor(caja: HTMLElement, escena: Escena) {
  const [antes, juega, sigue] = todos<HTMLButtonElement>('[data-m]', caja), velocidad = uno<HTMLSelectElement>('[data-velocidad]', caja), texto = uno('[data-texto]', caja), cuenta = uno('[data-paso]', caja);
  let paso = 0, reloj = 0, motor: typeof import('gsap').gsap | undefined;
  const ir = (i: number, conMovimiento = true) => {
    paso = i;
    const dur = quieto || !conMovimiento ? 0 : 0.8 / +velocidad.value;
    escena.pinta(i, (el, a) => {
      if (!motor) return;
      motor.killTweensOf(el);
      if (dur) motor.to(el, { ease: 'power2.inOut', ...a, duration: dur }); else motor.set(el, a);
    });
    texto.innerHTML = escena.texto(i);
    cuenta.textContent = `Paso ${i + 1} de ${escena.pasos}`;
    antes.disabled = !i;
    sigue.disabled = i === escena.pasos - 1;
  };
  const para = () => { clearTimeout(reloj); reloj = 0; juega.textContent = 'Reproducir'; };
  const espera = () => { reloj = window.setTimeout(() => { if (paso === escena.pasos - 1) return para(); ir(paso + 1); if (paso === escena.pasos - 1) para(); else espera(); }, 2600 / +velocidad.value); };
  juega.onclick = () => {
    if (reloj) return para();
    juega.textContent = 'Pausar';
    if (paso === escena.pasos - 1) ir(0); else ir(paso + 1);
    if (paso === escena.pasos - 1) para(); else espera();
  };
  antes.onclick = () => { para(); ir(Math.max(0, paso - 1)); };
  sigue.onclick = () => { para(); ir(Math.min(escena.pasos - 1, paso + 1)); };
  const listo = new Promise<void>((bien) => alAcercarse(caja, async () => {
    try { motor = (await import('gsap')).gsap; } catch { sigue.disabled = true; texto.textContent = 'No se pudo cargar la animación. Revisa tu conexión y recarga la página.'; return; }
    ir(paso, false); todos<HTMLButtonElement>('[data-m]', caja)[1].disabled = false; bien(); }));
  /** Vuelve a dibujar el paso actual con datos nuevos, o empieza de cero. */
  return { listo, repinta: (desdeCero = false) => { if (desdeCero) para(); if (motor) ir(desdeCero ? 0 : Math.min(paso, escena.pasos - 1)); } };
}
