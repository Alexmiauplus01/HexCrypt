// ---------------------------------------------------------------- Pistas de primeros pasos (solo en la primera mazmorra)
// Cada pista sale una sola vez en la vida del jugador (se guarda en las opciones, G.cfg.tips) y solo mientras se juega
// la mazmorra 1. Se muestran de una en una en un recuadro encima del registro, durante unos segundos.
const TIP_SHOW = 7, TIP_GAP = 2.5; // segundos en pantalla y pausa mínima entre dos pistas

// tecla, botón o gesto de una acción según el dispositivo con el que se juega
function tipKey(id) {
  if (G.padMode) return padLabel(bindPad()[id]);
  if (G.touchMode) return { inventory: 'I', journal: 'J', attack: 'ATACAR', dash: '>>', potion: 'POCIÓN', map: 'EL MINIMAPA' }[id] || keyLabel(bindKeys()[id]);
  if (id === 'attack') return 'CLIC / ' + keyLabel(bindKeys().attack);
  return keyLabel(bindKeys()[id]);
}
const tipEN = () => G.cfg && G.cfg.lang === 'en';

// condición (se comprueba cada fotograma) y texto [es, en]; el orden es la prioridad
const TIPS = [
  { id: 'torch', when: (p) => G.t > 3 && p.off !== 'torch' && G.inv.torch > 0 && WEAPONS[p.weapon].hands === 1,
    text: () => G.touchMode
      ? ['ESTÁ OSCURO: TOCA I Y ENCIENDE UNA ANTORCHA. SE CONSUMEN, ASÍ QUE GUARDA LAS QUE ENCUENTRES', 'IT IS DARK: TAP I AND LIGHT A TORCH. THEY BURN OUT, SO KEEP THE ONES YOU FIND']
      : [`ESTÁ OSCURO: PULSA ${tipKey('inventory')} Y ENCIENDE UNA ANTORCHA. SE CONSUMEN, ASÍ QUE GUARDA LAS QUE ENCUENTRES`, `IT IS DARK: PRESS ${tipKey('inventory')} AND LIGHT A TORCH. THEY BURN OUT, SO KEEP THE ONES YOU FIND`] },
  { id: 'fight', when: (p) => G.enemies.some(e => !e.dead && !e.sleep && !e.ally && Math.hypot(e.x - p.x, e.y - p.y) < 6),
    text: () => [`ATACA CON ${tipKey('attack')}. TUS HABILIDADES SON ${SKILL_LABEL.join(' ')}: SI MANTIENES UNA 2 SEGUNDOS, SE LANZA SOLA`, `ATTACK WITH ${tipKey('attack')}. YOUR SKILLS ARE ${SKILL_LABEL.join(' ')}: HOLD ONE FOR 2 SECONDS AND IT CASTS ON ITS OWN`] },
  { id: 'dodge', when: (p) => G.tipHurt > 0,
    text: () => [`TE HAN DADO: ESQUIVA CON ${tipKey('dash')}. CUANDO UN ENEMIGO BRILLA ANTES DE ATACAR, APÁRTATE`, `YOU GOT HIT: DODGE WITH ${tipKey('dash')}. WHEN AN ENEMY GLOWS BEFORE ATTACKING, GET OUT OF THE WAY`] },
  { id: 'potion', when: (p) => p.hp < p.maxHp * 0.4 && G.inv.potion > 0,
    text: () => [`POCA VIDA: BEBE UNA POCIÓN CON ${tipKey('potion')}`, `LOW HEALTH: DRINK A POTION WITH ${tipKey('potion')}`] },
  { id: 'loot', when: () => G.tipLoot > 0,
    text: () => [`EQUIPO NUEVO: SE TE PONE SOLO SI TIENES ESE HUECO LIBRE. EN EL INVENTARIO (${tipKey('inventory')}) VES TODO LO QUE LLEVAS`, `NEW GEAR: IT IS EQUIPPED AUTOMATICALLY IF THAT SLOT IS FREE. THE INVENTORY (${tipKey('inventory')}) SHOWS EVERYTHING YOU WEAR`] },
  { id: 'door', when: (p) => tipNearCell(p, (v) => v === W_DOOR, 1.6),
    text: () => ['LAS PUERTAS SE ABREN CAMINANDO CONTRA ELLAS. LAS DE COLOR NECESITAN SU LLAVE', 'DOORS OPEN WHEN YOU WALK INTO THEM. COLOURED ONES NEED THEIR KEY'] },
  { id: 'stairs', when: (p) => tipNearCell(p, (v) => v === W_UP || v === W_DOWN, 2.2),
    text: () => ['UNAS ESCALERAS: LA MAZMORRA TIENE VARIOS PISOS. EL GUARDIÁN ESPERA EN ALGUNO DE ELLOS', 'STAIRS: THE DUNGEON HAS SEVERAL FLOORS. THE GUARDIAN WAITS ON ONE OF THEM'] },
  { id: 'npc', when: (p) => (G.lv.npcs || []).some(n => Math.hypot(n.x - p.x, n.y - p.y) < 4),
    text: () => ['ACÉRCATE A ÉL PARA HABLAR. EL ORO QUE LLEVAS ENCIMA SE GASTA AQUÍ', 'WALK UP TO HIM TO TALK. THE GOLD YOU CARRY IS SPENT HERE'] },
  { id: 'map', when: () => G.t > 90,
    text: () => G.touchMode
      ? ['¿PERDIDO? TOCA EL MINIMAPA PARA VER EL MAPA, Y J PARA EL DIARIO CON LO QUE TE QUEDA POR HACER', 'LOST? TAP THE MINIMAP FOR THE FULL MAP, AND J FOR THE JOURNAL WITH WHAT IS LEFT TO DO']
      : [`¿PERDIDO? ${tipKey('map')} ABRE EL MAPA Y ${tipKey('journal')} EL DIARIO CON LO QUE TE QUEDA POR HACER`, `LOST? ${tipKey('map')} OPENS THE MAP AND ${tipKey('journal')} THE JOURNAL WITH WHAT IS LEFT TO DO`] },
];

