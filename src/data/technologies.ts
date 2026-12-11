import type { Resource } from '../game/engine';
import { BALANCE } from './balance';

/** `origin` holds only the shared root every faction starts with; the six branches grow from it. */
export const BRANCHES = {
  origin: 'Khởi đầu',
  economy: 'Kinh tế',
  ranged: 'Gỗ & cung',
  infantry: 'Mỏ & bộ binh',
  cavalry: 'Ngựa & kỵ binh',
  siege: 'Đá & công thành',
  naval: 'Hàng hải',
} as const;
export type Branch = keyof typeof BRANCHES;
/** The root technology: known from the first turn, parent of every branch. */
export const ROOT_TECHNOLOGY = 'tribe';
// One connected tree (docs/technology.md): every node has exactly one prerequisite in its own
// branch (the tier-1 nodes hang off the root), its tier equals its depth, and each node opens
// something the player can use at once — a unit, building, improvement or action.
const rows = [
  ['tribe', 'O0', 'Bộ lạc', 'origin', 0, [], 'Khởi đầu: lính chùy, nông trại và làm ruộng.'],
  // Kinh tế
  [
    'commerce',
    'E1',
    'Thương mại',
    'economy',
    1,
    ['tribe'],
    'Mở chợ (+4 vàng, thưởng theo thành nối đường) và làm đường: đi đường tốn 0.5 bước/ô.',
  ],
  [
    'advanced_agriculture',
    'E2',
    'Thâm canh',
    'economy',
    2,
    ['commerce'],
    'Mở kho lương (+1 lương, bỏ 1 lương duy trì thành) và ruộng thâm canh; giảm 20% lương nâng thành.',
  ],
  [
    'irrigation',
    'E3',
    'Thủy lợi',
    'economy',
    3,
    ['advanced_agriculture'],
    'Mở mạng tưới: ruộng tưới được thưởng theo ruộng kề, tối đa +3 lương/ô.',
  ],
  // Gỗ & cung
  [
    'basic_woodworking',
    'R1',
    'Nghề gỗ',
    'ranged',
    1,
    ['tribe'],
    '+1 gỗ/làng; mở xưởng gỗ, khai thác rừng (+4 gỗ/ô) và trồng rừng.',
  ],
  ['archery', 'R2', 'Cung thuật', 'ranged', 2, ['basic_woodworking'], 'Mở cung thủ tầm 2 ô.'],
  [
    'rangers',
    'R3',
    'Kiểm lâm',
    'ranged',
    3,
    ['archery'],
    'Mở kiểm lâm đi rừng nhanh, bắn rồi dùng bước còn lại để rút.',
  ],
  [
    'crossbows',
    'R4',
    'Nỏ',
    'ranged',
    3,
    ['archery'],
    'Mở xưởng cơ khí (+2 gỗ) và lính nỏ xuyên 2 giáp; nỏ được Ngắm bắn: bỏ bước đi để xuyên thêm 2 giáp.',
  ],
  // Mỏ & bộ binh
  ['mining', 'I1', 'Khai khoáng', 'infantry', 1, ['tribe'], 'Xây mỏ trên đồi: +3 đá/ô.'],
  [
    'basic_metalworking',
    'I2',
    'Luyện kim',
    'infantry',
    2,
    ['mining'],
    'Mở lò rèn, lính khiên (Giữ trận chống tên) và lính giáo chống kỵ binh.',
  ],
  [
    'ironworking',
    'I3',
    'Rèn sắt',
    'infantry',
    3,
    ['basic_metalworking'],
    'Mở kiếm binh và thương binh dài (Dựng thương chặn xung phong) tại lò rèn.',
  ],
  [
    'steel',
    'I4',
    'Luyện thép',
    'infantry',
    4,
    ['ironworking'],
    'Mở bộ binh giáp nặng giữ tuyến, tuyển tại lò rèn.',
  ],
  // Ngựa & kỵ binh
  ['recon', 'C1', 'Trinh sát', 'cavalry', 1, ['tribe'], 'Mở trinh sát bộ: 3 bước, tầm nhìn 4 ô.'],
  [
    'horses',
    'C2',
    'Thuần ngựa',
    'cavalry',
    2,
    ['recon'],
    'Mở chuồng ngựa, kỵ binh nhẹ vòng sườn và đồng cỏ (+3 lương/ô).',
  ],
  [
    'mounted_archery',
    'C3',
    'Kỵ xạ',
    'cavalry',
    3,
    ['horses'],
    'Mở cung kỵ: bắn rồi rút bằng bước còn lại.',
  ],
  [
    'knights',
    'C4',
    'Kỵ sĩ',
    'cavalry',
    3,
    ['horses'],
    'Mở kỵ sĩ xung phong khi chạy đủ 2 ô đất trống.',
  ],
  [
    'heavy_cavalry',
    'C5',
    'Thiết kỵ',
    'cavalry',
    4,
    ['knights'],
    'Mở kỵ sĩ giáp nặng và Paladin (dùng hành động và 3 lương để cứu chữa đồng minh).',
  ],
  // Đá & công thành
  [
    'stoneworking',
    'S1',
    'Xây đá',
    'siege',
    1,
    ['tribe'],
    'Mở mỏ đá (+5 đá/ô) và tường thành: tối đa công sự +20.',
  ],
  [
    'siege',
    'S2',
    'Công thành',
    'siege',
    2,
    ['stoneworking'],
    'Mở xưởng công thành, máy bắn đá (phá 6 công sự/đòn) và ballista chống giáp.',
  ],
  [
    'towers',
    'S3',
    'Tháp canh',
    'siege',
    3,
    ['siege'],
    'Tháp có tầm nhìn 3; tự bắn một địch đang thấy ở đầu lượt, tốn 1 vàng duy trì.',
  ],
  [
    'trebuchets',
    'S4',
    'Trebuchet',
    'siege',
    3,
    ['siege'],
    'Mở trebuchet tầm 4 và công binh (sửa máy/thành, làm cầu); máy được triển khai để tăng tầm.',
  ],
  // Hàng hải
  [
    'naval',
    'N1',
    'Hàng hải',
    'naval',
    1,
    ['tribe'],
    'Mở cảng, thuyền trinh sát ven bờ và tàu vận tải 6 chỗ.',
  ],
  [
    'sailing',
    'N2',
    'Đi biển',
    'naval',
    2,
    ['naval'],
    'Tàu được đi xa bờ; mở chiến hạm tầm 2 tuyển tại cảng.',
  ],
  [
    'heavy_warships',
    'N3',
    'Chiến hạm nặng',
    'naval',
    3,
    ['sailing'],
    'Mở chiến hạm ballista tầm 3; đổ bộ không còn bị −1 giáp.',
  ],
] as const;
export type TechnologyId = (typeof rows)[number][0];
export type Technology = {
  id: TechnologyId;
  code: string;
  name: string;
  branch: Branch;
  tier: number;
  requires: TechnologyId[];
  cost: Resource;
  turns: number;
  effect: string;
};
export const TECHNOLOGIES = Object.fromEntries(
  rows.map(([id, code, name, branch, tier, requires, effect]) => [
    id,
    {
      id,
      code,
      name,
      branch,
      tier,
      requires: [...requires],
      cost: {
        gold: BALANCE.technologyGold[tier],
        food: 0,
        wood: tier >= 2 && ['siege', 'naval'].includes(branch) ? BALANCE.advancedResearchWood : 0,
        stone: 0,
      },
      turns: BALANCE.technologyTurns[tier],
      effect,
    },
  ])
) as Record<TechnologyId, Technology>;
export { RECRUITABLE_UNITS, UNIT_TECH } from './units';

