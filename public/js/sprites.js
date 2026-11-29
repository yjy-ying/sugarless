// Pixel sprites: each row is a string, each character a palette key ('.' = transparent).
export const INK = '#2B2340';
const S = {
  pet: { rows: ['..oo....', '.obbo...', '.obpbooo', '.obbbbbb', 'obbbbbbb', 'obbbbbbb', 'obbebbbb', 'obbebbbb', 'obppbbbb', 'obbbbbob', 'obbbbbbo', 'osbbbbbb', 'ossbbbbb', '.ossbbbb', '..oooooo', '........'], mirror: true, pal: { o: INK, b: '#FFF1DC', s: '#F2CFA0', p: '#FF9A9A', e: INK } },
  bear: { rows: ['.oo.....', 'obbo.ooo', 'obbbobbb', '.obbbbbb', '.obbbbbb', 'obbbbbbb', 'obbebbbb', 'obbebbbb', 'obpbbmmm', 'obbbbmmn', 'obbbbmmm', 'osbbbbbb', 'ossbbbbb', '.ossbbbb', '..oooooo', '........'], mirror: true, pal: { o: INK, b: '#E8C49A', s: '#C9965E', p: '#FF9A9A', e: INK, m: '#F8E6CC', n: INK } },
  frog: { rows: ['..ooo...', '.owwwo..', '.owewo..', '.owwwooo', 'obbbbbbb', 'obbbbbbb', 'obbbbbbb', 'obpbbbbb', 'obbbbbbb', 'obbbbooo', 'obbbbbbb', 'osbbbbbb', 'ossbbbbb', '.ossbbbb', '..oooooo', '........'], mirror: true, pal: { o: INK, w: '#FFFFFF', e: INK, b: '#9ED36A', s: '#6FAE45', p: '#FF9A9A' } },
  cup: { rows: ['......rr..', '.....rr...', '.oooorooo.', 'ollllllllo', '.oooooooo.', '.otttttto.', '.otttttto.', '.otttttto.', '.okttttko.', '.otpttpto.', '..opptpo..', '..oppppo..', '...oooo...', '..........'], pal: { o: INK, l: '#EEF3FA', t: '#E3AC6E', k: '#C48A4E', p: '#4A2E2A', r: '#F0564A' } },
  bottle: { rows: ['..oooo..', '..occo..', '..oooo..', '..oxxo..', '.oxxxxo.', 'oxxxxxxo', 'ollllllo', 'ollllllo', 'oxxxxxxo', 'oxxxxxxo', 'oxxxxxxo', 'oxxxxxxo', '.oooooo.'], pal: { o: INK, c: '#3D7BF0', x: '#F6F1E8', l: '#E3AC6E' } },
  cake: { rows: ['.....rr.....', '....orro....', '..owwwwwwo..', '.owwwwwwwwo.', 'oyyyyyyyyyyo', 'owwwwwwwwwwo', 'oyyyyyyyyyyo', 'oyyyyyyyyyyo', '.oooooooooo.'], pal: { o: INK, r: '#F0564A', w: '#FFFFFF', y: '#FFD98A' } },
  coin: { rows: ['.oooo.', 'oyyyyo', 'oyddyo', 'oyddyo', 'oyyyyo', '.oooo.'], pal: { o: INK, y: '#FFC93C', d: '#E0961C' } },
  car: { rows: ['..oooooo..', '.occcccco.', 'kocggggcok', 'kocggggcok', '.ocbccbco.', '.ocbbbbco.', '.ocbbbbco.', '.occcccco.', '.occcccco.', 'koccccccok', 'koccccccok', '.occcccco.', '.orccccro.', '..oooooo..'], pal: { o: INK, c: '#F0564A', g: '#BFE6FF', b: '#FFF1DC', k: '#16121F', r: '#FFC93C' } },
  tree: { rows: ['.....yy.....', '.....gg.....', '....gggg....', '...ggrggg...', '....gggg....', '...gggggg...', '..gggbgggg..', '...gggggg...', '..gggggggg..', '.ggrgggggyg.', '..gggggggg..', '.gggggggggg.', 'gggggbgggggg', '.....tt.....', '.....tt.....', '....tttt....'], pal: { y: '#FFC93C', g: '#2F9E55', r: '#F0564A', b: '#3D7BF0', t: '#8A5A34' } },
  hat: { rows: ['........w.', '......rr..', '....rrrrr.', '..rrrrrrr.', '.wwwwwwwww', '.wwwwwwwww'], pal: { r: '#F0564A', w: '#FFFFFF' } },
  plant: { rows: ['...gg...', '..gGgg..', '.ggGgGg.', 'gGggGggg', '.gGGgGg.', '...gg...', '.oooooo.', '.orrrro.', '.orrrro.', '..orro..', '..oooo..'], pal: { g: '#5BC14E', G: '#2F9E55', o: INK, r: '#E07A4A' } },
  trophy: { rows: ['.oooooooo.', 'ooyyyyyyoo', 'oyoyWyyoyo', 'oyoyyyyoyo', '.ooyyyyoo.', '..oyyyyo..', '...oyyo...', '....oo....', '...oyyo...', '..oyyyyo..', '..oooooo..'], pal: { o: INK, y: '#FFC93C', W: '#FFF4C2' } },
  heart: { rows: ['.oo.oo.', 'orroWro', 'orrrrro', 'orrrrro', '.orrro.', '..oro..', '...o...'], pal: { o: INK, r: '#F0564A', W: '#FFFFFF' } },
  chat: { rows: ['.oooooo.', 'owwwwwwo', 'owowowwo', 'owwwwwwo', '.ooooooo', '..oo....', '.o......'], pal: { o: INK, w: '#FFFFFF' } },
  gear: { rows: ['..o..o..', '.oooooo.', 'oowwwwoo', '.ow..wo.', '.ow..wo.', 'oowwwwoo', '.oooooo.', '..o..o..'], pal: { o: INK, w: '#C9D2E6' } },
  chart: { rows: ['o.......', 'o....rr.', 'o.bb.rr.', 'o.bb.rr.', 'o.bb.rr.', 'oooooooo'], pal: { o: INK, b: '#3D7BF0', r: '#F0564A' } },
  wreath: { rows: ['....gggg....', '..gggggggg..', '.ggrgg.ggyg.', '.gg......gg.', 'gg........gg', 'gy........gg', 'gg........rg', 'gg........gg', '.gg......gg.', '.ggyg..grgg.', '..ggrrrrgg..', '....rrrr....'], pal: { g: '#2F9E55', r: '#F0564A', y: '#FFC93C' } },
  lamp: { rows: ['.oooooo.', 'oyyyyyyo', 'oyyyyyyo', '.oooooo.', '...oo...', '...oo...', '...oo...', '.oooooo.'], pal: { o: INK, y: '#FFE38A' } },
  snowwin: { rows: ['oooooooo', 'onwnnnwo', 'onnnwnno', 'owononno', 'oooooooo', 'onnwnono', 'owwwwwwo', 'oooooooo'], pal: { o: INK, n: '#24305E', w: '#FFFFFF' } },
  pumpkin: { rows: ['....gg....', '...gg.....', '.oooooooo.', 'oyyoyyoyyo', 'oyoyyyyoyo', 'oyyyooyyyo', 'oyyoyyoyyo', '.oooooooo.'], pal: { o: INK, y: '#F28C28', g: '#3A9A3A' } },
  shelf: { rows: ['oooooooooooo', 'ow.r.ww.b..o', 'ow.r.ww.b..o', 'oooooooooooo', 'o.gg..y..rr.', 'o.gg..y..rr.', 'oooooooooooo'], pal: { o: '#8A5A34', w: '#FFFFFF', r: '#F0564A', b: '#3D7BF0', g: '#5BC14E', y: '#FFC93C' } },
  sofa: { rows: ['..oooooooooooo..', '.oRRRRRRRRRRRRo.', '.oRrrrrrrrrrrRo.', 'oooRRRRRRRRRRooo', 'oRRoRRRRRRRRoRRo', 'oRRorrrrrrrroRRo', 'oRRRRRRRRRRRRRRo', 'oRRRRRRRRRRRRRRo', 'oooooooooooooooo', '.oo..........oo.'], pal: { o: INK, R: '#3D7BF0', r: '#86AEFF' } },
  desk: { rows: ['....ooooo....', '....ommmo....', '....ommmo....', '..ooooooooo..', 'ooooooooooooo', 'owwwwwwwwwwwo', 'ooooooooooooo', '.ob..oooo.bo.', '.ob..owwo.bo.', '.ob..oooo.bo.', '.ob.......bo.', '.oo.......oo.'], pal: { o: INK, w: '#C98B55', b: '#A86F40', m: '#BFE6FF' } },
  bookcase: { rows: ['oooooooo', 'orgbyrbo', 'orgbyrbo', 'orgbyrbo', 'oooooooo', 'obyrgbbo', 'obyrgbbo', 'obyrgbbo', 'oooooooo', 'ogbryyro', 'ogbryyro', 'oooooooo'], pal: { o: '#6B4226', r: '#F0564A', g: '#5BC14E', b: '#3D7BF0', y: '#FFC93C' } },
  clock: { rows: ['..oooo..', '.owwwwo.', 'owwowwwo', 'owwowwwo', 'owwooowo', 'owwwwwwo', '.owwwwo.', '..oooo..'], pal: { o: INK, w: '#FFF8E7' } },
  poster: { rows: ['oooooo', 'oyyyyo', 'oyccyo', 'oyccyo', 'oyppyo', 'oyyyyo', 'oyRRyo', 'oooooo'], pal: { o: INK, y: '#FFE38A', c: '#E3AC6E', p: '#4A2E2A', R: '#F0564A' } },
  fishtank: { rows: ['oooooooooooo', 'ollllllllllo', 'obbbbbbbbbbo', 'obbOObbbbbbo', 'obbOOObbgbbo', 'obbbbbbbgbbo', 'obbbbbbggbbo', 'oyyyyyyyyyyo', 'oooooooooooo'], pal: { o: INK, l: '#DFF3FF', b: '#7CC8F8', O: '#F28C28', g: '#2F9E55', y: '#E8D9A8' } },
  beanbag: { rows: ['...oooooo...', '..oppppppo..', '.oppppppppo.', 'oppPppppPppo', 'oppppppppppo', 'oppppppppppo', 'oPPPPPPPPPPo', '.oPPPPPPPPo.', '..oooooooo..'], pal: { o: INK, p: '#B061D8', P: '#8A43B0' } },
  snowman: { rows: ['...ooo...', '..owwwo..', '..owewo..', '..owwwo..', '.oRRRRRo.', '.owwwwwo.', 'owwwkwwwo', 'owwwwwwwo', 'owwwkwwwo', 'owwwwwwwo', '.owwwwwo.', '..ooooo..'], pal: { o: INK, w: '#FFFFFF', e: INK, k: INK, R: '#F0564A' } },
  gifts: { rows: ['..y.....y...', '.oyo...oyo..', 'oooooooooooo', 'oRRyRRoGGwGo', 'oRRyRRoGGwGo', 'oyyyyyowwwwo', 'oRRyRRoGGwGo', 'oooooooooooo'], pal: { o: INK, R: '#F0564A', y: '#FFC93C', G: '#2F9E55', w: '#FFFFFF' } },
  stocking: { rows: ['oooooo..', 'owwwwo..', 'oRRRRo..', 'oRRRRo..', 'oRRRRo..', 'oRRRRRoo', 'oRRRRRRo', '.oRRRRRo', '..ooooo.'], pal: { o: INK, w: '#FFFFFF', R: '#F0564A' } },
  lights: { rows: ['ooooooooooooooo', '.y..R..b..g..y.', '.y..R..b..g..y.'], pal: { o: INK, y: '#FFC93C', R: '#F0564A', b: '#3D7BF0', g: '#5BC14E' } },
  antlers: { rows: ['b.b......b.b', 'bbb......bbb', '.b........b.', '.bb......bb.', '..b......b..'], pal: { b: '#8A5A34' } },
  scarf: { rows: ['oooooooooooooo', 'oRwRwRwRwRwRwo', 'oooooooooRwRo.', '.........oRRo.'], pal: { o: INK, R: '#F0564A', w: '#FFFFFF' } },
  bow: { rows: ['oo..oo', 'oRooRo', 'oRRRRo', 'oo..oo'], pal: { o: INK, R: '#FF7AA8' } },
  glasses: { rows: ['.oooo..oooo.', 'oo..oooo..oo', '.o..o..o..o.', '.oooo..oooo.'], pal: { o: INK } },
  crown: { rows: ['y..yy..y', 'yy.yy.yy', 'yyyyyyyy', 'yryyyyry', 'yyyyyyyy'], pal: { y: '#FFC93C', r: '#F0564A' } },
  tailDown: { rows: ['owwwwwwo', '.owwwwo.', '..owwo..', '...oo...'], pal: { o: INK, w: '#FFFFFF' } },
  tailLeft: { rows: ['...o', '..ow', '.oww', 'owww', 'owww', '.oww', '..ow', '...o'], pal: { o: INK, w: '#FFFFFF' } },
};

