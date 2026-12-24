import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const comun = { id: z.string(), titulo: z.string().optional(), enunciado: z.string(), bien: z.string(), mal: z.string() };
export const RAZONES = { importancia: 'Lleva `!important`', 'en-linea': 'Está en el atributo `style`', capa: 'Su capa manda más', especificidad: 'Su selector es más específico', orden: 'Empatan, y está escrita después' };
/** «Iguala el diseño» y «Detective» se corrigen por lo que se ve: medidas y estilos calculados. */
const taller = { ...comun, html: z.string(), /** CSS que ya está puesto y no se edita */ base: z.string(), inicio: z.string(), solucion: z.string(), elementos: z.array(z.string()).min(1), propiedades: z.array(z.string()).default([]), /** Algo que el enunciado pide no usar: expresión regular y aviso */ prohibe: z.object({ patron: z.string(), mensaje: z.string(), /** CSS que se ve bien pero usa lo prohibido: lo prueba pruebas/lecciones.test.mjs */ trampa: z.string() }).optional(), alto: z.number().default(170) };
export const ejercicio = z.discriminatedUnion('tipo', [
  /** Con «imagenes», cada opción es un dibujo: su CSS va en «css». */
  z.object({ tipo: z.literal('opciones'), ...comun, codigo: z.string().optional(), html: z.string().optional(), base: z.string().optional(), opciones: z.array(z.union([z.string(), z.object({ css: z.string(), describe: z.string() })])).min(3), correcta: z.number() }),
  /** La regla que gana se comprueba con el motor en pruebas/lecciones.test.mjs. */
  z.object({ tipo: z.literal('cascada'), ...comun, html: z.string(), css: z.string(), elemento: z.string(), propiedad: z.string(), reglas: z.array(z.string()).min(2), gana: z.number(), porque: z.enum(Object.keys(RAZONES) as [keyof typeof RAZONES]) }),
  z.object({ tipo: z.literal('caza'), ...comun, html: z.string(), css: z.string(), solucion: z.string(), alto: z.number().default(150) }),
  /** «hechos» va en el orden correcto; en pantalla salen mezclados. */
  z.object({ tipo: z.literal('ordenar'), ...comun, hechos: z.array(z.object({ t: z.string(), cuando: z.string() })).min(3) }),
  z.object({ tipo: z.literal('iguala'), ...taller }),
  z.object({ tipo: z.literal('detective'), ...taller }),
]);
export type Ejercicio = z.infer<typeof ejercicio>;

const lecciones = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lecciones' }),
  schema: z.object({
    minutos: z.number(),
    /** La pregunta que abre la lección */
    pregunta: z.string(),
    resumen: z.string(),
    /** Clave de web-features para la insignia Baseline */
    baseline: z.string().optional(),
    ejercicios: z.array(ejercicio).min(3).max(6).refine((e) => new Set(e.map((x) => x.id)).size === e.length, 'Dos ejercicios con el mismo id'),
  }),
});
export const collections = { lecciones };
