/**
 * Colecciones de contenido: Astro comprueba al compilar que cada archivo tenga
 * todos los campos obligatorios (si falta alguno, te avisa en lugar de publicar).
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const level = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const faqItem = z.object({ q: z.string(), a: z.string() });

/** Temas de gramática: src/content/grammar/*.mdx */
const grammar = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/grammar' }),
  schema: z.object({
    /** Título para Google (pestaña del navegador). */
    title: z.string(),
    /** Título visible en la página (h1). */
    heading: z.string(),
    description: z.string().min(70).max(160),
    /** Resumen de una frase para el índice de gramática. */
    summary: z.string(),
    levels: z.array(level).min(1),
    group: z.enum(['Tiempos verbales', 'Estructuras', 'Verbos modales']),
    /** Orden dentro del índice (menor = antes). */
    order: z.number(),
    faq: z.array(faqItem).default([]),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const gapItem = z.object({
  type: z.literal('gap'),
  /** Frase con «___» en el lugar del hueco. */
  prompt: z.string().includes('___'),
  answers: z.array(z.string()).min(1),
  explanation: z.string(),
});
const choiceItem = z.object({
  type: z.literal('choice'),
  prompt: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.string(),
  explanation: z.string(),
});

/** Ejercicios de gramática: src/data/grammar-exercises/<mismo-nombre-que-el-tema>.json */
const grammarExercises = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/grammar-exercises' }),
  schema: z
    .object({
      title: z.string(),
      instructions: z.string(),
      items: z.array(z.discriminatedUnion('type', [gapItem, choiceItem])).min(5),
    })
    .refine((ex) => ex.items.every((i) => i.type !== 'choice' || i.options.includes(i.answer)), {
      message: 'En las preguntas «choice», la respuesta debe estar entre las opciones',
    }),
});

export const collections = { grammar, grammarExercises };
