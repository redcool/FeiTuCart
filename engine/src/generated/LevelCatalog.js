// 本文件由 tools/build-data.mjs 从 content/data/*.json 生成，请勿手改。

export const LEVEL_CATALOG = [
  {
    "id": "southern-wasteland",
    "order": 1,
    "nameZh": "南方荒原",
    "nameEn": "Southern Wasteland",
    "unlock": {
      "type": "always",
      "target": 0,
      "descZh": "初始开放"
    },
    "interior": false,
    "surfaceZh": "沙砾、碎石与土丘",
    "roadWidth": 16,
    "laps": 3,
    "timeLimitSeconds": 150,
    "palette": {
      "sky": "#6b5a42",
      "ground": "#8a7154",
      "edge": "#a08b6b",
      "fogNear": 90,
      "fogFar": 260
    },
    "scenery": {
      "kind": "sandMound",
      "density": 1,
      "heightScale": 1
    },
    "enemies": {
      "types": [
        "steelFangHound"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "起点关卡。路宽最大、弯道最缓，用来教学漂移与燧石过热。只有猎犬，靠冲撞施压。",
    "archetype": "speed_tri_oval",
    "archetypeLabel": "高速三角环",
    "seed": 12001,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        165
      ],
      [
        6.15,
        0.3,
        242.48
      ],
      [
        35.42,
        1,
        314.6
      ],
      [
        107.56,
        1.8,
        359.34
      ],
      [
        191.5,
        2.6,
        335.9
      ],
      [
        258.18,
        3.3,
        288.02
      ],
      [
        326.02,
        4.1,
        231
      ],
      [
        387.06,
        4.7,
        166.95
      ],
      [
        443.5,
        5,
        96.24
      ],
      [
        484.47,
        4.5,
        15.56
      ],
      [
        495.25,
        3.6,
        -58.77
      ],
      [
        468.07,
        2.8,
        -138.68
      ],
      [
        413.47,
        2.2,
        -192.96
      ],
      [
        338.75,
        2,
        -234.5
      ],
      [
        255.68,
        2.4,
        -257.32
      ],
      [
        170.68,
        2.2,
        -260.06
      ],
      [
        94.48,
        1.5,
        -248.08
      ],
      [
        34.36,
        0.7,
        -209.79
      ],
      [
        1.11,
        0.2,
        -160.94
      ],
      [
        -0.04,
        0,
        -119.59
      ],
      [
        0,
        0,
        -95
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        165
      ],
      [
        6.15,
        242.48
      ],
      [
        35.42,
        314.6
      ],
      [
        107.56,
        359.34
      ],
      [
        191.5,
        335.9
      ],
      [
        258.18,
        288.02
      ],
      [
        326.02,
        231
      ],
      [
        387.06,
        166.95
      ],
      [
        443.5,
        96.24
      ],
      [
        484.47,
        15.56
      ],
      [
        495.25,
        -58.77
      ],
      [
        468.07,
        -138.68
      ],
      [
        413.47,
        -192.96
      ],
      [
        338.75,
        -234.5
      ],
      [
        255.68,
        -257.32
      ],
      [
        170.68,
        -260.06
      ],
      [
        94.48,
        -248.08
      ],
      [
        34.36,
        -209.79
      ],
      [
        1.11,
        -160.94
      ],
      [
        -0.04,
        -119.59
      ],
      [
        0,
        -95
      ]
    ],
    "features": {
      "itemRows": [
        0.1189,
        0.2792,
        0.4206,
        0.5772,
        0.7144,
        0.8655
      ],
      "boostPads": [
        {
          "t": 0.1702,
          "lat": -0.5
        },
        {
          "t": 0.2151,
          "lat": 0.5
        },
        {
          "t": 0.6255,
          "lat": -0.45
        },
        {
          "t": 0.6706,
          "lat": 0.45
        },
        {
          "t": 0.8166,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.4191,
          "hw": 0.75,
          "h": 1.7
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 1802.5,
      "startStraightMeters": 150,
      "minClearanceMeters": 112.31,
      "minTurnRadiusMeters": 42.82,
      "maxGradePct": 1.32,
      "elevationSpanMeters": 5.03,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "grassland-ranch",
    "order": 2,
    "nameZh": "草原牧场",
    "nameEn": "Grassland Ranch",
    "unlock": {
      "type": "racesCompleted",
      "target": 1,
      "descZh": "完成任意 1 场比赛"
    },
    "interior": false,
    "surfaceZh": "沼泽湿地与牧草",
    "roadWidth": 13,
    "laps": 3,
    "timeLimitSeconds": 150,
    "palette": {
      "sky": "#5d6f45",
      "ground": "#7d8a5c",
      "edge": "#97a878",
      "fogNear": 80,
      "fogFar": 240
    },
    "scenery": {
      "kind": "wetlandReed",
      "density": 1.15,
      "heightScale": 0.85
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "patrolDrone"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "路面收窄，湿地让路肩变软：出界惩罚更明显。无人机开始出现，逼玩家抬头看预警圈。",
    "archetype": "technical_s_valley",
    "archetypeLabel": "双 S 弯谷",
    "seed": 12002,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        155
      ],
      [
        16.61,
        1.2,
        232.48
      ],
      [
        83.94,
        2.6,
        280.19
      ],
      [
        161.59,
        3.5,
        262.77
      ],
      [
        224.12,
        4.8,
        199.44
      ],
      [
        274.37,
        6.2,
        140.09
      ],
      [
        357.82,
        7.6,
        133.42
      ],
      [
        435.16,
        8,
        180.27
      ],
      [
        504.94,
        7.2,
        213.62
      ],
      [
        587.31,
        5.8,
        182.7
      ],
      [
        628.4,
        4.4,
        110.5
      ],
      [
        603.1,
        3.6,
        25.51
      ],
      [
        534.77,
        3.2,
        -28.78
      ],
      [
        447.52,
        3.8,
        -50.76
      ],
      [
        369.27,
        4.6,
        -95.18
      ],
      [
        307.6,
        5.2,
        -171.05
      ],
      [
        224.8,
        4.2,
        -216.49
      ],
      [
        132.8,
        2.8,
        -223.17
      ],
      [
        53.83,
        1.4,
        -207.03
      ],
      [
        5.92,
        0.3,
        -155.68
      ],
      [
        0,
        0,
        -114
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        155
      ],
      [
        16.61,
        232.48
      ],
      [
        83.94,
        280.19
      ],
      [
        161.59,
        262.77
      ],
      [
        224.12,
        199.44
      ],
      [
        274.37,
        140.09
      ],
      [
        357.82,
        133.42
      ],
      [
        435.16,
        180.27
      ],
      [
        504.94,
        213.62
      ],
      [
        587.31,
        182.7
      ],
      [
        628.4,
        110.5
      ],
      [
        603.1,
        25.51
      ],
      [
        534.77,
        -28.78
      ],
      [
        447.52,
        -50.76
      ],
      [
        369.27,
        -95.18
      ],
      [
        307.6,
        -171.05
      ],
      [
        224.8,
        -216.49
      ],
      [
        132.8,
        -223.17
      ],
      [
        53.83,
        -207.03
      ],
      [
        5.92,
        -155.68
      ],
      [
        0,
        -114
      ]
    ],
    "features": {
      "itemRows": [
        0.1187,
        0.285,
        0.4259,
        0.5791,
        0.7223,
        0.8658
      ],
      "boostPads": [
        {
          "t": 0.1585,
          "lat": -0.5
        },
        {
          "t": 0.3214,
          "lat": 0.5
        },
        {
          "t": 0.4962,
          "lat": -0.5
        },
        {
          "t": 0.6871,
          "lat": 0.5
        }
      ],
      "ramps": [
        {
          "t": 0.3554,
          "hw": 0.7,
          "h": 1.5
        },
        {
          "t": 0.6899,
          "hw": 0.7,
          "h": 1.5
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 1951.3,
      "startStraightMeters": 150,
      "minClearanceMeters": 113.25,
      "minTurnRadiusMeters": 41.19,
      "maxGradePct": 1.93,
      "elevationSpanMeters": 8.1,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "deep-forest",
    "order": 3,
    "nameZh": "森林",
    "nameEn": "Deep Forest",
    "unlock": {
      "type": "top3Count",
      "target": 1,
      "descZh": "任意赛场获得 1 次前 3 名"
    },
    "interior": false,
    "surfaceZh": "密林与倒木",
    "roadWidth": 11,
    "laps": 3,
    "timeLimitSeconds": 150,
    "palette": {
      "sky": "#3f5540",
      "ground": "#5c6f58",
      "edge": "#7d9678",
      "fogNear": 60,
      "fogFar": 190
    },
    "scenery": {
      "kind": "denseTree",
      "density": 1.6,
      "heightScale": 1.5
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "patrolDrone",
        "machineGunHead"
      ],
      "keepAheadCount": 5
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "弯道最密、视距最短。树木把雾推近，玩家必须靠漂移记忆路线。三种敌人同场。",
    "archetype": "touge_hairpin_ridge",
    "archetypeLabel": "发卡盘山",
    "seed": 12003,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        162
      ],
      [
        17.77,
        2,
        248.33
      ],
      [
        74.46,
        5,
        326.78
      ],
      [
        157.77,
        8.5,
        378.82
      ],
      [
        253.21,
        12.2,
        392.1
      ],
      [
        344.43,
        15.6,
        370.51
      ],
      [
        398.33,
        17.6,
        300.74
      ],
      [
        370.49,
        18,
        215.69
      ],
      [
        290.74,
        17.2,
        180.82
      ],
      [
        196.63,
        15.8,
        175.58
      ],
      [
        138.06,
        14,
        119.8
      ],
      [
        156.11,
        12.5,
        33.73
      ],
      [
        240.48,
        11,
        -10.24
      ],
      [
        345.14,
        9.6,
        1.38
      ],
      [
        446.47,
        8.2,
        21.05
      ],
      [
        519.19,
        6.8,
        -37.02
      ],
      [
        512.68,
        5.4,
        -127.49
      ],
      [
        434.84,
        4.2,
        -184.08
      ],
      [
        329.84,
        3.4,
        -219.04
      ],
      [
        223.56,
        2.4,
        -240.46
      ],
      [
        115.85,
        1.4,
        -239.45
      ],
      [
        32.48,
        0.4,
        -196.39
      ],
      [
        0,
        0,
        -138
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        162
      ],
      [
        17.77,
        248.33
      ],
      [
        74.46,
        326.78
      ],
      [
        157.77,
        378.82
      ],
      [
        253.21,
        392.1
      ],
      [
        344.43,
        370.51
      ],
      [
        398.33,
        300.74
      ],
      [
        370.49,
        215.69
      ],
      [
        290.74,
        180.82
      ],
      [
        196.63,
        175.58
      ],
      [
        138.06,
        119.8
      ],
      [
        156.11,
        33.73
      ],
      [
        240.48,
        -10.24
      ],
      [
        345.14,
        1.38
      ],
      [
        446.47,
        21.05
      ],
      [
        519.19,
        -37.02
      ],
      [
        512.68,
        -127.49
      ],
      [
        434.84,
        -184.08
      ],
      [
        329.84,
        -219.04
      ],
      [
        223.56,
        -240.46
      ],
      [
        115.85,
        -239.45
      ],
      [
        32.48,
        -196.39
      ],
      [
        0,
        -138
      ]
    ],
    "features": {
      "itemRows": [
        0.1167,
        0.2841,
        0.4243,
        0.5838,
        0.7198,
        0.8549
      ],
      "boostPads": [
        {
          "t": 0.2116,
          "lat": -0.45
        },
        {
          "t": 0.2501,
          "lat": 0.45
        },
        {
          "t": 0.7706,
          "lat": -0.45
        },
        {
          "t": 0.8221,
          "lat": 0.45
        }
      ],
      "ramps": [
        {
          "t": 0.4929,
          "hw": 0.7,
          "h": 1.8
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2400.2,
      "startStraightMeters": 150,
      "minClearanceMeters": 109.28,
      "minTurnRadiusMeters": 49.16,
      "maxGradePct": 3.83,
      "elevationSpanMeters": 18.17,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "subway-east",
    "order": 4,
    "nameZh": "地下铁东区",
    "nameEn": "Subway East",
    "unlock": {
      "type": "kills",
      "target": 5,
      "descZh": "累计击毁 5 辆敌车"
    },
    "interior": true,
    "surfaceZh": "铁轨与隧道",
    "roadWidth": 9.5,
    "laps": 2,
    "timeLimitSeconds": 130,
    "palette": {
      "sky": "#3a444d",
      "ground": "#4a545c",
      "edge": "#6b7883",
      "fogNear": 40,
      "fogFar": 150
    },
    "scenery": {
      "kind": "railTunnel",
      "density": 1.2,
      "heightScale": 1
    },
    "enemies": {
      "types": [
        "machineGunHead",
        "patrolDrone"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "室内隧道：极暗、极窄、视距最短。两圈结束。炮塔沿轨道侧壁布置，撞墙即出界。",
    "archetype": "brutalist_90_loop",
    "archetypeLabel": "90° 地下折返",
    "seed": 12004,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        170
      ],
      [
        -0.54,
        0.5,
        254.03
      ],
      [
        28.27,
        1.2,
        317.99
      ],
      [
        95.51,
        2,
        338.57
      ],
      [
        185.56,
        2.8,
        338.31
      ],
      [
        274.38,
        3.8,
        340
      ],
      [
        359.19,
        4.8,
        338.84
      ],
      [
        416.89,
        5.5,
        301.84
      ],
      [
        433.98,
        6,
        233.35
      ],
      [
        434.44,
        6,
        140.48
      ],
      [
        409.79,
        5.5,
        73.6
      ],
      [
        341.52,
        4.8,
        45.03
      ],
      [
        254.07,
        4.2,
        44.75
      ],
      [
        200.78,
        3.6,
        1.3
      ],
      [
        194.77,
        3,
        -82.92
      ],
      [
        196.67,
        2.2,
        -170.49
      ],
      [
        166.24,
        1.5,
        -239.37
      ],
      [
        101.95,
        0.8,
        -263.28
      ],
      [
        32.45,
        0.3,
        -240.39
      ],
      [
        5.62,
        0.1,
        -181.51
      ],
      [
        1.77,
        0,
        -134.94
      ],
      [
        0,
        0,
        -100
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        170
      ],
      [
        -0.54,
        254.03
      ],
      [
        28.27,
        317.99
      ],
      [
        95.51,
        338.57
      ],
      [
        185.56,
        338.31
      ],
      [
        274.38,
        340
      ],
      [
        359.19,
        338.84
      ],
      [
        416.89,
        301.84
      ],
      [
        433.98,
        233.35
      ],
      [
        434.44,
        140.48
      ],
      [
        409.79,
        73.6
      ],
      [
        341.52,
        45.03
      ],
      [
        254.07,
        44.75
      ],
      [
        200.78,
        1.3
      ],
      [
        194.77,
        -82.92
      ],
      [
        196.67,
        -170.49
      ],
      [
        166.24,
        -239.37
      ],
      [
        101.95,
        -263.28
      ],
      [
        32.45,
        -240.39
      ],
      [
        5.62,
        -181.51
      ],
      [
        1.77,
        -134.94
      ],
      [
        0,
        -100
      ]
    ],
    "features": {
      "itemRows": [
        0.1141,
        0.282,
        0.4212,
        0.5765,
        0.7149,
        0.8553
      ],
      "boostPads": [
        {
          "t": 0.1242,
          "lat": -0.5
        },
        {
          "t": 0.2087,
          "lat": 0.5
        },
        {
          "t": 0.485,
          "lat": -0.5
        },
        {
          "t": 0.5605,
          "lat": 0.5
        },
        {
          "t": 0.8375,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.4496,
          "hw": 0.72,
          "h": 1.6
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 1842.9,
      "startStraightMeters": 150,
      "minClearanceMeters": 108.75,
      "minTurnRadiusMeters": 43.4,
      "maxGradePct": 1.2,
      "elevationSpanMeters": 6.1,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "north-abandoned-highway",
    "order": 5,
    "nameZh": "北方废弃国道",
    "nameEn": "North Abandoned Highway",
    "unlock": {
      "type": "racesCompleted",
      "target": 3,
      "descZh": "累计完成 3 场比赛"
    },
    "interior": false,
    "surfaceZh": "废弃混凝土路面",
    "roadWidth": 15,
    "laps": 3,
    "timeLimitSeconds": 150,
    "palette": {
      "sky": "#3c4a5c",
      "ground": "#55606f",
      "edge": "#7c8b9c",
      "fogNear": 80,
      "fogFar": 240
    },
    "scenery": {
      "kind": "highwayDebris",
      "density": 1,
      "heightScale": 1
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "machineGunHead"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "第一版已实现的默认关卡。开阔直道配断板路面，是练习燧石清场的主场。",
    "archetype": "highway_clover",
    "archetypeLabel": "270° 回旋立交",
    "seed": 12005,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        195
      ],
      [
        -2.3,
        1.2,
        313.24
      ],
      [
        -2.07,
        2.8,
        434.42
      ],
      [
        -16.98,
        4.6,
        546.2
      ],
      [
        -94.03,
        6.6,
        613.81
      ],
      [
        -208.05,
        8.5,
        624.31
      ],
      [
        -307.12,
        9.8,
        565.47
      ],
      [
        -351.96,
        10,
        461.9
      ],
      [
        -314.11,
        9.2,
        356.33
      ],
      [
        -209.51,
        8,
        304.76
      ],
      [
        -141.15,
        6.6,
        223.9
      ],
      [
        -143.05,
        5.2,
        104.48
      ],
      [
        -143.93,
        4,
        -17.1
      ],
      [
        -144.09,
        2.8,
        -134.27
      ],
      [
        -139.62,
        1.8,
        -255.05
      ],
      [
        -117.86,
        1,
        -353.95
      ],
      [
        -57.78,
        0.4,
        -393.83
      ],
      [
        27.99,
        0.2,
        -371.25
      ],
      [
        83.94,
        0.2,
        -295.51
      ],
      [
        77.44,
        0.1,
        -202.55
      ],
      [
        16,
        0,
        -136
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        195
      ],
      [
        -2.3,
        313.24
      ],
      [
        -2.07,
        434.42
      ],
      [
        -16.98,
        546.2
      ],
      [
        -94.03,
        613.81
      ],
      [
        -208.05,
        624.31
      ],
      [
        -307.12,
        565.47
      ],
      [
        -351.96,
        461.9
      ],
      [
        -314.11,
        356.33
      ],
      [
        -209.51,
        304.76
      ],
      [
        -141.15,
        223.9
      ],
      [
        -143.05,
        104.48
      ],
      [
        -143.93,
        -17.1
      ],
      [
        -144.09,
        -134.27
      ],
      [
        -139.62,
        -255.05
      ],
      [
        -117.86,
        -353.95
      ],
      [
        -57.78,
        -393.83
      ],
      [
        27.99,
        -371.25
      ],
      [
        83.94,
        -295.51
      ],
      [
        77.44,
        -202.55
      ],
      [
        16,
        -136
      ]
    ],
    "features": {
      "itemRows": [
        0.1163,
        0.276,
        0.4161,
        0.5817,
        0.7249,
        0.8601
      ],
      "boostPads": [
        {
          "t": 0.1438,
          "lat": -0.5
        },
        {
          "t": 0.1917,
          "lat": 0.5
        },
        {
          "t": 0.5903,
          "lat": -0.5
        },
        {
          "t": 0.6282,
          "lat": 0.5
        },
        {
          "t": 0.8742,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.3599,
          "hw": 0.8,
          "h": 1.8
        },
        {
          "t": 0.7105,
          "hw": 0.75,
          "h": 1.6
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2507.2,
      "startStraightMeters": 150,
      "minClearanceMeters": 111.03,
      "minTurnRadiusMeters": 49.53,
      "maxGradePct": 1.93,
      "elevationSpanMeters": 10.14,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "rust-capital-block",
    "order": 6,
    "nameZh": "锈都废墟街区",
    "nameEn": "Rust-Capital Ruin Block",
    "unlock": {
      "type": "wins",
      "target": 1,
      "descZh": "赢得 1 场冠军"
    },
    "interior": false,
    "surfaceZh": "大型城市街区",
    "roadWidth": 14,
    "laps": 3,
    "timeLimitSeconds": 155,
    "palette": {
      "sky": "#4e5060",
      "ground": "#62657a",
      "edge": "#8b8fa0",
      "fogNear": 80,
      "fogFar": 230
    },
    "scenery": {
      "kind": "cityBlock",
      "density": 1.35,
      "heightScale": 2.2
    },
    "enemies": {
      "types": [
        "machineGunHead",
        "patrolDrone",
        "steelFangHound"
      ],
      "keepAheadCount": 5
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "赛道最长、街区楼体最高，转角视线被建筑切断。三种敌人混编，密度最高。",
    "archetype": "urban_block_grid",
    "archetypeLabel": "直角街区",
    "seed": 12006,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        168
      ],
      [
        28.42,
        0.5,
        243.44
      ],
      [
        104.72,
        1,
        266.91
      ],
      [
        186.76,
        1.6,
        268.67
      ],
      [
        242.42,
        2.2,
        304.55
      ],
      [
        259.99,
        2.8,
        383.78
      ],
      [
        308.71,
        3.5,
        447.53
      ],
      [
        392.62,
        4,
        454.86
      ],
      [
        471.23,
        3.8,
        421.17
      ],
      [
        494.73,
        3.4,
        341.75
      ],
      [
        497.23,
        3,
        247.49
      ],
      [
        497.01,
        2.6,
        151.49
      ],
      [
        465.03,
        2.2,
        71.83
      ],
      [
        388.95,
        1.8,
        47.04
      ],
      [
        311.35,
        1.5,
        25.61
      ],
      [
        280.54,
        1.2,
        -50.62
      ],
      [
        282.66,
        1,
        -147.71
      ],
      [
        254.89,
        0.8,
        -227.15
      ],
      [
        183.26,
        0.5,
        -257.4
      ],
      [
        92.88,
        0.2,
        -255.66
      ],
      [
        20.75,
        0,
        -214.85
      ],
      [
        -0.34,
        0,
        -149.15
      ],
      [
        0,
        0,
        -106
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        168
      ],
      [
        28.42,
        243.44
      ],
      [
        104.72,
        266.91
      ],
      [
        186.76,
        268.67
      ],
      [
        242.42,
        304.55
      ],
      [
        259.99,
        383.78
      ],
      [
        308.71,
        447.53
      ],
      [
        392.62,
        454.86
      ],
      [
        471.23,
        421.17
      ],
      [
        494.73,
        341.75
      ],
      [
        497.23,
        247.49
      ],
      [
        497.01,
        151.49
      ],
      [
        465.03,
        71.83
      ],
      [
        388.95,
        47.04
      ],
      [
        311.35,
        25.61
      ],
      [
        280.54,
        -50.62
      ],
      [
        282.66,
        -147.71
      ],
      [
        254.89,
        -227.15
      ],
      [
        183.26,
        -257.4
      ],
      [
        92.88,
        -255.66
      ],
      [
        20.75,
        -214.85
      ],
      [
        -0.34,
        -149.15
      ],
      [
        0,
        -106
      ]
    ],
    "features": {
      "itemRows": [
        0.1197,
        0.2795,
        0.4187,
        0.5764,
        0.7229,
        0.8621
      ],
      "boostPads": [
        {
          "t": 0.1347,
          "lat": -0.5
        },
        {
          "t": 0.3067,
          "lat": 0.5
        },
        {
          "t": 0.4493,
          "lat": -0.5
        },
        {
          "t": 0.6304,
          "lat": 0.5
        },
        {
          "t": 0.8102,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.5077,
          "hw": 0.7,
          "h": 1.5
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2080.7,
      "startStraightMeters": 150,
      "minClearanceMeters": 109.51,
      "minTurnRadiusMeters": 40.97,
      "maxGradePct": 0.91,
      "elevationSpanMeters": 4.05,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "east-old-arsenal",
    "order": 7,
    "nameZh": "东旧兵工厂",
    "nameEn": "East Old Arsenal",
    "unlock": {
      "type": "top3Count",
      "target": 3,
      "descZh": "累计获得 3 次前 3 名"
    },
    "interior": false,
    "surfaceZh": "碎石与乱木的废墟路面",
    "roadWidth": 13.5,
    "laps": 3,
    "timeLimitSeconds": 150,
    "palette": {
      "sky": "#4a4038",
      "ground": "#6b5f52",
      "edge": "#90806f",
      "fogNear": 70,
      "fogFar": 210
    },
    "scenery": {
      "kind": "arsenalRubble",
      "density": 1.5,
      "heightScale": 1.2
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "patrolDrone"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "碎石路面抓地差：漂移滑动更远，容易压出路面。乱木与钢架压缩操作空间。",
    "archetype": "figure8_overpass",
    "archetypeLabel": "8 字立体跨桥",
    "seed": 12007,
    "hasOverpass": true,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        155
      ],
      [
        0,
        0,
        232
      ],
      [
        28,
        0.8,
        315
      ],
      [
        108,
        3.2,
        382
      ],
      [
        212,
        6.5,
        392
      ],
      [
        305,
        10.2,
        342
      ],
      [
        352,
        13.5,
        255
      ],
      [
        322,
        15.6,
        176
      ],
      [
        225,
        16.4,
        155
      ],
      [
        112,
        16.6,
        155
      ],
      [
        0,
        16.6,
        155
      ],
      [
        -112,
        16.6,
        155
      ],
      [
        -225,
        16,
        155
      ],
      [
        -320,
        13.8,
        122
      ],
      [
        -365,
        10.2,
        36
      ],
      [
        -352,
        6.6,
        -65
      ],
      [
        -295,
        3.8,
        -158
      ],
      [
        -205,
        1.8,
        -222
      ],
      [
        -102,
        0.6,
        -236
      ],
      [
        -26,
        0.1,
        -198
      ],
      [
        0,
        0,
        -142
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        155
      ],
      [
        0,
        232
      ],
      [
        28,
        315
      ],
      [
        108,
        382
      ],
      [
        212,
        392
      ],
      [
        305,
        342
      ],
      [
        352,
        255
      ],
      [
        322,
        176
      ],
      [
        225,
        155
      ],
      [
        112,
        155
      ],
      [
        0,
        155
      ],
      [
        -112,
        155
      ],
      [
        -225,
        155
      ],
      [
        -320,
        122
      ],
      [
        -365,
        36
      ],
      [
        -352,
        -65
      ],
      [
        -295,
        -158
      ],
      [
        -205,
        -222
      ],
      [
        -102,
        -236
      ],
      [
        -26,
        -198
      ],
      [
        0,
        -142
      ]
    ],
    "features": {
      "itemRows": [
        0.1162,
        0.2843,
        0.4239,
        0.5742,
        0.7196,
        0.8611
      ],
      "boostPads": [
        {
          "t": 0.1333,
          "lat": -0.5
        },
        {
          "t": 0.3072,
          "lat": 0.5
        },
        {
          "t": 0.5712,
          "lat": -0.5
        },
        {
          "t": 0.7281,
          "lat": 0.5
        },
        {
          "t": 0.8703,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.1151,
          "hw": 0.75,
          "h": 1.7
        },
        {
          "t": 0.8357,
          "hw": 0.7,
          "h": 1.6
        }
      ],
      "overpass": {
        "upperArc": [
          0.462,
          0.622
        ],
        "lowerArc": [
          0.045,
          0.205
        ],
        "crossPoint": [
          0,
          155
        ],
        "clearanceM": 16.6
      },
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2298.9,
      "startStraightMeters": 150,
      "minClearanceMeters": 109.92,
      "minTurnRadiusMeters": 45.56,
      "maxGradePct": 3.8,
      "elevationSpanMeters": 16.7,
      "overpassClearanceMeters": 16.6
    }
  },
  {
    "id": "cell-research-institute",
    "order": 8,
    "nameZh": "细胞研究所",
    "nameEn": "Cell Research Institute",
    "unlock": {
      "type": "kills",
      "target": 15,
      "descZh": "累计击毁 15 辆敌车"
    },
    "interior": true,
    "surfaceZh": "大型室内研究区，死亡细胞追赶",
    "roadWidth": 10,
    "laps": 2,
    "timeLimitSeconds": 135,
    "palette": {
      "sky": "#33443f",
      "ground": "#4f635c",
      "edge": "#7c9a90",
      "fogNear": 40,
      "fogFar": 150
    },
    "scenery": {
      "kind": "labCorridor",
      "density": 1.1,
      "heightScale": 1
    },
    "enemies": {
      "types": [
        "patrolDrone"
      ],
      "keepAheadCount": 3
    },
    "pursuer": {
      "enabled": true,
      "kindZh": "死亡细胞体",
      "kindEn": "Death Cell Mass",
      "startGapProgress": 0.05,
      "baseSpeed": 35,
      "catchUpPerLap": 5,
      "damagePerSecond": 30
    },
    "notesZh": "室内两圈。核心威胁不是前方敌人，而是身后持续追赶的死亡细胞体：停下或撞墙就会被追上啃掉装甲。",
    "archetype": "tight_lab_spiral",
    "archetypeLabel": "双环螺旋",
    "seed": 12008,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        160
      ],
      [
        -28,
        1.2,
        240
      ],
      [
        -112,
        2.8,
        292
      ],
      [
        -212,
        4.4,
        292
      ],
      [
        -296,
        5.8,
        236
      ],
      [
        -336,
        6.8,
        142
      ],
      [
        -302,
        7,
        48
      ],
      [
        -216,
        6.2,
        -4
      ],
      [
        -136,
        5.2,
        -52
      ],
      [
        -136,
        4.4,
        -142
      ],
      [
        -222,
        4.8,
        -206
      ],
      [
        -318,
        5.4,
        -242
      ],
      [
        -368,
        5,
        -326
      ],
      [
        -322,
        4,
        -412
      ],
      [
        -224,
        3,
        -442
      ],
      [
        -124,
        2,
        -412
      ],
      [
        -52,
        1.2,
        -338
      ],
      [
        -16,
        0.5,
        -252
      ],
      [
        -2,
        0.1,
        -176
      ],
      [
        0,
        0,
        -126
      ],
      [
        0,
        0,
        -98
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        160
      ],
      [
        -28,
        240
      ],
      [
        -112,
        292
      ],
      [
        -212,
        292
      ],
      [
        -296,
        236
      ],
      [
        -336,
        142
      ],
      [
        -302,
        48
      ],
      [
        -216,
        -4
      ],
      [
        -136,
        -52
      ],
      [
        -136,
        -142
      ],
      [
        -222,
        -206
      ],
      [
        -318,
        -242
      ],
      [
        -368,
        -326
      ],
      [
        -322,
        -412
      ],
      [
        -224,
        -442
      ],
      [
        -124,
        -412
      ],
      [
        -52,
        -338
      ],
      [
        -16,
        -252
      ],
      [
        -2,
        -176
      ],
      [
        0,
        -126
      ],
      [
        0,
        -98
      ]
    ],
    "features": {
      "itemRows": [
        0.1147,
        0.2782,
        0.4188,
        0.582,
        0.7158,
        0.8541
      ],
      "boostPads": [
        {
          "t": 0.1389,
          "lat": -0.45
        },
        {
          "t": 0.2481,
          "lat": 0.45
        },
        {
          "t": 0.4112,
          "lat": -0.45
        },
        {
          "t": 0.5498,
          "lat": 0.45
        },
        {
          "t": 0.6906,
          "lat": -0.45
        },
        {
          "t": 0.7939,
          "lat": 0.45
        }
      ],
      "ramps": [
        {
          "t": 0.4032,
          "hw": 0.65,
          "h": 1.5
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2117.1,
      "startStraightMeters": 150,
      "minClearanceMeters": 108.57,
      "minTurnRadiusMeters": 41.42,
      "maxGradePct": 1.67,
      "elevationSpanMeters": 7.13,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "pharma-corporation",
    "order": 9,
    "nameZh": "制药公司",
    "nameEn": "Pharma Corporation",
    "unlock": {
      "type": "wins",
      "target": 3,
      "descZh": "累计赢得 3 场冠军"
    },
    "interior": true,
    "surfaceZh": "多楼层建筑，丧尸出没",
    "roadWidth": 10.5,
    "laps": 2,
    "timeLimitSeconds": 140,
    "palette": {
      "sky": "#3a3f4a",
      "ground": "#565d6b",
      "edge": "#838a99",
      "fogNear": 45,
      "fogFar": 160
    },
    "scenery": {
      "kind": "officeFloor",
      "density": 1.25,
      "heightScale": 1.6
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "machineGunHead"
      ],
      "keepAheadCount": 4
    },
    "pursuer": {
      "enabled": true,
      "kindZh": "丧尸潮",
      "kindEn": "Zombie Tide",
      "startGapProgress": 0.07,
      "baseSpeed": 32,
      "catchUpPerLap": 6,
      "damagePerSecond": 24
    },
    "notesZh": "多楼层室内两圈。丧尸潮从身后压上来，前方丧尸（猎犬行为改装）正面堵路，形成前后夹击。",
    "archetype": "sawtooth_compound",
    "archetypeLabel": "锯齿工业环",
    "seed": 12009,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        165
      ],
      [
        -26.63,
        1.2,
        245.18
      ],
      [
        -109.67,
        2.8,
        286.14
      ],
      [
        -203.79,
        4.4,
        276.34
      ],
      [
        -296.56,
        5.8,
        303.13
      ],
      [
        -363.14,
        7.2,
        378.07
      ],
      [
        -336.77,
        8.4,
        467.03
      ],
      [
        -243.76,
        9,
        497.08
      ],
      [
        -146.65,
        8.6,
        459.78
      ],
      [
        -52.14,
        7.6,
        413.22
      ],
      [
        52.14,
        6.8,
        375.79
      ],
      [
        156.56,
        6,
        362.07
      ],
      [
        254.24,
        5.4,
        403.83
      ],
      [
        354.22,
        4.8,
        379.84
      ],
      [
        403.45,
        4.2,
        294.45
      ],
      [
        352.79,
        3.6,
        205.96
      ],
      [
        281.36,
        3,
        137.52
      ],
      [
        265.57,
        2.6,
        50.69
      ],
      [
        317.56,
        2.2,
        -29.78
      ],
      [
        343.97,
        1.8,
        -125.69
      ],
      [
        290.36,
        1.4,
        -215.95
      ],
      [
        190,
        1,
        -256.1
      ],
      [
        92.49,
        0.5,
        -243.55
      ],
      [
        20.52,
        0.1,
        -189.52
      ],
      [
        0,
        0,
        -138
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        165
      ],
      [
        -26.63,
        245.18
      ],
      [
        -109.67,
        286.14
      ],
      [
        -203.79,
        276.34
      ],
      [
        -296.56,
        303.13
      ],
      [
        -363.14,
        378.07
      ],
      [
        -336.77,
        467.03
      ],
      [
        -243.76,
        497.08
      ],
      [
        -146.65,
        459.78
      ],
      [
        -52.14,
        413.22
      ],
      [
        52.14,
        375.79
      ],
      [
        156.56,
        362.07
      ],
      [
        254.24,
        403.83
      ],
      [
        354.22,
        379.84
      ],
      [
        403.45,
        294.45
      ],
      [
        352.79,
        205.96
      ],
      [
        281.36,
        137.52
      ],
      [
        265.57,
        50.69
      ],
      [
        317.56,
        -29.78
      ],
      [
        343.97,
        -125.69
      ],
      [
        290.36,
        -215.95
      ],
      [
        190,
        -256.1
      ],
      [
        92.49,
        -243.55
      ],
      [
        20.52,
        -189.52
      ],
      [
        0,
        -138
      ]
    ],
    "features": {
      "itemRows": [
        0.1175,
        0.2849,
        0.4189,
        0.577,
        0.7178,
        0.8635
      ],
      "boostPads": [
        {
          "t": 0.1785,
          "lat": -0.5
        },
        {
          "t": 0.3389,
          "lat": 0.5
        },
        {
          "t": 0.5255,
          "lat": -0.5
        },
        {
          "t": 0.6741,
          "lat": 0.5
        },
        {
          "t": 0.8497,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.3092,
          "hw": 0.75,
          "h": 1.7
        },
        {
          "t": 0.6498,
          "hw": 0.75,
          "h": 1.7
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2667.3,
      "startStraightMeters": 150,
      "minClearanceMeters": 111.27,
      "minTurnRadiusMeters": 43.29,
      "maxGradePct": 1.78,
      "elevationSpanMeters": 9.09,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "desert-park",
    "order": 10,
    "nameZh": "沙漠公园",
    "nameEn": "Desert Park",
    "unlock": {
      "type": "escapeSurvived",
      "target": 1,
      "descZh": "大逃生模式存活完赛 1 次（或累计完赛 6 场）"
    },
    "interior": false,
    "surfaceZh": "沙丘地区",
    "roadWidth": 17,
    "laps": 3,
    "timeLimitSeconds": 160,
    "palette": {
      "sky": "#7a5f3a",
      "ground": "#9a7a4a",
      "edge": "#b3925f",
      "fogNear": 110,
      "fogFar": 300
    },
    "scenery": {
      "kind": "desertDune",
      "density": 0.85,
      "heightScale": 2
    },
    "enemies": {
      "types": [
        "steelFangHound",
        "patrolDrone"
      ],
      "keepAheadCount": 5
    },
    "pursuer": {
      "enabled": false
    },
    "notesZh": "终章。最宽最长的一关，沙丘让远景翻涌。以高速和长时间缠斗收尾，圈数三圈、限时最宽松。",
    "archetype": "epic_rally_dunes",
    "archetypeLabel": "史诗拉力大环",
    "seed": 12010,
    "hasOverpass": false,
    "controlPoints3d": [
      [
        0,
        0,
        -70
      ],
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        80
      ],
      [
        0,
        0,
        180
      ],
      [
        -1.17,
        1.5,
        283.47
      ],
      [
        35.88,
        4.2,
        379.66
      ],
      [
        125.18,
        7.8,
        437.29
      ],
      [
        223.37,
        11.4,
        429.28
      ],
      [
        318.58,
        14.5,
        368.11
      ],
      [
        410.09,
        16,
        339.85
      ],
      [
        510.02,
        15.2,
        387.37
      ],
      [
        605.57,
        13,
        350.29
      ],
      [
        648.05,
        10.2,
        261.12
      ],
      [
        619.35,
        8,
        159.38
      ],
      [
        531.45,
        6.8,
        102.44
      ],
      [
        451.24,
        6.2,
        38.92
      ],
      [
        467.07,
        5.8,
        -55.67
      ],
      [
        560.02,
        5.2,
        -111.16
      ],
      [
        621.72,
        4.5,
        -192.45
      ],
      [
        582.31,
        3.8,
        -278.01
      ],
      [
        483.92,
        3.2,
        -328.32
      ],
      [
        381.64,
        2.8,
        -324.74
      ],
      [
        276.15,
        4.4,
        -299.61
      ],
      [
        176.1,
        5.6,
        -265.47
      ],
      [
        77.7,
        3.2,
        -270.12
      ],
      [
        12.3,
        0.8,
        -218.09
      ],
      [
        0,
        0,
        -148
      ]
    ],
    "controlPoints": [
      [
        0,
        -70
      ],
      [
        0,
        0
      ],
      [
        0,
        80
      ],
      [
        0,
        180
      ],
      [
        -1.17,
        283.47
      ],
      [
        35.88,
        379.66
      ],
      [
        125.18,
        437.29
      ],
      [
        223.37,
        429.28
      ],
      [
        318.58,
        368.11
      ],
      [
        410.09,
        339.85
      ],
      [
        510.02,
        387.37
      ],
      [
        605.57,
        350.29
      ],
      [
        648.05,
        261.12
      ],
      [
        619.35,
        159.38
      ],
      [
        531.45,
        102.44
      ],
      [
        451.24,
        38.92
      ],
      [
        467.07,
        -55.67
      ],
      [
        560.02,
        -111.16
      ],
      [
        621.72,
        -192.45
      ],
      [
        582.31,
        -278.01
      ],
      [
        483.92,
        -328.32
      ],
      [
        381.64,
        -324.74
      ],
      [
        276.15,
        -299.61
      ],
      [
        176.1,
        -265.47
      ],
      [
        77.7,
        -270.12
      ],
      [
        12.3,
        -218.09
      ],
      [
        0,
        -148
      ]
    ],
    "features": {
      "itemRows": [
        0.125,
        0.2757,
        0.416,
        0.5771,
        0.7162,
        0.8642
      ],
      "boostPads": [
        {
          "t": 0.1318,
          "lat": -0.5
        },
        {
          "t": 0.282,
          "lat": 0.5
        },
        {
          "t": 0.4608,
          "lat": -0.5
        },
        {
          "t": 0.6086,
          "lat": 0.5
        },
        {
          "t": 0.7939,
          "lat": 0
        }
      ],
      "ramps": [
        {
          "t": 0.293,
          "hw": 0.75,
          "h": 1.8
        },
        {
          "t": 0.6255,
          "hw": 0.72,
          "h": 1.7
        }
      ],
      "overpass": null,
      "lake": null
    },
    "metrics": {
      "lengthMeters": 2683.9,
      "startStraightMeters": 150,
      "minClearanceMeters": 110.68,
      "minTurnRadiusMeters": 42.57,
      "maxGradePct": 3.76,
      "elevationSpanMeters": 16.13,
      "overpassClearanceMeters": null
    }
  },
  {
    "id": "sandstorm-canyon-openworld",
    "order": 11,
    "nameZh": "沙海狂风峡谷",
    "nameEn": "Sandstorm Canyon",
    "trackMode": "openworld_offroad",
    "archetype": "openworld_sand_canyon",
    "archetypeLabel": "大世界·沙海狂风峡谷",
    "seed": 15801,
    "unlock": {
      "type": "always",
      "target": 0,
      "descZh": "大世界直达（默认解锁）"
    },
    "interior": false,
    "surfaceZh": "沙丘/赤岩峡谷/干涸河床/盐碱起跑坪",
    "roadWidth": 16,
    "laps": 2,
    "timeLimitSeconds": 420,
    "controlPoints3d": [
      [
        0,
        0,
        620
      ],
      [
        110,
        0,
        570
      ],
      [
        220,
        0,
        520
      ],
      [
        350,
        0,
        440
      ],
      [
        480,
        0,
        360
      ],
      [
        520,
        0,
        230
      ],
      [
        560,
        0,
        100
      ],
      [
        490,
        0,
        -40
      ],
      [
        420,
        0,
        -180
      ],
      [
        310,
        0,
        -300
      ],
      [
        200,
        0,
        -420
      ],
      [
        60,
        0,
        -490
      ],
      [
        -80,
        0,
        -560
      ],
      [
        -230,
        0,
        -520
      ],
      [
        -380,
        0,
        -480
      ],
      [
        -470,
        0,
        -350
      ],
      [
        -560,
        0,
        -220
      ],
      [
        -580,
        0,
        -70
      ],
      [
        -600,
        0,
        80
      ],
      [
        -510,
        0,
        220
      ],
      [
        -420,
        0,
        360
      ],
      [
        -310,
        0,
        460
      ],
      [
        -200,
        0,
        560
      ],
      [
        -100,
        0,
        590
      ]
    ],
    "controlPoints": [
      [
        0,
        620
      ],
      [
        110,
        570
      ],
      [
        220,
        520
      ],
      [
        350,
        440
      ],
      [
        480,
        360
      ],
      [
        520,
        230
      ],
      [
        560,
        100
      ],
      [
        490,
        -40
      ],
      [
        420,
        -180
      ],
      [
        310,
        -300
      ],
      [
        200,
        -420
      ],
      [
        60,
        -490
      ],
      [
        -80,
        -560
      ],
      [
        -230,
        -520
      ],
      [
        -380,
        -480
      ],
      [
        -470,
        -350
      ],
      [
        -560,
        -220
      ],
      [
        -580,
        -70
      ],
      [
        -600,
        80
      ],
      [
        -510,
        220
      ],
      [
        -420,
        360
      ],
      [
        -310,
        460
      ],
      [
        -200,
        560
      ],
      [
        -100,
        590
      ]
    ],
    "world": {
      "sizeM": 1600,
      "playableHalfM": 720,
      "heightSeed": 15801,
      "zones": [
        "salt_flat",
        "dunes_east",
        "red_canyon",
        "dry_basin",
        "west_dunes"
      ]
    },
    "beaconGates": [
      {
        "order": 1,
        "name": "G01",
        "x": 0,
        "z": 620,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 2,
        "name": "G02",
        "x": 220,
        "z": 520,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 3,
        "name": "G03",
        "x": 480,
        "z": 360,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 4,
        "name": "G04",
        "x": 560,
        "z": 100,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 5,
        "name": "G05",
        "x": 420,
        "z": -180,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 6,
        "name": "G06",
        "x": 200,
        "z": -420,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 7,
        "name": "G07",
        "x": -80,
        "z": -560,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 8,
        "name": "G08",
        "x": -380,
        "z": -480,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 9,
        "name": "G09",
        "x": -560,
        "z": -220,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 10,
        "name": "G10",
        "x": -600,
        "z": 80,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 11,
        "name": "G11",
        "x": -420,
        "z": 360,
        "halfWidthM": 18,
        "heightM": 12
      },
      {
        "order": 12,
        "name": "G12",
        "x": -200,
        "z": 560,
        "halfWidthM": 18,
        "heightM": 12
      }
    ],
    "features": {
      "airdrops": [
        {
          "id": "A01",
          "type": "shield",
          "x": 250,
          "z": 505,
          "respawnS": 30
        },
        {
          "id": "A02",
          "type": "shield",
          "x": 545,
          "z": 105,
          "respawnS": 30
        },
        {
          "id": "A03",
          "type": "armor",
          "x": 430,
          "z": -160,
          "respawnS": 30
        },
        {
          "id": "A04",
          "type": "armor",
          "x": -590,
          "z": 55,
          "respawnS": 30
        },
        {
          "id": "A05",
          "type": "nitro",
          "x": 190,
          "z": -400,
          "respawnS": 30
        },
        {
          "id": "A06",
          "type": "nitro",
          "x": -395,
          "z": -470,
          "respawnS": 30
        },
        {
          "id": "A07",
          "type": "weapon",
          "x": -95,
          "z": -545,
          "respawnS": 30
        },
        {
          "id": "A08",
          "type": "weapon",
          "x": -350,
          "z": 445,
          "respawnS": 30
        }
      ],
      "duneRamps": [
        {
          "x": 350,
          "z": 440,
          "headingDeg": 0,
          "lengthM": 60,
          "heightM": 5,
          "widthM": 24
        },
        {
          "x": 530,
          "z": 240,
          "headingDeg": 0,
          "lengthM": 60,
          "heightM": 5,
          "widthM": 24
        },
        {
          "x": -320,
          "z": 470,
          "headingDeg": 0,
          "lengthM": 60,
          "heightM": 5,
          "widthM": 24
        }
      ],
      "sceneryAnchors": [
        {
          "asset": "crashed_starship_hull",
          "x": -660,
          "z": -660,
          "scale": 1.6
        },
        {
          "asset": "sky_ladder_tower",
          "x": 680,
          "z": -650,
          "scale": 1.4
        },
        {
          "asset": "radar_obelisk",
          "x": 700,
          "z": 520,
          "scale": 1.3
        },
        {
          "asset": "cooling_tower",
          "x": -690,
          "z": 610,
          "scale": 1.5
        },
        {
          "asset": "broken_bridge_pillars",
          "x": 40,
          "z": -720,
          "scale": 1.4
        }
      ],
      "weather": {
        "firstGustDelayS": 12,
        "gustIntervalS": [
          18,
          28
        ],
        "gustDurationS": [
          6,
          9
        ],
        "windDirDeg": 78,
        "windDirJitterDeg": 18,
        "windSpeedMps": [
          8,
          13
        ],
        "fogNearGust": 40,
        "fogFarGust": 130
      }
    },
    "metrics": {
      "routeLengthM": 3539,
      "gatesPerLap": 12,
      "lapsDefault": 2,
      "lapsMax": 3,
      "racers": [
        8,
        16
      ]
    },
    "palette": {
      "sky": "#b3653f",
      "ground": "#8a6242",
      "edge": "#c08a58",
      "fogNear": 110,
      "fogFar": 300
    }
  }
];

export const LEVEL_COUNT = LEVEL_CATALOG.length;

export function findLevelById(levelId) {
  return LEVEL_CATALOG.find(level => level.id === levelId) ?? LEVEL_CATALOG[0];
}

export function findLevelByIndex(index) {
  return LEVEL_CATALOG[index] ?? LEVEL_CATALOG[0];
}
