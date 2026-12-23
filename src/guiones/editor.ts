// Editor de HTML y CSS (CodeMirror). Se descarga solo cuando hay un cuadro de código cerca.
import { basicSetup, EditorView } from 'codemirror';
import { keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { tags as t } from '@lezer/highlight';

const colores = HighlightStyle.define([
  { tag: [t.tagName, t.className, t.labelName, t.constant(t.className), t.modifier], color: '#ff9a80' },
  { tag: [t.propertyName, t.attributeName, t.definitionKeyword, t.keyword], color: '#ffdc5a' },
  { tag: [t.string, t.attributeValue, t.number, t.unit, t.color, t.atom, t.variableName], color: '#6ff5e2' },
  { tag: t.comment, color: '#b3c4da', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket, t.derefOperator, t.angleBracket], color: '#e2e8f2' },
]);
export interface Editor { texto(): string; poner(s: string): void; mete(s: string): void; enfocar(): void }

export function crearEditor(padre: Element, codigo: string, lengua: 'css' | 'html', etiqueta: string, alCambiar: () => void): Editor {
  padre.replaceChildren();
  const v = new EditorView({ parent: padre, doc: codigo, extensions: [
    basicSetup, keymap.of([indentWithTab]), lengua === 'css' ? css() : html(), indentUnit.of('  '), EditorView.lineWrapping,
    Prec.highest(syntaxHighlighting(colores)), EditorView.theme({}, { dark: true }),
    EditorView.updateListener.of((u) => { if (u.docChanged) alCambiar(); }),
    EditorView.contentAttributes.of({ 'aria-label': `${etiqueta}. Pulsa Escape y luego Tab para salir.`, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
  ] });
  return {
    texto: () => v.state.doc.toString(),
    poner: (s) => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: s } }),
    mete: (s) => { v.dispatch(v.state.replaceSelection(s)); v.focus(); },
    enfocar: () => v.focus(),
  };
}
