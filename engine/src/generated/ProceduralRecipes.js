// 本文件由 tools/build-data.mjs 从 content/data/*.json 生成，请勿手改。

export const PROCEDURAL_MODELS = {
  "bomb_box": {
    "targetHeight": 1,
    "notesZh": "废土自制炸弹盒：铁皮箱体 + 上下两道警示带 + 顶部引信。",
    "parts": [
      {
        "shape": "box",
        "size": [
          0.9,
          0.9,
          0.9
        ],
        "position": [
          0,
          0.46,
          0
        ],
        "material": {
          "color": "#2f343c",
          "roughness": 0.55,
          "metalness": 0.35
        }
      },
      {
        "shape": "box",
        "size": [
          0.94,
          0.12,
          0.94
        ],
        "position": [
          0,
          0.62,
          0
        ],
        "material": {
          "color": "#ffb454",
          "roughness": 0.45,
          "metalness": 0.2
        }
      },
      {
        "shape": "box",
        "size": [
          0.94,
          0.12,
          0.94
        ],
        "position": [
          0,
          0.3,
          0
        ],
        "material": {
          "color": "#ffb454",
          "roughness": 0.45,
          "metalness": 0.2
        }
      },
      {
        "shape": "box",
        "size": [
          0.16,
          0.18,
          0.16
        ],
        "position": [
          0,
          0.98,
          0
        ],
        "material": {
          "color": "#d9534f",
          "roughness": 0.6,
          "metalness": 0.1
        }
      }
    ]
  },
  "piercing_round": {
    "targetHeight": 0.6,
    "notesZh": "贯穿弹：横置圆柱弹体 + 橙色锥形弹头 + 三片尾翼。",
    "parts": [
      {
        "shape": "cylinder",
        "radius": 0.26,
        "height": 0.9,
        "position": [
          0,
          0.3,
          0
        ],
        "rotation": [
          1.5707963,
          0,
          0
        ],
        "material": {
          "color": "#6e7780",
          "roughness": 0.35,
          "metalness": 0.65
        }
      },
      {
        "shape": "cone",
        "radius": 0.26,
        "height": 0.5,
        "position": [
          0,
          0.3,
          0.68
        ],
        "rotation": [
          1.5707963,
          0,
          0
        ],
        "material": {
          "color": "#d9534f",
          "roughness": 0.45,
          "metalness": 0.4
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.24,
          0.32
        ],
        "position": [
          0,
          0.58,
          -0.4
        ],
        "material": {
          "color": "#3a4048",
          "roughness": 0.5,
          "metalness": 0.3
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.24,
          0.32
        ],
        "position": [
          0.24,
          0.3,
          -0.4
        ],
        "rotation": [
          0,
          0,
          -1.0471976
        ],
        "material": {
          "color": "#3a4048",
          "roughness": 0.5,
          "metalness": 0.3
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.24,
          0.32
        ],
        "position": [
          -0.24,
          0.3,
          -0.4
        ],
        "rotation": [
          0,
          0,
          1.0471976
        ],
        "material": {
          "color": "#3a4048",
          "roughness": 0.5,
          "metalness": 0.3
        }
      }
    ]
  },
  "homing_round": {
    "targetHeight": 0.6,
    "notesZh": "追踪弹：钢制弹体 + 赤红导引头 + 橙色导引环 + 四片尾翼。导引环是它与贯穿弹的识别差异。",
    "parts": [
      {
        "shape": "cylinder",
        "radius": 0.24,
        "height": 0.9,
        "position": [
          0,
          0.3,
          0
        ],
        "rotation": [
          1.5707963,
          0,
          0
        ],
        "material": {
          "color": "#8a929b",
          "roughness": 0.3,
          "metalness": 0.7
        }
      },
      {
        "shape": "cone",
        "radius": 0.24,
        "height": 0.45,
        "position": [
          0,
          0.3,
          0.67
        ],
        "rotation": [
          1.5707963,
          0,
          0
        ],
        "material": {
          "color": "#e0262d",
          "roughness": 0.35,
          "metalness": 0.4,
          "emissive": "#7a0d12",
          "emissiveIntensity": 0.9
        }
      },
      {
        "shape": "torus",
        "radius": 0.3,
        "tube": 0.05,
        "position": [
          0,
          0.3,
          -0.18
        ],
        "material": {
          "color": "#ffb454",
          "roughness": 0.4,
          "metalness": 0.2,
          "emissive": "#ff8a1f",
          "emissiveIntensity": 1.2
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.22,
          0.28
        ],
        "position": [
          0,
          0.56,
          -0.38
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.5,
          "metalness": 0.3
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.22,
          0.28
        ],
        "position": [
          0,
          0.04,
          -0.38
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.5,
          "metalness": 0.3
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.22,
          0.28
        ],
        "position": [
          0.26,
          0.3,
          -0.38
        ],
        "rotation": [
          0,
          0,
          -1.5707963
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.5,
          "metalness": 0.3
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.22,
          0.28
        ],
        "position": [
          -0.26,
          0.3,
          -0.38
        ],
        "rotation": [
          0,
          0,
          1.5707963
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.5,
          "metalness": 0.3
        }
      }
    ]
  }
};

/** 按道具 id 取配方；没有则返回 null，由调用方回退到代码构建。 */
export function findProceduralModel(modelId) {
  return PROCEDURAL_MODELS[modelId] ?? null;
}
