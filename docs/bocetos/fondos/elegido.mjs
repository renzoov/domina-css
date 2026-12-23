// El fondo elegido: olas en capas, sin peces. Escribe src/estilos/fondo.svg. Uso: node docs/bocetos/fondos/elegido.mjs
import { writeFileSync } from 'node:fs';
const olas = [['#07375f', 130, 42], ['#062f54', 320, 38], ['#052849', 510, 42], ['#04213f', 700, 36], ['#031b35', 870, 32]]
  .map(([c, y, a], i) => `<path fill="${c}" d="M${-400 + i * 70} ${y}${`q100 ${-a} 200 0t200 0`.repeat(6)}V1000H-400Z"/>`);
writeFileSync(new URL('../../../src/estilos/fondo.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice"><path fill="#084170" d="M0 0H1600V1000H0Z"/>${olas.join('')}</svg>`);