export const PET_PALS = {
  tangwan: { b: '#FFF1DC', s: '#F2CFA0' },
  bobo: {},
  lulu: {},
  locked: { b: '#A79CB5', s: '#8C8299', p: '#A79CB5' },
  ghost: { b: '#C9D2E6', s: '#A79CB5' },
};

const cache = new Map();
export function sprite(name, { w, h, pal, cls = '', style = '', label } = {}) {
  const def = S[name];
  const key = name + JSON.stringify(pal || {});
  let body = cache.get(key);
  const rows = def.mirror ? def.rows.map(r => r + [...r].reverse().join('')) : def.rows;
  if (!body) {
    const p = { ...def.pal, ...(pal || {}) }, by = {};
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (p[ch]) (by[ch] ||= []).push(`M${x} ${y}h1v1h-1z`); }));
    body = Object.entries(by).map(([k, d]) => `<path d="${d.join('')}" fill="${p[k]}"/>`).join('');
    cache.set(key, body);
  }
  const vw = rows[0].length, vh = rows.length;
  w ??= vw * 4; h ??= Math.round(w * vh / vw);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="px ${cls}" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}" shape-rendering="crispEdges" style="${style}" ${a11y}>${body}</svg>`;
}
// 糖丸 is a cat, 波波 a milk-tea bear, 綠綠 a frog.
const SPECIES = { tangwan: 'pet', bobo: 'bear', lulu: 'frog' };
export const petSprite = (petId, size, { locked, ghost, ...opts } = {}) =>
  sprite(SPECIES[petId] || 'pet', { w: size, h: size, pal: locked ? { ...PET_PALS.locked, m: '#B9AFC6', w: '#C9C0D4' } : ghost ? { ...PET_PALS.ghost, m: '#E6EAF2' } : PET_PALS[petId] || PET_PALS.tangwan, ...opts });
export function carSprite(pal, style = '') {
  return `<span class="car-r" style="${style}">${sprite('car', { w: 30, h: 42, pal })}</span>`;
}
export const GHOST_CAR = { o: '#5E6475', c: '#C9D2E6', g: '#EEF3FA', b: '#EEF1F7', k: '#5E6475', r: '#EEF1F7' };
