// 把 content/data/*.json 生成为 engine/src/generated/*.js。
// 目的：数值与关卡只维护在 content/data 里，引擎不写死数字，改完跑一次本脚本即可。
// 用法：node tools/build-data.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const dataDirectory = path.join(projectRoot, 'content', 'data');
const outputDirectory = path.join(projectRoot, 'engine', 'src', 'generated');

async function readJson(name) {
  const text = await readFile(path.join(dataDirectory, name), 'utf8');
  return JSON.parse(text);
}

// 关卡形状 = 基础环线 × 缩放 + 双向正弦扰动。
// 在构建期算好坐标，运行期只负责画。
function resolveControlPoints(basePoints, level) {
  const { scale, warp } = level;
  return basePoints.map(([x, z]) => {
    const scaledX = x * scale;
    const scaledZ = z * scale;
    const offsetX = warp.amplitude
      ? Math.sin((scaledZ / 90) * warp.frequency + warp.phase) * warp.amplitude
      : 0;
    const offsetZ = warp.amplitude
      ? Math.cos((scaledX / 90) * warp.frequency + warp.phase) * warp.amplitude
      : 0;
    return [Number((scaledX + offsetX).toFixed(3)), Number((scaledZ + offsetZ).toFixed(3))];
  });
}

const banner = '// 本文件由 tools/build-data.mjs 从 content/data/*.json 生成，请勿手改。\n';

async function buildTuning() {
  const tuning = await readJson('tuning.json');
  const body = [
    banner,
    `export const GAME_TUNING = ${JSON.stringify(tuning, null, 2)};`,
    '',
    'export const RACE_RULES = GAME_TUNING.race;',
    'export const VEHICLE_PROFILES = GAME_TUNING.vehicle;',
    'export const ACTIVE_VEHICLE_ID = GAME_TUNING.activeVehicleId;',
    'export const LASER_TUNING = GAME_TUNING.laser;',
    'export const PICKUP_RULES = GAME_TUNING.pickup;',
    'export const ENEMY_TUNING = GAME_TUNING.enemies;',
    'export const PURSUER_RULES = GAME_TUNING.pursuer;',
    '',
  ].join('\n');
  await writeFile(path.join(outputDirectory, 'GameTuning.js'), body, 'utf8');
  return tuning;
}

async function buildLevels() {
  const catalog = await readJson('levels.json');
  const levels = catalog.levels.map(level => ({
    ...level,
    controlPoints: resolveControlPoints(catalog.trackBase, level),
  }));
  const body = [
    banner,
    `export const LEVEL_CATALOG = ${JSON.stringify(levels, null, 2)};`,
    '',
    'export const LEVEL_COUNT = LEVEL_CATALOG.length;',
    '',
    'export function findLevelById(levelId) {',
    '  return LEVEL_CATALOG.find(level => level.id === levelId) ?? LEVEL_CATALOG[0];',
    '}',
    '',
    'export function findLevelByIndex(index) {',
    '  return LEVEL_CATALOG[index] ?? LEVEL_CATALOG[0];',
    '}',
    '',
  ].join('\n');
  await writeFile(path.join(outputDirectory, 'LevelCatalog.js'), body, 'utf8');
  return levels;
}

// 程序化模型配方：把 content/data/procedural-models.json 生成为运行时模块。
// 配方是数据，解释器是 engine/src/assets/procedural-recipe.js。
async function buildProceduralRecipes() {
  const catalog = await readJson('procedural-models.json');
  const body = [
    banner,
    `export const PROCEDURAL_MODELS = ${JSON.stringify(catalog.models, null, 2)};`,
    '',
    '/** 按道具 id 取配方；没有则返回 null，由调用方回退到代码构建。 */',
    'export function findProceduralModel(modelId) {',
    '  return PROCEDURAL_MODELS[modelId] ?? null;',
    '}',
    '',
  ].join('\n');
  await writeFile(path.join(outputDirectory, 'ProceduralRecipes.js'), body, 'utf8');
  return catalog;
}

await mkdir(outputDirectory, { recursive: true });
const tuning = await buildTuning();
const levels = await buildLevels();
const recipes = await buildProceduralRecipes();
console.log(`已生成 GameTuning.js（版本 ${tuning.version}）`);
console.log(`已生成 LevelCatalog.js（${levels.length} 个关卡）`);
console.log(`已生成 ProceduralRecipes.js（${Object.keys(recipes.models).length} 个程序化模型配方，版本 ${recipes.version}）`);
