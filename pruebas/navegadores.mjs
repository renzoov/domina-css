// Abre los tres motores de navegador. Cada archivo de pruebas usa el que le toca con NAVEGADOR=...
import { readFileSync } from 'node:fs';
import * as pw from 'playwright';

export const NAVEGADORES = process.env.NAVEGADOR ? [process.env.NAVEGADOR] : ['chromium', 'firefox', 'webkit'];
export const leer = (ruta) => readFileSync(new URL(`../src/motor/${ruta}`, import.meta.url), 'utf8');
export const abrir = (nombre) => pw[nombre].launch();