// ¿hay cerca una celda de pared de ese tipo?
function tipNearCell(p, test, r) {
  const lv = G.lv, x0 = Math.floor(p.x - r), x1 = Math.floor(p.x + r), y0 = Math.floor(p.y - r), y1 = Math.floor(p.y + r);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= MW || y >= MH || !test(lv.at(x, y))) continue;
    if (Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) < r) return true;
  }
  return false;
}

function tipsOn() { return G.state === 'play' && G.dg && G.dg.n === 1 && G.z !== SECRET_Z && G.cfg; }

function updateTips(dt) {
  if (G.tip) { G.tip.t -= dt; if (G.tip.t <= 0) { G.tip = null; G.tipWait = TIP_GAP; } }
  G.tipWait = Math.max(0, (G.tipWait || 0) - dt);
  G.tipHurt = Math.max(0, (G.tipHurt || 0) - dt); G.tipLoot = Math.max(0, (G.tipLoot || 0) - dt);
  if (!tipsOn() || G.tip || G.tipWait > 0 || G.t < 1.5) return;
  const seen = G.cfg.tips || (G.cfg.tips = {}), p = G.p;
  for (const tp of TIPS) {
    if (seen[tp.id]) continue;
    let ok = false; try { ok = tp.when(p); } catch (e) { ok = false; }
    if (!ok) continue;
    seen[tp.id] = 1; saveCfg();
    const t = tp.text();
    G.tip = { id: tp.id, text: t[tipEN() ? 1 : 0], t: TIP_SHOW };
    Sfx.play('gem');
    return;
  }
}
// avisos que vienen de otras partes del juego (golpe recibido, equipo recogido): la pista sale en los segundos siguientes
function tipEvent(kind) { if (!tipsOn()) return; if (kind === 'hurt') G.tipHurt = 4; if (kind === 'loot') G.tipLoot = 6; }

// recuadro de la pista: encima del registro, con fundido al entrar y al salir
function drawTip(ui) {
  const tp = G.tip; if (!tp || G.state !== 'play') return;
  const w = 268, lines = wrapText(tp.text, Math.floor((w - 16) / 6)), h = 18 + lines.length * 9;
  const x = Math.round(VX + (VW - w) / 2), y = BOX_LOG.y - h - 6;
  const life = TIP_SHOW - tp.t, a = Math.min(1, life * 4, tp.t * 2);
  if (a <= 0.05) return;
  ui.darken(x, y, w, h, 0.62 * a);
  ui.rect(x, y, w, 1, C.gold); ui.rect(x, y + h - 1, w, 1, C.gold);
  ui.text(x + w / 2, y + 4, tipEN() ? 'TIP' : 'PISTA', C.gold, { align: 'center', shadow: false });
  lines.forEach((l, i) => ui.text(x + w / 2, y + 14 + i * 9, l, C.ink, { align: 'center', shadow: false }));
}
