// Isolated localhost fixture. Never import into the production entry.
import '../../src/style.css';

import { createRoot } from 'react-dom/client';

import { TECHNOLOGIES, type TechnologyId } from '../../src/data/technologies';
import { createClassicGame, UNITS, type UnitType } from '../../src/game/engine';
import { emptyKnowledge, refreshKnowledge } from '../../src/game/visibility';
import { SAVE_KEY } from '../../src/persistence/save';
import { App } from '../../src/ui/App';

const s = createClassicGame();
s.cities = s.cities.slice(0, 3);
s.cities[0].tile = '0,2';
s.cities[1].tile = '8,0';
s.cities[2].tile = '2,-2';
s.cities[2].fort = 0;
for (const t of s.tiles) {
  t.terrain = 'grass';
  t.height = 0.22;
}
s.units = (
  [
    { id: 'tester', type: 'swordsman', tile: '0,0', owner: 'player' },
    { id: 'foe', type: 'spear', tile: '2,0', owner: 'enemy' },
    { id: 'scout', type: 'scout', tile: '-2,0', owner: 'player' },
  ] as const
).map((u) => ({
  ...u,
  hp: UNITS[u.type as UnitType].hp,
  moves: UNITS[u.type as UnitType].moves,
  acted: false,
  moved: false,
  retaliated: false,
  activeLastTurn: false,
}));
// ?scene=cities: one town per faction (levels 1–3, garrisons, a damaged wall) to inspect city art.
if (new URLSearchParams(location.search).get('scene') === 'cities') {
  s.factions = ['player', 'enemy', 'enemy2', 'enemy3'];
  s.settings = { ...s.settings, map: 'random', aiCount: 3 };
  const owners = ['player', 'enemy', 'enemy2', 'enemy3', null] as const;
  s.cities = owners.map((owner, i) => ({
    ...s.cities[0],
    id: `c${i + 1}`,
    name: ['Hải Vân', 'Hỏa Sơn', 'Ngọc Lâm', 'Kim Sa', 'Làng Trống'][i],
    tile: ['0,0', '2,0', '0,2', '2,2', '-2,2'][i],
    owner,
    level: [1, 2, 3, 2, 1][i],
    fort: [20, 13, 40, 25, 0][i],
    buildings: i === 2 ? ['wall'] : [],
    job: null,
    stability: 0,
  }));
  const garrison: [string, UnitType, string][] = [
    ['g1', 'swordsman', 'player'],
    ['g2', 'spear', 'enemy'],
    ['g3', 'knight', 'enemy2'],
  ];
  s.units = garrison.map(([id, type, owner], i) => ({
    id,
    type,
    owner: owner as 'player',
    tile: s.cities[i].tile,
    hp: UNITS[type].hp,
    moves: UNITS[type].moves,
    acted: false,
    moved: false,
    retaliated: false,
    activeLastTurn: false,
  }));
  s.units.push({ ...s.units[0], id: 'g4', type: 'archer', tile: '1,1', hp: 9, moves: 2 });
}
// ?tech=a,b learns only those (plus the root) to inspect a mid-game research tree.
const learned = new URLSearchParams(location.search).get('tech');
s.technologies.player =
  learned === null
    ? (Object.keys(TECHNOLOGIES) as TechnologyId[])
    : (['tribe', ...learned.split(',').filter(Boolean)] as TechnologyId[]);
s.resources.player = { gold: 200, food: 200, wood: 200, stone: 200 };
for (const f of s.factions) s.knowledge[f] = emptyKnowledge();
refreshKnowledge(s);
// This explicit test page resets its origin's test save; use port 3012, never the user's 3010 origin.
if (location.port !== '3012') throw new Error('Fixture chỉ chạy trên cổng kiểm thử 3012.');
localStorage.setItem(SAVE_KEY, JSON.stringify(s));
createRoot(document.getElementById('root')!).render(<App />);
