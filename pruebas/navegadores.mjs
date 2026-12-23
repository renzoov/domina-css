// Abre los tres motores de navegador. Cada archivo de pruebas usa el que le toca con NAVEGADOR=...
import { readFileSync } from 'node:fs';
import * as pw from 'playwright';

export const NAVEGADORES = process.env.NAVEGADOR ? [process.env.NAVEGADOR] : ['chromium', 'firefox', 'webkit'];
export const leer = (ruta) => readFileSync(new URL(`../src/motor/${ruta}`, import.meta.url), 'utf8');
export const abrir = (nombre) => pw[nombre].launch();

/** Reemplaza el texto de un editor. `fill` a veces escribe antes de que el editor se entere de la selección. */
export async function escribir(editor, texto) {
  for (let v = 0; v < 4; v++) {
    await editor.focus();
    await editor.press('ControlOrMeta+a');
    await editor.fill(texto);
    const queda = await editor.evaluate((e) => [...e.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'));
    // Si es largo, el editor solo dibuja lo que se ve, que es el final: ahí quedó el cursor
    if (texto.length > 1000 ? queda.endsWith(texto.slice(-60)) : queda === texto) return;
  }
  throw new Error('El editor no aceptó el texto');
}
