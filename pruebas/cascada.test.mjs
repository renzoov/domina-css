import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { NAVEGADORES, abrir, leer } from './navegadores.mjs';

const MOTOR = leer('cascada.js');

test('especificidad', () => {
  const ctx = vm.createContext({});
  vm.runInContext(MOTOR, ctx);
  const casos = {
    '*': '0,0,0', p: '0,0,1', '.a': '0,1,0', '#a': '1,0,0', 'ul li.x a:hover': '0,2,3', 'p::before': '0,0,2', 'p:before': '0,0,2',
    ':is(#a, p) .b': '1,1,0', ':where(#a, .b) p': '0,0,1', ':not(.a, #b)': '1,0,0', 'a:has(> img.x)': '0,1,2',
    'li:nth-child(2n + 1)': '0,1,1', 'li:nth-child(2 of .a, #b)': '1,1,1', '[href="a.b#c, d"]': '0,1,0', '.a\\.b': '0,1,0',
    'a > b + c ~ d': '0,0,4', ':lang(es)': '0,1,0', 'input:user-valid': '0,1,1', '#a.b.c d': '1,2,1',
  };
  for (const [s, e] of Object.entries(casos)) assert.equal(vm.runInContext(`Cascada.especificidad(${JSON.stringify(s)}).join()`, ctx), e, s);
});

// [nombre, css, html, propiedad, selector ganador (o null), origen, motivo de la segunda]
const CASOS = [
  ['orden', 'p{color:red} p{color:blue}', '<p id=x>', 'color', 'p', 'autor', 'orden'],
  ['especificidad', '.a{color:red} p{color:blue}', '<p id=x class=a>', 'color', '.a', 'autor', 'especificidad'],
  ['importancia', '#x{color:red} p{color:blue!important}', '<p id=x>', 'color', 'p', 'autor', 'importancia'],
  ['estilo en línea', '#x{color:red}', '<p id=x style="color:blue">', 'color', 'style=""', 'autor', 'en-linea'],
  ['capas', '@layer a,b; @layer b{p{color:red}} @layer a{#x{color:blue}}', '<p id=x>', 'color', 'p', 'autor', 'capa'],
  ['capas con !important', '@layer a,b; @layer b{#x{color:red!important}} @layer a{p{color:blue!important}}', '<p id=x>', 'color', 'p', 'autor', 'capa'],
  ['sin capa gana', '@layer a{#x{color:red}} p{color:blue}', '<p id=x>', 'color', 'p', 'autor', 'capa'],
  ['cercanía', '@scope(.o){p{color:red}} @scope(.c){p{color:blue}} @scope(.o){p{color:green}}', '<div class=o><div class=c><p id=x>', 'color', 'p', 'autor', 'cercania'],
  ['herencia', 'div{color:red}', '<div><p id=x>', 'color', null, 'heredado'],
  ['lo directo gana a lo heredado', '#d{color:red!important} *{color:blue}', '<div id=d><p id=x>', 'color', '*', 'autor'],
  ['navegador', 'div{margin-top:3px}', '<div><p id=x>', 'margin-top', null, 'navegador'],
  ['inicial', 'div{margin-top:3px}', '<div><span id=x>', 'margin-top', null, 'inicial'],
  ['atajo', 'p{margin:1px 2px} .a{margin-left:9px}', '<p id=x class=a>', 'margin-left', '.a', 'autor', 'especificidad'],
  ['atajo con var()', 'p{--m:4px;margin:var(--m)}', '<p id=x>', 'margin-left', 'p', 'autor'],
  ['lógica y física', 'p{margin-left:1px} p{margin-inline-start:2px}', '<p id=x>', 'margin-left', 'p', 'autor', 'orden'],
  ['revert', 'p{margin-top:9px} #x{margin-top:revert}', '<p id=x>', 'margin-top', '#x', 'navegador', 'especificidad'],
  ['anidado', '.t{color:red;& p{color:blue}}', '<div class=t><p id=x>', 'color', '& p', 'autor'],
  ['media que no aplica', '@media (width < 10px){#x{color:red}} p{color:blue}', '<p id=x>', 'color', 'p', 'autor'],
  ['container que se cumple', '.c{container-type:inline-size;width:300px} @container (width > 200px){p{color:red}} p{margin:0}', '<div class=c><p id=x>', 'color', 'p', 'autor'],
  ['container que no se cumple', '.c{container-type:inline-size;width:300px} @container (width > 400px){#x{color:red}} p{color:blue}', '<div class=c><p id=x>', 'color', 'p', 'autor'],
  ['container con nombre', '.c,.d{container-type:inline-size;width:300px}.c{container-name:uno}.d{width:100px} @container uno (width > 200px){p{color:red}} @container (width > 200px){#x{color:blue}}', '<div class=c><div class=d><p id=x>', 'color', 'p', 'autor'],
  ['container dentro de otro', '.c{container-type:inline-size;width:300px} @container (width > 200px){@container (width > 400px){#x{color:red}} p{color:blue}}', '<div class=c><p id=x>', 'color', 'p', 'autor'],
  ['consulta de estilo', '.c{--tema:noche} @container style(--tema: noche){p{color:red}}', '<div class=c><p id=x>', 'color', 'p', 'autor'],
];

