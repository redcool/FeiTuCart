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
  "booster_canister": {
    "targetHeight": 0.9,
    "notesZh": "推进剂罐：竖立钢瓶 + 两道白色警示带 + 顶部喷嘴。替代旧加速道具，承担自身加速。",
    "parts": [
      {
        "shape": "cylinder",
        "radius": 0.24,
        "height": 0.62,
        "position": [
          0,
          0.35,
          0
        ],
        "material": {
          "color": "#d9534f",
          "roughness": 0.45,
          "metalness": 0.3
        }
      },
      {
        "shape": "cylinder",
        "radius": 0.265,
        "height": 0.1,
        "position": [
          0,
          0.46,
          0
        ],
        "material": {
          "color": "#f5f0e6",
          "roughness": 0.5,
          "metalness": 0.1
        }
      },
      {
        "shape": "cylinder",
        "radius": 0.265,
        "height": 0.1,
        "position": [
          0,
          0.24,
          0
        ],
        "material": {
          "color": "#f5f0e6",
          "roughness": 0.5,
          "metalness": 0.1
        }
      },
      {
        "shape": "cone",
        "radius": 0.13,
        "height": 0.26,
        "position": [
          0,
          0.79,
          0
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.4,
          "metalness": 0.5
        }
      }
    ]
  },
  "reactor_shield": {
    "targetHeight": 1,
    "notesZh": "反应堆护盾：青绿核心球 + 三片环状装甲 + 顶部指示灯。",
    "parts": [
      {
        "shape": "sphere",
        "radius": 0.34,
        "position": [
          0,
          0.5,
          0
        ],
        "material": {
          "color": "#2f8f88",
          "roughness": 0.3,
          "metalness": 0.4,
          "emissive": "#0d4a45",
          "emissiveIntensity": 0.7
        }
      },
      {
        "shape": "box",
        "size": [
          0.5,
          0.16,
          0.1
        ],
        "position": [
          0,
          0.5,
          0.42
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.4,
          "metalness": 0.5
        }
      },
      {
        "shape": "box",
        "size": [
          0.5,
          0.16,
          0.1
        ],
        "position": [
          -0.36,
          0.5,
          -0.21
        ],
        "rotation": [
          0,
          2.0944,
          0
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.4,
          "metalness": 0.5
        }
      },
      {
        "shape": "box",
        "size": [
          0.5,
          0.16,
          0.1
        ],
        "position": [
          0.36,
          0.5,
          -0.21
        ],
        "rotation": [
          0,
          -2.0944,
          0
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.4,
          "metalness": 0.5
        }
      },
      {
        "shape": "sphere",
        "radius": 0.08,
        "position": [
          0,
          0.92,
          0
        ],
        "material": {
          "color": "#ffb454",
          "roughness": 0.4,
          "metalness": 0.2,
          "emissive": "#8a4a00",
          "emissiveIntensity": 1
        }
      }
    ]
  },
  "emp_burst": {
    "targetHeight": 0.95,
    "notesZh": "电磁脉冲弹：筒身 + 三道铜色绕组 + 蓝色放电尖端。",
    "parts": [
      {
        "shape": "cylinder",
        "radius": 0.22,
        "height": 0.56,
        "position": [
          0,
          0.32,
          0
        ],
        "material": {
          "color": "#3a4048",
          "roughness": 0.45,
          "metalness": 0.5
        }
      },
      {
        "shape": "torus",
        "radius": 0.235,
        "tube": 0.035,
        "position": [
          0,
          0.2,
          0
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#c98a3a",
          "roughness": 0.35,
          "metalness": 0.8
        }
      },
      {
        "shape": "torus",
        "radius": 0.235,
        "tube": 0.035,
        "position": [
          0,
          0.33,
          0
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#c98a3a",
          "roughness": 0.35,
          "metalness": 0.8
        }
      },
      {
        "shape": "torus",
        "radius": 0.235,
        "tube": 0.035,
        "position": [
          0,
          0.46,
          0
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#c98a3a",
          "roughness": 0.35,
          "metalness": 0.8
        }
      },
      {
        "shape": "cone",
        "radius": 0.09,
        "height": 0.3,
        "position": [
          0,
          0.75,
          0
        ],
        "material": {
          "color": "#6fd8ff",
          "roughness": 0.3,
          "metalness": 0.3,
          "emissive": "#1a5a7a",
          "emissiveIntensity": 1.1
        }
      }
    ]
  },
  "cruise_missile": {
    "targetHeight": 0.7,
    "notesZh": "天启巡航弹：长弹体 + 蓝色弹头 + 四片尾翼 + 尾部推进光。",
    "parts": [
      {
        "shape": "cylinder",
        "radius": 0.2,
        "height": 0.9,
        "position": [
          0,
          0.3,
          0
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#3a4048",
          "roughness": 0.4,
          "metalness": 0.5
        }
      },
      {
        "shape": "cone",
        "radius": 0.2,
        "height": 0.42,
        "position": [
          0,
          0.3,
          0.66
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#2f6bff",
          "roughness": 0.3,
          "metalness": 0.4,
          "emissive": "#0a1a66",
          "emissiveIntensity": 0.6
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.26,
          0.3
        ],
        "position": [
          0,
          0.56,
          -0.36
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.45,
          "metalness": 0.4
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.26,
          0.3
        ],
        "position": [
          0,
          0.04,
          -0.36
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.45,
          "metalness": 0.4
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.26,
          0.3
        ],
        "position": [
          0.26,
          0.3,
          -0.36
        ],
        "rotation": [
          0,
          0,
          -1.5708
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.45,
          "metalness": 0.4
        }
      },
      {
        "shape": "box",
        "size": [
          0.05,
          0.26,
          0.3
        ],
        "position": [
          -0.26,
          0.3,
          -0.36
        ],
        "rotation": [
          0,
          0,
          1.5708
        ],
        "material": {
          "color": "#4a5158",
          "roughness": 0.45,
          "metalness": 0.4
        }
      },
      {
        "shape": "cylinder",
        "radius": 0.14,
        "height": 0.12,
        "position": [
          0,
          0.3,
          -0.5
        ],
        "rotation": [
          1.5708,
          0,
          0
        ],
        "material": {
          "color": "#6fd8ff",
          "roughness": 0.3,
          "metalness": 0.2,
          "emissive": "#1a5a7a",
          "emissiveIntensity": 1.2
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
