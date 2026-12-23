// Direcciones del sitio y del repositorio, en un solo lugar.
export const SITIO = 'https://domina-css.pages.dev';
export const REPO = 'https://github.com/renzoov/domina-css';

/** Abre el formulario «Error en una lección» con la página y el título ya puestos («pagina» es el id del campo). */
export function reportarLeccion(ruta: string, titulo: string): string {
  const q = new URLSearchParams({ template: '1-error-leccion.yml', title: `[Lección] ${titulo}: `, pagina: `${SITIO}${ruta}` });
  return `${REPO}/issues/new?${q}`;
}
