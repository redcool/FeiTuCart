// 程序化模型配方解释器。职责单一：把 JSON 配方变成 THREE.Group。
// 与外部资产管线并列：有 GLB 用 GLB，没有就按配方生成，两种方式产出可直接互换。
import * as THREE from '../../vendor/three/three.module.js';

// 材质按参数签名缓存，同配方多次实例化只建一份材质。
const materialCache = new Map();

function resolveMaterial(definition) {
  const signature = JSON.stringify(definition ?? {});
  const cached = materialCache.get(signature);
  if (cached) return cached;

  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(definition?.color ?? '#9aa4ae'),
    roughness: Number.isFinite(definition?.roughness) ? definition.roughness : 0.5,
    metalness: Number.isFinite(definition?.metalness) ? definition.metalness : 0.2,
  });

  if (definition?.emissive) {
    material.emissive = new THREE.Color(definition.emissive);
    material.emissiveIntensity = Number.isFinite(definition.emissiveIntensity)
      ? definition.emissiveIntensity
      : 1;
  }

  materialCache.set(signature, material);
  return material;
}

// 几何体同样缓存：形状与尺寸相同就复用。
const geometryCache = new Map();

function resolveGeometry(part) {
  const signature = JSON.stringify([part.shape, part.size, part.radius, part.tube, part.height, part.segments]);
  const cached = geometryCache.get(signature);
  if (cached) return cached;

  let geometry;
  switch (part.shape) {
    case 'box':
      geometry = new THREE.BoxGeometry(...(part.size ?? [1, 1, 1]));
      break;
    case 'cylinder':
      geometry = new THREE.CylinderGeometry(
        part.radius ?? 0.5,
        part.radiusTop ?? part.radius ?? 0.5,
        part.height ?? 1,
        part.segments ?? 16,
      );
      break;
    case 'cone':
      geometry = new THREE.ConeGeometry(part.radius ?? 0.5, part.height ?? 1, part.segments ?? 16);
      break;
    case 'torus':
      geometry = new THREE.TorusGeometry(part.radius ?? 0.5, part.tube ?? 0.1, 8, part.segments ?? 20);
      break;
    case 'sphere':
      geometry = new THREE.SphereGeometry(part.radius ?? 0.5, part.segments ?? 16, (part.segments ?? 16) / 2);
      break;
    default:
      throw new Error(`配方里有未知形状：${part.shape}`);
  }

  geometryCache.set(signature, geometry);
  return geometry;
}

/**
 * 按配方生成模型。
 * @param {object} recipe 形如 { parts: [{ shape, size, position, rotation, material }] }
 * @returns {THREE.Group}
 */
export function buildFromRecipe(recipe) {
  const group = new THREE.Group();
  const parts = Array.isArray(recipe?.parts) ? recipe.parts : [];

  for (const part of parts) {
    const mesh = new THREE.Mesh(resolveGeometry(part), resolveMaterial(part.material));
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    if (Array.isArray(part.position)) mesh.position.fromArray(part.position);
    if (Array.isArray(part.rotation)) mesh.rotation.fromArray(part.rotation);
    if (Array.isArray(part.scale)) mesh.scale.fromArray(part.scale);
    group.add(mesh);
  }

  return group;
}

/** 配方是否存在且至少有一个零件，避免空配方产出空模型。 */
export function isUsableRecipe(recipe) {
  return Boolean(recipe) && Array.isArray(recipe.parts) && recipe.parts.length > 0;
}