/** Why each node sits where it does; every branch starts from the shared root. */
export const TECHNOLOGY_LOGIC: Record<TechnologyId, string> = {
  tribe: 'Gốc chung của cả cây: mọi phe biết từ lượt đầu.',
  commerce: 'Trao đổi hàng hóa và đường sá là bước đầu của kinh tế.',
  advanced_agriculture: 'Có chợ và đường mới đủ nhu cầu tích trữ và thâm canh.',
  irrigation: 'Mạng tưới nâng tiếp ruộng thâm canh.',
  basic_woodworking: 'Nghề gỗ là nền của cung, nỏ và cơ khí.',
  archery: 'Cung làm từ gỗ.',
  rangers: 'Cung thủ giỏi đi rừng trở thành kiểm lâm.',
  crossbows: 'Nỏ là cung lắp cơ cấu gỗ chính xác.',
  mining: 'Khai khoáng cung cấp quặng cho luyện kim.',
  basic_metalworking: 'Mũi giáo và khung khiên cần kim loại.',
  ironworking: 'Kiếm và thương dài cần sắt rèn tốt.',
  steel: 'Giáp nặng cần thép.',
  recon: 'Trinh sát tìm đồng cỏ và đàn ngựa.',
  horses: 'Thuần ngựa mở kỵ binh nhẹ.',
  mounted_archery: 'Kỵ binh nhẹ học bắn trên lưng ngựa.',
  knights: 'Kỵ binh nhẹ được huấn luyện xung phong.',
  heavy_cavalry: 'Kỵ sĩ tinh nhuệ mặc giáp nặng.',
  stoneworking: 'Đá là vật liệu của tường thành và máy công thành.',
  siege: 'Máy công thành phát triển từ kỹ thuật xây đá.',
  towers: 'Tháp canh dựng trên kỹ thuật công thành.',
  trebuchets: 'Trebuchet là máy bắn đá cỡ lớn, cần công binh và triển khai.',
  naval: 'Đóng thuyền ven bờ.',
  sailing: 'Thân tàu và buồm tốt hơn để ra khơi.',
  heavy_warships: 'Lắp ballista lên chiến hạm.',
};
