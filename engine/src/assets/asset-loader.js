// 外部模型加载器。职责单一：按清单预加载 GLB、缓存、按名取用克隆实例。
// 任何一步失败都只记录、不抛错——调用方拿到 null 后自行回退到程序化模型。
import * as THREE from '../../vendor/three/three.module.js';
import { GLTFLoader } from '../../vendor/jsm/loaders/GLTFLoader.js';
import { ASSET_MANIFEST } from './asset-manifest.js';

const loadedModels = new Map();
// 共用图集缓存：导出器剥离了内嵌贴图，运行期按清单声明的图集统一贴回来。
const loadedAtlases = new Map();

async function loadAtlasOnce(atlasPath) {
  if (loadedAtlases.has(atlasPath)) return loadedAtlases.get(atlasPath);
  const texture = await new THREE.TextureLoader().loadAsync(atlasPath);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false; // glTF 的 UV 原点在左上，纹理不能翻转
  texture.needsUpdate = true;
  loadedAtlases.set(atlasPath, texture);
  return texture;
}

/** 给占位材质贴回共用图集，同时保留原有 UV。 */
function applyAtlas(object, atlasTexture) {
  object.traverse(child => {
    if (!child.isMesh) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (!material || material.map) continue;
      material.map = atlasTexture;
      material.color?.setHex(0xffffff);
      material.needsUpdate = true;
    }
  });
}
const loadedFailures = new Map();
let preloadPromise = null;

/** 统一处理阴影与包围盒：外部模型尺寸不一，按目标高度归一到统一尺度。 */
function normalizeModel(object, targetHeight) {
  object.traverse(child => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = false;
    // 外部模型常带切线等冗余属性，统一材质侧面避免单面剔除导致的空洞。
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (!material) continue;
      material.side = THREE.FrontSide;
    }
  });

  if (!Number.isFinite(targetHeight) || targetHeight <= 0) return object;

  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const currentHeight = size.y;
  if (!(currentHeight > 0)) return object;

  const scale = targetHeight / currentHeight;
  object.scale.setScalar(scale);

  // 归一到统一高度后，把底面挪到 y=0，摆放时只关心平面位置。
  const scaledBounds = new THREE.Box3().setFromObject(object);
  object.position.y -= scaledBounds.min.y;
  return object;
}

/**
 * 预加载清单里的全部模型。重复调用返回同一个 Promise。
 * @param {string[]} [names] 只加载指定名字，省略则加载清单全部
 * @returns {Promise<{loaded: string[], failed: {name: string, error: string}[]}>}
 */
export function preloadModels(names) {
  if (preloadPromise) return preloadPromise;

  const requestedNames = Array.isArray(names) && names.length > 0 ? names : Object.keys(ASSET_MANIFEST);
  const loader = new GLTFLoader();

  preloadPromise = (async () => {
    const loaded = [];
    const failed = [];

    await Promise.all(requestedNames.map(async name => {
      const entry = ASSET_MANIFEST[name];
      if (!entry) {
        failed.push({ name, error: '清单中没有该条目' });
        return;
      }
      try {
        const gltf = await loader.loadAsync(entry.file);
        const scene = gltf.scene ?? gltf.scenes?.[0];
        if (!scene) throw new Error('GLB 中没有场景');
        normalizeModel(scene, entry.targetHeight);
        // 有图集就贴图；贴图失败不影响模型可用，退回占位材质。
        if (entry.atlas) {
          try {
            applyAtlas(scene, await loadAtlasOnce(entry.atlas));
          } catch (atlasError) {
            console.warn('[assets] 图集加载失败', entry.atlas, atlasError?.message);
          }
        }
        // 外部模型名可能为空或重复，统一用清单名，便于调试与探针识别。
        scene.name = name;
        loadedModels.set(name, scene);
        loaded.push(name);
      } catch (error) {
        loadedFailures.set(name, String(error?.message ?? error));
        failed.push({ name, error: String(error?.message ?? error) });
      }
    }));

    return { loaded, failed };
  })();

  return preloadPromise;
}

/** 取一个可安全修改的克隆实例；未加载成功则返回 null。 */
export function getModel(name) {
  const cached = loadedModels.get(name);
  if (!cached) return null;
  const clone = cached.clone(true);
  clone.name = name;
  return clone;
}

/** 是否已成功加载。 */
export function isModelLoaded(name) {
  return loadedModels.has(name);
}

/** 探针用：汇报加载结果，便于在无头环境确认资产管线是否生效。 */
export function describeAssetState() {
  return {
    loaded: [...loadedModels.keys()],
    failed: [...loadedFailures.entries()].map(([name, error]) => ({ name, error })),
    atlases: [...loadedAtlases.keys()],
  };
}
