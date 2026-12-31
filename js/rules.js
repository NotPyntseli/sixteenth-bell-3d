// Fifth-edition rules used by the page: hero numbers, dice, turns. No drawing here, so it can be tested on its own.
(function (root) {
const SK = {Athletics:'str',Acrobatics:'dex','Sleight of Hand':'dex',Stealth:'dex',Arcana:'int',History:'int',Investigation:'int',Nature:'int',Religion:'int','Animal Handling':'wis',Insight:'wis',Medicine:'wis',Perception:'wis',Survival:'wis',Deception:'cha',Intimidation:'cha',Performance:'cha',Persuasion:'cha'};
const AB = ['str','dex','con','int','wis','cha'];
// die, primary ability, starting scores [str,dex,con,int,wis,cha], saves, skills, blurb
const CLS = {
 barbarian:{n:'Barbarian',die:12,p:'str',s:[16,14,15,8,12,10],sv:['str','con'],sk:['Athletics','Survival','Intimidation','Nature'],d:'Hits hard, shrugs off harm. The easiest class to start with.'},
 bard:{n:'Bard',die:8,p:'cha',s:[8,15,14,12,10,16],sv:['dex','cha'],sk:['Performance','Persuasion','Deception','History','Insight','Sleight of Hand'],d:'Talks, sings and heals. Best at checks.'},
 cleric:{n:'Cleric',die:8,p:'wis',s:[14,10,14,10,16,12],sv:['wis','cha'],sk:['Religion','Medicine','Insight','Persuasion'],d:'The strongest healer, in good armour.'},
 druid:{n:'Druid',die:8,p:'wis',s:[10,14,14,12,16,8],sv:['int','wis'],sk:['Nature','Survival','Animal Handling','Perception','Medicine'],d:'Heals, and calls down the weather.'},
 fighter:{n:'Fighter',die:10,p:'str',s:[16,13,15,10,12,10],sv:['str','con'],sk:['Athletics','Perception','Intimidation','Acrobatics'],d:'More attacks than anyone, in heavy armour.'},
 monk:{n:'Monk',die:8,p:'dex',s:[10,16,14,10,15,8],sv:['str','dex'],sk:['Acrobatics','Stealth','Insight','Religion'],d:'Fast strikes, and can stun a foe.'},
 paladin:{n:'Paladin',die:10,p:'str',s:[16,10,14,8,12,15],sv:['wis','cha'],sk:['Athletics','Persuasion','Religion','Insight'],d:'Armoured, with a smite and a healing touch.'},
 ranger:{n:'Ranger',die:10,p:'dex',s:[12,16,14,10,14,8],sv:['str','dex'],sk:['Survival','Perception','Stealth','Nature','Animal Handling'],d:'A steady archer who knows the wilds.'},
 rogue:{n:'Rogue',die:8,p:'dex',s:[8,16,14,13,12,12],sv:['dex','int'],sk:['Stealth','Sleight of Hand','Investigation','Acrobatics','Perception','Deception'],ex:2,d:'One precise, enormous strike each turn.'},
 sorcerer:{n:'Sorcerer',die:6,p:'cha',s:[8,14,15,10,12,16],sv:['con','cha'],sk:['Arcana','Persuasion','Deception','Intimidation'],d:'Raw magic that hits several foes at once.'},
 warlock:{n:'Warlock',die:8,p:'cha',s:[8,14,14,12,12,16],sv:['wis','cha'],sk:['Arcana','Deception','Intimidation','History','Religion'],d:'Endless force bolts, a few great spells.'},
 wizard:{n:'Wizard',die:6,p:'int',s:[8,14,14,16,12,10],sv:['int','wis'],sk:['Arcana','History','Investigation','Religion','Nature'],d:'Fragile, clever, and full of fire.'},
 mate:{n:'Engineer',die:8,p:'dex',s:[12,16,14,14,14,12],sv:['dex','int'],sk:['Investigation','Athletics','Perception','Medicine','Persuasion'],d:'Fights beside a lone hero.'}
};
const FEAT = {
 barbarian:['Rage, Unarmored Defense','Reckless Attack, Danger Sense','Path of the Berserker: Frenzy','Ability score +2','Extra Attack, Fast Movement','Mindless Rage','Feral Instinct','Ability score +2','Brutal Critical (1 die)','Intimidating Presence','Relentless Rage','Ability score +2','Brutal Critical (2 dice)','Retaliation','Persistent Rage','Ability score +2'],
 bard:['Spellcasting, Bardic Inspiration d6','Jack of All Trades, Song of Rest','College of Lore: Cutting Words, Expertise','Ability score +2','Inspiration d8, Font of Inspiration, 3rd-level spells','Countercharm, Additional Magical Secrets','4th-level spells','Ability score +2','Song of Rest d8, 5th-level spells','Inspiration d10, Magical Secrets, Expertise','6th-level spells','Ability score +2','Song of Rest d10, 7th-level spells','Peerless Skill, Magical Secrets','Inspiration d12, 8th-level spells','Ability score +2'],
 cleric:['Spellcasting, Life Domain: Disciple of Life','Channel Divinity: Turn Undead, Preserve Life','2nd-level spells','Ability score +2','Destroy Undead, 3rd-level spells','Channel Divinity twice per rest, Blessed Healer','4th-level spells','Ability score +2, Divine Strike','5th-level spells','Divine Intervention','Destroy Undead CR 2, 6th-level spells','Ability score +2','7th-level spells','Destroy Undead CR 3, Divine Strike 2d8','8th-level spells','Ability score +2'],
 druid:['Spellcasting, Druidic','Wild Shape, Circle of the Land: Natural Recovery','2nd-level spells','Ability score +2, Wild Shape swim','3rd-level spells','Land\'s Stride','4th-level spells','Ability score +2, Wild Shape flight','5th-level spells','Nature\'s Ward','6th-level spells','Ability score +2','7th-level spells','Nature\'s Sanctuary','8th-level spells','Ability score +2'],
 fighter:['Fighting Style, Second Wind','Action Surge','Champion: Improved Critical (19 to 20)','Ability score +2','Extra Attack','Ability score +2','Remarkable Athlete','Ability score +2','Indomitable','Additional Fighting Style','Extra Attack (three per turn)','Ability score +2','Indomitable twice','Ability score +2','Superior Critical (18 to 20)','Ability score +2'],
 monk:['Martial Arts, Unarmored Defense','Ki, Flurry of Blows, Unarmored Movement','Way of the Open Hand, Deflect Missiles','Ability score +2, Slow Fall','Extra Attack, Stunning Strike','Ki-Empowered Strikes, Wholeness of Body','Evasion, Stillness of Mind','Ability score +2','Run on walls and water','Purity of Body','Tranquility','Ability score +2','Tongue of the Sun and Moon','Diamond Soul','Timeless Body','Ability score +2'],
 paladin:['Divine Sense, Lay on Hands','Divine Smite, Fighting Style, Spellcasting','Oath of Devotion, Divine Health','Ability score +2','Extra Attack, 2nd-level spells','Aura of Protection','Aura of Devotion','Ability score +2','3rd-level spells','Aura of Courage','Improved Divine Smite','Ability score +2','4th-level spells','Cleansing Touch','Purity of Spirit','Ability score +2'],
 ranger:['Favored Enemy, Natural Explorer','Fighting Style, Spellcasting','Hunter\'s Prey, Primeval Awareness','Ability score +2','Extra Attack, 2nd-level spells','Second Favored Enemy','Defensive Tactics','Ability score +2, Land\'s Stride','3rd-level spells','Hide in Plain Sight','Volley or Whirlwind Attack','Ability score +2','4th-level spells','Vanish','Superior Hunter\'s Defense','Ability score +2'],
 rogue:['Sneak Attack 1d6, Expertise, Thieves\' Cant','Cunning Action','Thief: Fast Hands, Second-Story Work, Sneak Attack 2d6','Ability score +2','Uncanny Dodge, Sneak Attack 3d6','Expertise in two more skills','Evasion, Sneak Attack 4d6','Ability score +2','Supreme Sneak, Sneak Attack 5d6','Ability score +2','Reliable Talent, Sneak Attack 6d6','Ability score +2','Use Magic Device, Sneak Attack 7d6','Blindsense','Slippery Mind, Sneak Attack 8d6','Ability score +2'],
 sorcerer:['Spellcasting, Draconic Resilience','Font of Magic','Metamagic (two options)','Ability score +2','3rd-level spells','Elemental Affinity','4th-level spells','Ability score +2','5th-level spells','Third Metamagic option','6th-level spells','Ability score +2','7th-level spells','Dragon Wings','8th-level spells','Ability score +2'],
 warlock:['Pact Magic, Fiend patron: Dark One\'s Blessing','Eldritch Invocations','Pact Boon, 2nd-level slots','Ability score +2','3rd-level slots','Dark One\'s Own Luck','4th-level slots','Ability score +2','5th-level slots','Fiendish Resilience','Mystic Arcanum (6th level), third slot','Ability score +2','Mystic Arcanum (7th level)','Hurl Through Hell','Mystic Arcanum (8th level)','Ability score +2'],
 wizard:['Spellcasting, Arcane Recovery','School of Evocation: Sculpt Spells','2nd-level spells','Ability score +2','3rd-level spells','Potent Cantrip','4th-level spells','Ability score +2','5th-level spells','Empowered Evocation','6th-level spells','Ability score +2','7th-level spells','Overchannel','8th-level spells','Ability score +2']
};
const mod = s => Math.floor((s - 10) / 2), prof = l => 2 + Math.floor((l - 1) / 4);
let rnd = Math.random;
const d = n => 1 + Math.floor(rnd() * n);
const roll = (s, crit) => { let t = 0; for (const p of String(s).replace(/\s/g, '').match(/[+-]?[^+-]+/g) || []) { const g = p[0] === '-' ? -1 : 1, q = p.replace(/^[+-]/, ''), m = q.match(/^(\d*)d(\d+)$/); if (m) for (let i = 0; i < (+m[1] || 1) * (crit ? 2 : 1); i++) t += g * d(+m[2]); else t += g * +q } return Math.max(0, t) };
const tuned = done => done >= 14 ? 3 : done >= 9 ? 2 : done >= 4 ? 1 : 0;
const tier = l => l >= 11 ? 3 : l >= 5 ? 2 : 1;
const USES = [2,2,3,3,3,4,4,4,4,5,5,5,5,5,5,6];
const SPELL = [[1,'Burning Hands','3d6',3],[3,'Shatter','3d8',3],[5,'Fireball','8d6',4],[7,'Fireball (4th level)','9d6',4],[9,'Cone of Cold','8d8',4],[11,'Chain Lightning','10d8',4],[13,'Delayed Blast Fireball','12d6',4],[15,'Incendiary Cloud','10d8+10',5]];
const DRU = [[1,'Thunderwave','2d8',2],[3,'Moonbeam','3d10',1],[5,'Call Lightning','4d10',2],[9,'Call Lightning (5th level)','6d10',3],[11,'Sunbeam','6d8+6',3],[15,'Sunburst','12d6',4]];
const CLE = [[1,'Guiding Bolt','4d6',1],[5,'Spirit Guardians','4d8',3],[9,'Flame Strike','8d6',4],[13,'Fire Storm','8d10',4]];
const BRD = [[1,'Dissonant Whispers','3d6',1],[3,'Shatter','3d8',3],[7,'Shatter (4th level)','5d8',3],[11,'Shatter (6th level)','7d8',4],[15,'Shatter (8th level)','9d8',4]];
const WLK = [[1,'Burning Hands','3d6',3],[3,'Scorching Ray','6d6',1],[5,'Fireball','8d6',4],[7,'Fireball (4th level)','9d6',4],[9,'Fireball (5th level)','10d6',4]];
const best = (t, l) => t.filter(x => x[0] <= l).pop();
// Everything about a hero that follows from class, level and gear.
function sheet(h, level, done) {
  const c = CLS[h.cls], a = {}; AB.forEach((k, i) => a[k] = c.s[i]);
  const asi = [4,8,12,16]; if (h.cls === 'fighter') asi.push(6,14); if (h.cls === 'rogue') asi.push(10);
  for (const l of asi) if (l <= level) for (let i = 0; i < 2; i++) { const k = a[c.p] < 20 ? c.p : a.con < 20 ? 'con' : 'dex'; if (a[k] < 20) a[k]++ }
  const m = {}; AB.forEach(k => m[k] = mod(a[k]));
  const pb = prof(level), t = tuned(done || 0), P = m[c.p], T = tier(level), half = level >= 5 ? 2 : 1;
  const hp = c.die + m.con + (level - 1) * (c.die / 2 + 1 + m.con) + (h.cls === 'sorcerer' ? level : 0) + (h.hpMod || 0);
  const heavy = level >= 7 ? 18 : level >= 4 ? 17 : 16;
  const ac = ({barbarian:10+m.dex+m.con,bard:(level>=5?12:11)+m.dex,cleric:heavy+2-(level<4?0:0),druid:13+m.dex,fighter:heavy,monk:10+m.dex+m.wis,paladin:heavy+2,ranger:(level>=5?12:11)+m.dex,rogue:(level>=5?12:11)+m.dex,sorcerer:13+m.dex,warlock:(level>=5?12:11)+m.dex,wizard:13+m.dex,mate:12+m.dex})[h.cls] + (h.acMod || 0);
  const s = { ab: a, m, pb, max: Math.max(1, hp), ac, dc: 8 + pb + P + t, level, crit: 20, half: false };
  const w = (name, n, dice, bonus, x) => Object.assign(s, { strike: Object.assign({ name, n, hit: pb + P + t, dice, bonus: bonus + t, once: '' }, x) });
  const pw = (name, desc, uses, x) => s.power = Object.assign({ name, desc, uses }, x), hl = (name, dice, uses) => s.heal = { name, dice, uses };
  const area = (tb) => { const q = best(tb, level); pw(q[1], q[2] + (q[3] > 1 ? ' to up to ' + q[3] + ' foes' : ' to one foe') + ', half on a save', USES[level - 1], { area: q[3], dice: q[2] + '+' + t }) };
  const rb = level >= 16 ? 4 : level >= 9 ? 3 : 2;
  switch (h.cls) {
    case 'barbarian': w('Greataxe', half, '1d12', P); pw('Rage', 'Strike with +' + rb + ' damage and take half damage until the fight ends', level >= 12 ? 5 : level >= 6 ? 4 : level >= 3 ? 3 : 2, { buff: 'rage', rb }); break;
    case 'fighter': w('Greatsword', level >= 11 ? 3 : half, '2d6', P); s.crit = level >= 15 ? 18 : level >= 3 ? 19 : 20; if (level >= 2) pw('Action Surge', 'Strike, then strike again', 2, { again: 1 }); hl('Second Wind', '1d10+' + level, 2); break;
    case 'paladin': w('Longsword', half, '1d8' + (level >= 11 ? '+1d8' : ''), P + 2); if (level >= 2) pw('Divine Smite', (level >= 9 ? 4 : level >= 5 ? 3 : 2) + 'd8 more on every hit this turn', USES[level - 1], { onhit: (level >= 9 ? 4 : level >= 5 ? 3 : 2) + 'd8' }); hl('Lay on Hands', String(Math.max(5, Math.floor(level * 2.5))), 2); break;
    case 'ranger': w('Longbow', half, '1d8', P, { hit: pb + P + t + (level >= 2 ? 2 : 0), once: level >= 3 ? '1d8' : '' }); if (level >= 2) pw('Hunter\'s Mark', 'Strike with 1d6 more on every hit until the fight ends', USES[level - 1], { buff: 'mark' }); if (level >= 2) hl('Cure Wounds', (level >= 9 ? '3d8' : level >= 5 ? '2d8' : '1d8') + '+' + m.wis, 1); break;
    case 'rogue': w('Shortswords', 2, '1d6', P, { once: Math.ceil(level / 2) + 'd6', off: 1 }); if (level >= 2) pw('Cunning Action', 'Hide, then strike with advantage', USES[level - 1] + 1, { adv: 1 }); break;
    case 'monk': w('Unarmed strikes', half + 1, level >= 11 ? '1d8' : level >= 5 ? '1d6' : '1d4', P); if (level >= 2) pw('Flurry of Blows', 'One more strike' + (level >= 5 ? ', and a hit may stun' : ''), USES[level - 1] + 1, { more: 1, stun: level >= 5 }); if (level >= 6) hl('Wholeness of Body', String(level * 3), 1); break;
    case 'cleric': w('Sacred Flame', 1, T + 'd8', level >= 8 ? P : 0); area(CLE); hl('Healing Word', T + 1 + 'd8+' + (P + 3), USES[level - 1]); break;
    case 'druid': w('Produce Flame', 1, T + 'd8', 0); area(DRU); hl('Healing Word', T + 'd8+' + P, USES[level - 1] - 1); break;
    case 'bard': w('Rapier', 1, '1d8', m.dex, { hit: pb + m.dex + t }); area(BRD); hl('Healing Word', T + 'd8+' + P, USES[level - 1] - 1); break;
    case 'wizard': w('Fire Bolt', 1, T + 'd10', level >= 10 ? P : 0); area(SPELL); break;
    case 'sorcerer': w('Fire Bolt', 1, T + 'd10', level >= 6 ? P : 0); area(SPELL); break;
    case 'warlock': w('Eldritch Blast', T, '1d10', level >= 2 ? P : 0); area(WLK); s.power.uses = level >= 11 ? 6 : 4; break;
    case 'mate': w('Boathook', half, '1d8', P); hl('Patch Up', T + 1 + 'd8+3', 3); break;
  }
  s.save = k => m[k] + (c.sv.includes(k) || (h.cls === 'monk' && level >= 14) ? pb : 0);
  s.known = [...c.sk, ...(RACE[h.race]?.sk || []).filter(k => !c.sk.includes(k))]; s.skill = k => m[SK[k]] + (s.known.includes(k) ? pb * (c.ex || 1) : h.cls === 'bard' && level >= 2 ? Math.floor(pb / 2) : 0);
  s.potion = level >= 15 ? '10d4+20' : level >= 11 ? '8d4+8' : level >= 5 ? '4d4+4' : '2d4+2';
  return s;
}
const init = () => 0;
const BOSS_BASE = l => ({ ac: 12 + Math.round(l * .42), hit: 4 + Math.round(l * .58), dc: 11 + Math.round(l * .48), save: 1 + Math.round(l * .5) });
// Filled by simulated battles: [skirmish foes, foe strength, boss hit points, boss damage per hit] for parties of 1 to 4.
const TUNE = /*TUNE*/[[[2,1,40,4.2],[2,1,45,1.3],[5,1,70,2.9],[7,1,95,3.7]],[[3,1,45,5.4],[2,1,55,3.8],[5,1,90,4],[6,1,115,5.1]],[[3,1,50,7.8],[3,1,65,5.4],[5,1,110,5.9],[7,1,145,6.2]],[[3,1,55,8.7],[4,1,75,6],[6,1,115,6.9],[7,1,150,8.6]],[[4,1,115,11.5],[5,1,140,8.5],[8,1,215,10.5],[8,1.5,280,12.6]],[[3,1,125,13.5],[4,1,135,9.7],[7,1,210,12.2],[8,1.25,295,12.5]],[[4,1,110,14.9],[5,1,140,11.1],[7,1,225,12.5],[8,1.25,320,13]],[[1,1.6,130,14.8],[2,1,150,11.5],[4,1,250,13.6],[5,1,310,16.2]],[[3,1,150,14.3],[4,1,180,11.4],[7,1,290,12.8],[8,1.5,375,15]],[[1,1.25,150,17.5],[2,1,190,13.2],[4,1,305,15.6],[5,1,415,17.5]],[[1,1.6,150,22.9],[1,2,190,17.1],[4,1,310,19.7],[5,1,465,20.9]],[[3,1,150,22],[4,1,195,18.8],[6,1,325,21.2],[8,1,455,24.1]],[[3,1,165,23.9],[4,1,220,18.1],[7,1,350,21.5],[8,1,455,23.6]],[[4,1,170,24],[5,1,205,19.4],[8,1,330,22.9],[8,1.5,465,25.1]],[[1,1.25,175,28.6],[2,1,225,21.4],[4,1,385,24.4],[5,1,530,27.9]],[[3,1,155,30.7],[4,1,245,24],[7,1,355,30],[8,1.5,475,33.4]]]/*END*/;
function bossFor(i, size, over) { const l = i + 1, b = BOSS_BASE(l), t = over || TUNE[i][size - 1]; const avg = t[3], die = avg >= 14 ? 8 : 6, n = Math.max(1, Math.round(avg / 2 / ((die + 1) / 2))); return Object.assign(b, { hp: t[2], n: size + 1, dice: n + 'd' + die + '+' + Math.max(0, Math.round(avg - n * (die + 1) / 2)), avg }) }
// heroes: [{name,cls,hp,uses,healUses,...}]  kind: 'fight' or 'boss'
function start(o) {
  const { heroes, i, kind, story, srd, done, echo } = o, lvl = i + 1, real = heroes.filter(h => h.cls !== 'mate').length, f = { i, kind, round: 1, turn: 0, foes: [], order: [], over: null, exposed: 0, echo: echo || 0, buffs: {}, dodge: {}, down: {}, stun: {}, size: real, done };
  const t = o.tune || TUNE[i][real - 1], ch = story.chapters[i];
  if (kind === 'fight') { const m = srd[ch.fight.foe]; for (let k = 0; k < t[0]; k++) { const hp = Math.max(1, Math.round(m.hp * t[1])); f.foes.push({ id: 'f' + k, name: m.name + (t[0] > 1 ? ' ' + (k + 1) : ''), hp, max: hp, ac: m.ac, atk: m.atk, save: mod(m.ab[1]), mult: t[1] < 1 ? Math.max(.6, t[1]) : 1 }) } }
  else { const b = bossFor(i, real, t); f.foes.push({ id: 'boss', boss: 1, name: ch.boss.name, hp: b.hp, max: b.hp, ac: b.ac, save: b.save, dc: b.dc, atk: [{ name: 'Strike', n: b.n, hit: b.hit, dice: [b.dice] }], mult: 1, sp: ch.boss.sp, avg: b.avg }) }
  const ini = heroes.map((h, k) => ({ k: 'h' + k, v: d(20) + sheet(h, lvl, done).m.dex })).concat(f.foes.map(x => ({ k: x.id, v: d(20) + (x.boss ? 3 : x.save) })));
  f.order = ini.sort((a, b) => b.v - a.v || (a.k < b.k ? -1 : 1)); return f;
}
const cur = f => f.order[f.turn].k;
const check = (f, heroes, ev) => { if (f.over) return; if (f.foes.every(x => x.hp <= 0)) { f.over = 'win'; ev.push({ t: 'over', win: 1 }) } else if (heroes.every(h => h.hp <= 0)) { f.over = 'lose'; ev.push({ t: 'over', win: 0 }) } };
function next(f, heroes) { for (let g = 0; g < 60; g++) { f.turn++; if (f.turn >= f.order.length) { f.turn = 0; f.round++ } const k = cur(f); if (k[0] === 'h') { const h = heroes[+k.slice(1)]; if (h && (h.hp > 0 || !f.down[k] || f.down[k].bad < 3)) return } else if (f.foes.find(x => x.id === k).hp > 0) return } }
function hurtFoe(f, x, n, ev, heroes) { x.hp = Math.max(0, x.hp - n); ev.push({ t: 'dmg', to: x.id, n, hp: x.hp }); if (!x.hp) ev.push({ t: 'fall', who: x.id }); check(f, heroes, ev) }
function hurtHero(f, k, h, n, ev, heroes, lvl) { if (f.buffs[k + 'rage']) n = Math.floor(n / 2); h.hp = Math.max(0, h.hp - n); ev.push({ t: 'dmg', to: k, n, hp: h.hp }); if (!h.hp) { f.down[k] = { ok: 0, bad: 0 }; ev.push({ t: 'fall', who: k }) } check(f, heroes, ev) }
const d20 = (adv) => { const a = d(20), b = d(20); return adv > 0 ? Math.max(a, b) : adv < 0 ? Math.min(a, b) : a };
// One hero action. what: strike, power, heal, potion, dodge, weak, save
function act(f, heroes, what, target, story) {
  const k = cur(f), hi = +k.slice(1), h = heroes[hi], lvl = f.i + 1, s = sheet(h, lvl, f.done), ev = []; f.dodge[k] = 0;
  const foe = () => f.foes.find(x => x.id === target && x.hp > 0) || f.foes.find(x => x.hp > 0);
  const strike = (n, o) => { let once = s.strike.once; for (let q = 0; q < n; q++) { const x = foe(); if (!x || f.over) break; let r = d20((o.adv ? 1 : 0)); let tot = r + s.strike.hit, ac = x.ac - (x.boss ? f.exposed : 0), hit = r === 20 || (r !== 1 && tot >= ac), re = 0; if (!hit && f.echo > 0 && o.first && q === 0 && r < 8 && o.auto) { f.echo--; r = d(20); tot = r + s.strike.hit; hit = r === 20 || (r !== 1 && tot >= ac); re = 1 } const crit = r >= s.crit; ev.push({ t: 'atk', by: k, to: x.id, r, tot, ac, hit: hit || crit, crit, name: s.strike.name, re }); if (hit || crit) { let n2 = roll(s.strike.dice, crit) + (s.strike.off && q === 1 ? 0 : s.strike.bonus); if (once) { n2 += roll(once, crit); once = '' } if (f.buffs[k + 'rage']) n2 += s.power.rb; if (f.buffs[k + 'mark']) n2 += roll('1d6', crit); if (o.onhit) n2 += roll(o.onhit, crit); if (o.stun && !f.stun[x.id] && !x.boss && d(20) + x.save < s.dc) { f.stun[x.id] = 1; ev.push({ t: 'note', to: x.id, s: 'Stunned' }) } hurtFoe(f, x, n2, ev, heroes) } } };
  if (what === 'save') { const r = d(20), z = f.down[k]; if (r === 20) { h.hp = 1; delete f.down[k]; ev.push({ t: 'heal', to: k, n: 1, hp: 1, r, s: 'is back on their feet' }) } else { if (r >= 10) z.ok++; else z.bad += r === 1 ? 2 : 1; ev.push({ t: 'death', who: k, r, ok: z.ok, bad: z.bad }); if (z.ok >= 3) { h.hp = 1; delete f.down[k]; ev.push({ t: 'heal', to: k, n: 1, hp: 1, s: 'comes round' }) } } }
  else if (what === 'strike') strike(s.strike.n, { first: 1, auto: 1 });
  else if (what === 'power') { h.pu = (h.pu || 0) + 1; const p = s.power; ev.push({ t: 'cast', by: k, name: p.name, area: p.area }); if (p.area) { const first = foe(), list = [first, ...f.foes.filter(x => x.hp > 0 && x !== first)].slice(0, p.area), dm = roll(p.dice); for (const x of list) { const r = d(20), ok = r + x.save >= s.dc; hurtFoe(f, x, ok ? Math.floor(dm / 2) : dm, ev, heroes) } } else { if (p.buff) f.buffs[k + p.buff] = 1; strike(s.strike.n + (p.more || 0), { adv: p.adv, onhit: p.onhit, stun: p.stun }); if (p.again && !f.over) strike(s.strike.n, {}) } }
  else if (what === 'heal' || what === 'potion') { const tk = target && target[0] === 'h' ? target : k, th = heroes[+tk.slice(1)], n = roll(what === 'heal' ? s.heal.dice : s.potion); if (what === 'heal') h.hu = (h.hu || 0) + 1; else f.usedPotion = 1; const mx = sheet(th, lvl, f.done).max; const g = Math.min(n, mx - th.hp); th.hp += g; delete f.down[tk]; ev.push({ t: 'heal', by: k, to: tk, n: g, hp: th.hp, s: what === 'heal' ? s.heal.name : 'Healing potion' }); if (what === 'heal' && ['cleric','druid','bard'].includes(h.cls)) strike(1, {}) }
  else if (what === 'dodge') { f.dodge[k] = 1; ev.push({ t: 'note', to: k, s: 'Dodging' }) }
  else if (what === 'weak') { const w = story.chapters[f.i].boss.weak, r = d20(0), tot = r + s.skill(w[0]), dc = 10 + Math.round(lvl * .5), ok = tot >= dc; ev.push({ t: 'check', by: k, r, tot, dc, ok, skill: w[0] }); if (ok) { f.exposed = Math.min(4, f.exposed + 2); f.stun.boss = 1; ev.push({ t: 'note', to: 'boss', s: 'Exposed: easier to hit, and loses a turn' }) } }
  if (!f.over) next(f, heroes); return ev;
}
function foeTurn(f, heroes) {
  const x = f.foes.find(y => y.id === cur(f)), ev = [], lvl = f.i + 1, up = () => heroes.map((h, i) => ['h' + i, h]).filter(z => z[1].hp > 0);
  if (f.stun[x.id]) { f.stun[x.id] = 0; ev.push({ t: 'note', to: x.id, s: 'Loses its turn' }); next(f, heroes); return ev }
  if (x.boss && f.round % 3 === 2) { ev.push({ t: 'cast', by: x.id, name: x.sp[0], area: 9, kind: x.sp[2] }); for (const [k, h] of up()) { if (f.over) break; const s = sheet(h, lvl, f.done), r = d(20), sv = s.save(x.sp[1].toLowerCase()), ok = r + sv + (f.dodge[k] ? 2 : 0) >= x.dc, n = Math.round(x.avg * (1.3 + rnd() * .5)); ev.push({ t: 'sv', who: k, r, tot: r + sv, dc: x.dc, ok }); hurtHero(f, k, h, ok ? Math.floor(n / 2) : n, ev, heroes, lvl) } }
  else for (const a of x.atk) for (let q = 0; q < a.n; q++) { const u = up(); if (!u.length || f.over) break; const [k, h] = u[Math.floor(rnd() * u.length)], s = sheet(h, lvl, f.done), r = d20(f.dodge[k] ? -1 : 0), crit = r === 20, hit = crit || (r !== 1 && r + a.hit >= s.ac); ev.push({ t: 'atk', by: x.id, to: k, r, tot: r + a.hit, ac: s.ac, hit, crit, name: a.name }); if (hit) { let n = 0; for (const z of a.dice) n += roll(z, crit); n = Math.max(1, Math.round(n * x.mult)); if (h.cls === 'rogue' && lvl >= 5 && f.buffs[k + 'ud'] !== f.round) { f.buffs[k + 'ud'] = f.round; n = Math.floor(n / 2) } hurtHero(f, k, h, n, ev, heroes, lvl) } }
  if (!f.over) next(f, heroes); return ev;
}
const RACE = { human: { n: 'Human', sk: [] }, elf: { n: 'Elf', sk: ['Perception'] }, orc: { n: 'Half-orc', sk: ['Intimidation'] } }; // SRD 5.1: Keen Senses, Menacing
const R = { SK, AB, CLS, RACE, FEAT, mod, prof, d, roll, tuned, sheet, start, cur, act, foeTurn, next, bossFor, TUNE, USES, seed: s => { if (s == null) rnd = Math.random; else { let a = s >>> 0; rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } } } };
if (typeof module !== 'undefined') module.exports = R; else root.RULES = R;
})(typeof window !== 'undefined' ? window : this);
