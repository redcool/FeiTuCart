// 本地分屏布局的纯计算模块：不依赖 DOM / Three.js，可在 Node 里直接测试。
// 坐标约定：x / y / width / height 为 CSS 像素、左上原点；glViewport 为 WebGL 左下原点（y 自底向顶）。
// 支持 1P（全屏）/ 2P（横屏左右、竖屏上下）/ 3P（2×2 前三格 + 第 4 格小地图与排名）/ 4P（2×2）。

export const PLAYER_COUNT_OPTIONS = Object.freeze([1, 2, 3, 4]);

const DESIGN_ASPECT = 16 / 9;
const FOV_SCALE_MIN = 0.9;
const FOV_SCALE_MAX = 1.15;

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

/** 把 total 像素分为 count 段，段间留 gap 像素；余数按段号从前往后各补 1 像素，保证严丝合缝。 */
function splitRange(total, count, gap) {
  const usable = Math.max(1, total - gap * (count - 1));
  const base = Math.floor(usable / count);
  const remainder = usable - base * count;
  const parts = [];
  let cursor = 0;
  for (let i = 0; i < count; i += 1) {
    const size = Math.max(1, base + (i < remainder ? 1 : 0));
    parts.push({ start: cursor, size });
    cursor += size + gap;
  }
  return parts;
}

/**
 * 视口变窄（分屏格）时按“设计宽高比”补偿垂直视场角，避免横向视野过窄造成鱼缸感。
 * 比设计更宽的视口不补偿（保持 1）；补偿范围夹在 0.9~1.15，防止畸变。
 */
export function computeViewFovScale(viewAspect, designAspect = DESIGN_ASPECT) {
  if (!Number.isFinite(viewAspect) || viewAspect <= 0) return 1;
  if (!Number.isFinite(designAspect) || designAspect <= 0) return 1;
  if (viewAspect >= designAspect) return 1;
  return clamp(Math.sqrt(designAspect / viewAspect), FOV_SCALE_MIN, FOV_SCALE_MAX);
}

/**
 * 计算分屏布局。
 * @param {object} options
 * @param {number} options.width  画布 CSS 宽度（不是物理像素）
 * @param {number} options.height 画布 CSS 高度
 * @param {number} [options.players=1] 本地玩家数 1~4
 * @param {number} [options.designAspect=16/9]
 * @param {number} [options.gap=2] 分屏格之间的像素间隙
 * @returns {{width:number,height:number,players:number,columns:number,rows:number,gap:number,cells:Array,playerCells:Array,infoCell:object|null}}
 */
export function computeSplitScreenLayout({ width, height, players = 1, designAspect = DESIGN_ASPECT, gap = 2 } = {}) {
  const screenWidth = Math.max(1, Math.round(Number(width) || 1));
  const screenHeight = Math.max(1, Math.round(Number(height) || 1));
  const count = clamp(Math.round(Number(players) || 1), 1, 4);
  const safeGap = clamp(Math.round(Number(gap) || 0), 0, 24);

  let columns = 1;
  let rows = 1;
  if (count === 2) {
    if (screenWidth >= screenHeight) columns = 2;
    else rows = 2;
  } else if (count >= 3) {
    columns = 2;
    rows = 2;
  }

  const columnRanges = splitRange(screenWidth, columns, safeGap);
  const rowRanges = splitRange(screenHeight, rows, safeGap);
  const cells = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const column = columnRanges[col];
      const rowRange = rowRanges[row];
      const aspect = column.size / Math.max(1, rowRange.size);
      cells.push({
        index: cells.length,
        x: column.start,
        y: rowRange.start,
        width: column.size,
        height: rowRange.size,
        aspect,
        fovScale: computeViewFovScale(aspect, designAspect),
        glViewport: {
          x: column.start,
          y: screenHeight - (rowRange.start + rowRange.size),
          width: column.size,
          height: rowRange.size,
        },
      });
    }
  }

  const playerCells = cells.slice(0, count);
  // 3P 时 2×2 的右下格不渲染玩家相机，交给 HUD 画实时小地图与排名榜。
  const infoCell = count === 3 ? cells[3] : null;
  return {
    width: screenWidth,
    height: screenHeight,
    players: count,
    columns,
    rows,
    gap: safeGap,
    cells,
    playerCells,
    infoCell,
  };
}