const pagina = (css, html) => `<!doctype html><style>${css}</style><body>${html}`;

for (const nombre of NAVEGADORES) {
  describe(nombre, { concurrency: false }, () => {
    let nav, pag;
    before(async () => { nav = await abrir(nombre); pag = await nav.newPage(); });
    after(() => nav.close());

    for (const [titulo, css, html, prop, selector, origen, motivo] of CASOS) {
      test(titulo, async () => {
        await pag.setContent(pagina(css, html));
        await pag.evaluate(MOTOR + ';window.Cascada=Cascada;0');
        const r = await pag.evaluate((p) => window.Cascada.explicar(document.querySelector('#x'), p), prop).then((v) => ({ ...v, heredadoDe: !!v.heredadoDe }));
        assert.deepEqual(r.avisos, []);
        assert.equal(r.origen, origen);
        assert.equal(r.candidatas.find((c) => c.gana)?.selector ?? null, selector, JSON.stringify(r.candidatas));
        if (motivo) assert.equal(r.candidatas[1].pierdePor, motivo);
      });
    }

    test('qué propiedades se heredan', async () => {
      await pag.setContent(pagina('div{color:red;font-size:30px;border:3px solid;cursor:wait;list-style-type:square;--x:1;width:200px;fill:red}', '<div><p id=x>'));
      await pag.evaluate(MOTOR + ';window.Cascada=Cascada;0');
      const r = await pag.evaluate(() => {
        const x = document.querySelector('#x');
        return ['color', 'font-size', 'cursor', 'list-style-type', '--x', 'fill', 'border-left-width', 'width'].map((p) => `${p}:${Cascada.seHereda(x, p)}`);
      });
      assert.deepEqual(r, ['color:true', 'font-size:true', 'cursor:true', 'list-style-type:true', '--x:true', 'fill:true', 'border-left-width:false', 'width:false']);
      assert.equal(await pag.evaluate(() => document.querySelector('#x').hasAttribute('style')), false);
    });

    // Miles de hojas de estilo al azar: el valor que predice el motor debe ser el que pinta el navegador.
    test('hojas al azar', async (t) => {
      await pag.setContent('<!doctype html><body>');
      await pag.evaluate(MOTOR + ';window.Cascada=Cascada;0');
      const r = await pag.evaluate(({ semilla, vueltas }) => {
        let s = semilla;
        const azar = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
        const n = (k) => Math.floor(azar() * k);
        const uno = (l) => l[n(l.length)];
        const SIMPLES = ['p', 'div', '.a', '.b', '.c', '#x', '#y', '*', ':is(.a, #y)', ':where(#x, .b)', ':not(.a)', '.a.b', '[class~="c"]', ':first-child', 'div:has(> .a)'];
        const sel = () => { let r = uno(SIMPLES); while (azar() < 0.35) r += uno([' ', ' > ', ' + ']) + uno(SIMPLES); return azar() < 0.2 ? `${r}, ${uno(SIMPLES)}` : r; };
        let color, soporta = typeof CSSScopeRule !== 'undefined';
        const decl = () => {
          const v = azar() < 0.12 ? uno(['inherit', 'unset', 'initial', 'revert', 'revert-layer']) : `rgb(${++color % 250}, ${Math.floor(color / 250)}, 9)`;
          return `color:${v}${azar() < 0.15 && v !== 'revert-layer' ? '!important' : ''};`;
        };
        const regla = (prof, enAlcance) => {
          const t = azar();
          if (prof < 3) {
            const dentro = () => Array.from({ length: 1 + n(3) }, () => regla(prof + 1, enAlcance)).join('');
            if (t < 0.18) return `@layer ${uno(['l1', 'l2', 'l3', 'l1.s', 'l2.t', ''])}{${dentro()}}`;
            if (t < 0.24) return `@media ${uno(['screen', 'print'])}{${dentro()}}`;
            if (t < 0.36 && soporta && !enAlcance) return `@scope(${uno(['.a', '.b', 'div', '#y'])})${azar() < 0.4 ? ` to (${uno(['.c', 'p', ':scope > .a'])})` : ''}{${Array.from({ length: 1 + n(2) }, () => regla(prof + 1, true)).join('')}${azar() < 0.3 ? `:scope{${decl()}}` : ''}}`;
            if (t < 0.5) return `${sel()}{${decl()}${uno(['& ', '&', '> ', ''])}${uno(['.a', '.b', '.c'])}{${decl()}}${azar() < 0.4 ? decl() : ''}}`;
          }
          return `${sel()}{${decl()}}`;
        };
        const nodo = (prof) => {
          const e = uno(['div', 'div', 'p']);
          const c = ['a', 'b', 'c'].filter(() => azar() < 0.4).join(' ');
          const id = azar() < 0.15 ? uno([' id=x', ' id=y']) : '';
          const st = azar() < 0.12 ? ` style="${decl()}"` : '';
          return `<${e}${id} class="${c}"${st}>${prof < 4 && e === 'div' ? Array.from({ length: 1 + n(2) }, () => nodo(prof + 1)).join('') : ''}</${e}>`;
        };
        const hoja = document.head.appendChild(document.createElement('style'));
        let probados = 0, avisos = 0;
        const conteo = {}, fallos = [];
        for (let i = 0; i < vueltas && fallos.length < 3; i++) {
          color = 0;
          const css = (azar() < 0.3 ? '@layer l3, l1;' : '') + Array.from({ length: 2 + n(5) }, () => regla(0, false)).join('\n');
          hoja.textContent = css;
          document.body.innerHTML = nodo(0);
          for (const el of document.body.querySelectorAll('*')) {
            const r = Cascada.explicar(el, 'color');
            if (r.avisos.length) { avisos++; continue; }
            const g = r.origen === 'autor' ? r.candidatas.find((c) => c.gana) : r.heredadoDe?.ganadora;
            const espero = r.origen === 'autor' || r.heredadoDe ? g?.valor : 'rgb(0, 0, 0)';
            probados++;
            conteo[r.candidatas[1]?.pierdePor ?? r.origen] = (conteo[r.candidatas[1]?.pierdePor ?? r.origen] ?? 0) + 1;
            if (espero !== r.valorFinal) { fallos.push({ css, html: document.body.innerHTML, el: el.outerHTML.slice(0, 60), espero, real: r.valorFinal, cand: r.candidatas.slice(0, 4) }); break; }
          }
        }
        return { probados, avisos, conteo, fallos };
      }, { semilla: Number(process.env.SEMILLA ?? 7), vueltas: 1500 });
      t.diagnostic(JSON.stringify({ probados: r.probados, avisos: r.avisos, conteo: r.conteo }));
      assert.deepEqual(r.fallos, []);
      assert.ok(r.probados > 3000);
    });
  });
}
