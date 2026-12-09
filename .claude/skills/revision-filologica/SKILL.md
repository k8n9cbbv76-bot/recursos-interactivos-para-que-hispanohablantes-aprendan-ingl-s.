---
name: revision-filologica
description: Revisión lingüística y de calidad del contenido de Inglés Claro (artículos, temas de gramática, ejercicios, Cambridge, false friends, phrasal verbs, pronunciación). Úsala cuando David pida revisar, repasar o «pasar la revisión filológica» a una página o sección, o antes de publicar contenido nuevo importante. Produce un informe con propuestas; no cambia nada sin su visto bueno, salvo erratas evidentes.
---

# Revisión filológica

David estudia Filología Inglesa: él decide en lo discutible. Tu trabajo es encontrar todo lo
dudoso, explicarlo con fundamento y proponer una solución.

## 1. Alcance

Pregunta qué revisar solo si no está claro. Ubicaciones:

| Contenido          | Archivos                                                            |
| ------------------ | ------------------------------------------------------------------- |
| Blog               | `src/content/blog/*.mdx`                                            |
| Temas de gramática | `src/content/grammar/*.mdx` + `src/data/grammar-exercises/*.json`   |
| Cambridge          | `src/data/cambridge-exams.json`, `src/data/cambridge/*.json`        |
| Vocabulario        | `false-friends.json`, `phrasal-verbs.json`, `words-of-the-day.json` |
| Verbos irregulares | `src/data/irregular-verbs.json`                                     |
| Pronunciación      | `phonemes.json`, `minimal-pairs.json`, `src/pages/pronunciacion/`   |
| Test de nivel      | `src/data/level-test.json`                                          |

Lee el archivo **entero**; en los JSON, revisa todos los elementos, no una muestra.

## 2. Lista de comprobación

**Corrección del inglés**

- Gramática y ortografía de cada ejemplo. Ortografía británica o americana **coherente** dentro de
  una página (la web usa por defecto la británica: _favour_, _colour_, _-ise_); si una palabra
  cambia entre variantes y es relevante, menciónalo.
- Variantes: si algo es solo británico o solo americano (_do sport_, _take a decision_, _have got_,
  _sit an exam_, _gotten_), que se diga.
- Collocations naturales; señala alternativas frecuentes que falten (_give/make/do a
  presentation_).
- Registro: que nada formal se presente como coloquial ni al revés.
- Ejemplos verosímiles y actuales, sin estereotipos ni contenido sensible.

**Corrección del español**

- Ortografía y tildes (RAE), comillas latinas «», traducciones naturales, sin calcos.
- Terminología gramatical correcta y consistente (participio, auxiliar, contable/incontable…).

**Didáctica**

- Nivel MCER coherente con el campo `levels` y con el vocabulario de los ejemplos.
- Reglas sin simplificaciones falsas: si una regla tiene excepciones importantes, que se mencionen.
- Explicaciones que nombren la **interferencia del español** cuando la hay.

**Ejercicios** (JSON)

- `answers` incluye **todas** las respuestas correctas (contracciones y formas largas: _I'm_ / _I
  am_, _won't_ / _will not_; variantes británica y americana si las dos valen). La corrección
  ignora mayúsculas, espacios y apóstrofos tipográficos, y da «casi» con una errata de una letra
  (`src/lib/answers.ts`), pero no acepta formas que no estén en la lista.
- En `choice`, solo **una** opción correcta; distractores plausibles basados en errores reales de
  hispanohablantes, no absurdos.
- El hueco tiene una sola solución razonable con la pista dada; la `explanation` justifica la
  respuesta y no contradice la teoría de la página.

**Fonética**

- IPA en notación británica estándar (como en `phonemes.json`); barras `/…/`; acento `ˈ` donde
  haga falta; que no haya palabras con dos pronunciaciones habituales en pares mínimos.

**Datos y forma**

- Cifras citadas en el texto (número de verbos, false friends, expresiones de una tabla)
  comprobadas contra los datos (`node -e` sobre el JSON) o contando.
- Cambridge: formato, número de preguntas, tiempos y puntuaciones contrastados con la web
  oficial de Cambridge English si hay acceso a internet; si no, dilo y márcalo como pendiente.
- Erratas de MDX: espacios perdidos junto a etiquetas (`</em>y`), cursivas mal cerradas, enlaces
  internos que no terminan en `/`.

## 3. Informe para David

En el chat, en español sencillo, agrupado por gravedad:

1. **Errores** (algo incorrecto): cita exacta, por qué está mal, propuesta.
2. **Dudas para tu criterio** (discutible o de variante): opciones y tu recomendación.
3. **Mejoras opcionales** (más claro, más completo).

Indica archivo y ubicación en palabras («tema de la voz pasiva, ejercicio 7»), no números de
línea. Si no hay nada en una categoría, dilo.

## 4. Aplicar

- Erratas evidentes (tildes, espacios, cursivas): puedes corregirlas y decirlo.
- Todo lo demás: solo lo que David apruebe. Después, las comprobaciones de `CLAUDE.md`, commit en
  español y PR (como en la skill `publicar-articulo`). En un tema de gramática corregido, actualiza
  su campo `updated`.
