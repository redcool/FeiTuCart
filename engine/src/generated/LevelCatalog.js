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
    "scale": 1,
    "warp": {
      "amplitude": 0,
      "frequency": 1,
      "phase": 0
    },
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
    "controlPoints": [
      [
        0,
        0
      ],
      [
        96,
        -26
      ],
      [
        186,
        -8
      ],
      [
        242,
        48
      ],
      [
        258,
        136
      ],
      [
        218,
        208
      ],
      [
        136,
        240
      ],
      [
        56,
        224
      ],
      [
        8,
        168
      ],
      [
        -32,
        184
      ],
      [
        -96,
        160
      ],
      [
        -136,
        88
      ],
      [
        -120,
        16
      ],
      [
        -64,
        -18
      ]
    ]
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
    "scale": 1.06,
    "warp": {
      "amplitude": 12,
      "frequency": 1.5,
      "phase": 0.5
    },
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
    "controlPoints": [
      [
        5.753,
        10.531
      ],
      [
        102.248,
        -34.583
      ],
      [
        201.372,
        -18.073
      ],
      [
        268.223,
        51.635
      ],
      [
        276.32,
        148.225
      ],
      [
        220.773,
        216.241
      ],
      [
        132.165,
        242.741
      ],
      [
        47.748,
        238.416
      ],
      [
        4.632,
        187.696
      ],
      [
        -40.785,
        207.014
      ],
      [
        -103.968,
        173.993
      ],
      [
        -133.538,
        89.37
      ],
      [
        -118.738,
        16.37
      ],
      [
        -65.668,
        -9.388
      ]
    ]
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
    "scale": 0.94,
    "warp": {
      "amplitude": 18,
      "frequency": 2.2,
      "phase": 1.1
    },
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
    "controlPoints": [
      [
        16.042,
        8.165
      ],
      [
        98.91,
        -42.198
      ],
      [
        189.119,
        3.537
      ],
      [
        242.002,
        61.853
      ],
      [
        226.616,
        141.071
      ],
      [
        197.847,
        213.248
      ],
      [
        133.698,
        217.17
      ],
      [
        51.989,
        197.449
      ],
      [
        -9.93,
        163.015
      ],
      [
        -44.776,
        189.776
      ],
      [
        -108.203,
        158.47
      ],
      [
        -127.488,
        74.823
      ],
      [
        -94.896,
        13.484
      ],
      [
        -48.752,
        -0.142
      ]
    ]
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
    "scale": 1.12,
    "warp": {
      "amplitude": 7,
      "frequency": 1.2,
      "phase": 2
    },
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
    "controlPoints": [
      [
        6.365,
        -2.913
      ],
      [
        114.514,
        -35.824
      ],
      [
        214.987,
        -8.504
      ],
      [
        273.925,
        59.25
      ],
      [
        283.523,
        158.682
      ],
      [
        237.696,
        236.577
      ],
      [
        147.815,
        264.391
      ],
      [
        57.075,
        244.204
      ],
      [
        2.105,
        184.509
      ],
      [
        -42.836,
        206.421
      ],
      [
        -114.158,
        185.107
      ],
      [
        -153.522,
        105.557
      ],
      [
        -128.905,
        24.769
      ],
      [
        -64.77,
        -16.642
      ]
    ]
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
    "scale": 1,
    "warp": {
      "amplitude": 8,
      "frequency": 1,
      "phase": 0.4
    },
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
    "controlPoints": [
      [
        3.115,
        7.368
      ],
      [
        96.887,
        -25.168
      ],
      [
        188.449,
        -14.246
      ],
      [
        248.429,
        40.011
      ],
      [
        265.541,
        128.062
      ],
      [
        221.338,
        200.405
      ],
      [
        136.599,
        237.33
      ],
      [
        58,
        228.172
      ],
      [
        14.14,
        175.063
      ],
      [
        -26.864,
        191.992
      ],
      [
        -89.429,
        166.287
      ],
      [
        -128.149,
        91.549
      ],
      [
        -115.631,
        20.761
      ],
      [
        -62.411,
        -10.384
      ]
    ]
  },
  {
    "id": "changan-city-block",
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
    "scale": 1.18,
    "warp": {
      "amplitude": 14,
      "frequency": 1.8,
      "phase": 2.6
    },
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
    "controlPoints": [
      [
        7.217,
        -11.996
      ],
      [
        126.088,
        -28.543
      ],
      [
        228.82,
        1.21
      ],
      [
        277.757,
        50.46
      ],
      [
        298.055,
        150.104
      ],
      [
        270.414,
        246.966
      ],
      [
        173.32,
        295.659
      ],
      [
        80.073,
        254.367
      ],
      [
        13.331,
        185.102
      ],
      [
        -29.185,
        213.332
      ],
      [
        -111.982,
        202.025
      ],
      [
        -174.471,
        115.318
      ],
      [
        -139.314,
        32.505
      ],
      [
        -64,
        -14.76
      ]
    ]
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
    "scale": 1.04,
    "warp": {
      "amplitude": 16,
      "frequency": 2,
      "phase": 3.4
    },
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
    "controlPoints": [
      [
        -4.089,
        -15.469
      ],
      [
        105.213,
        -14.445
      ],
      [
        192.265,
        -5.845
      ],
      [
        236.009,
        35.389
      ],
      [
        272.432,
        125.471
      ],
      [
        241.733,
        207.495
      ],
      [
        148.802,
        265.063
      ],
      [
        70.238,
        232.669
      ],
      [
        21.779,
        160.267
      ],
      [
        -17.604,
        177.177
      ],
      [
        -88.201,
        172.475
      ],
      [
        -153.454,
        106.995
      ],
      [
        -134.203,
        29.6
      ],
      [
        -64.049,
        -24.208
      ]
    ]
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
    "scale": 1.08,
    "warp": {
      "amplitude": 10,
      "frequency": 1.4,
      "phase": 4
    },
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
    "controlPoints": [
      [
        -7.568,
        -6.536
      ],
      [
        99.588,
        -20.244
      ],
      [
        194.256,
        -1.977
      ],
      [
        251.404,
        49.74
      ],
      [
        278.656,
        142.258
      ],
      [
        244.8,
        226.544
      ],
      [
        156.722,
        269.2
      ],
      [
        70.439,
        244.184
      ],
      [
        13.775,
        175.977
      ],
      [
        -27.331,
        189.23
      ],
      [
        -99.742,
        165.513
      ],
      [
        -154.087,
        93.601
      ],
      [
        -138.632,
        13.265
      ],
      [
        -74.398,
        -29.206
      ]
    ]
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
    "scale": 1.1,
    "warp": {
      "amplitude": 12,
      "frequency": 1.6,
      "phase": 4.6
    },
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
    "controlPoints": [
      [
        -11.924,
        -1.346
      ],
      [
        95.839,
        -16.825
      ],
      [
        193.031,
        -13.288
      ],
      [
        258.069,
        40.851
      ],
      [
        293.742,
        137.891
      ],
      [
        248.043,
        218.644
      ],
      [
        151.173,
        270.72
      ],
      [
        66.758,
        256.384
      ],
      [
        20.794,
        185.328
      ],
      [
        -23.904,
        194.325
      ],
      [
        -93.694,
        165.038
      ],
      [
        -149.148,
        92.465
      ],
      [
        -143.76,
        10.031
      ],
      [
        -81.129,
        -31.544
      ]
    ]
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
    "scale": 1.14,
    "warp": {
      "amplitude": 20,
      "frequency": 0.9,
      "phase": 5.2
    },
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
    "controlPoints": [
      [
        -17.669,
        9.37
      ],
      [
        89.805,
        -9.641
      ],
      [
        193.591,
        1.052
      ],
      [
        265.666,
        52.627
      ],
      [
        303.128,
        149.374
      ],
      [
        267.726,
        240.48
      ],
      [
        174.973,
        291.457
      ],
      [
        83.739,
        273.414
      ],
      [
        23.906,
        202.461
      ],
      [
        -19.497,
        212.21
      ],
      [
        -95.942,
        170.995
      ],
      [
        -156.638,
        82.846
      ],
      [
        -152.476,
        2.82
      ],
      [
        -92.168,
        -25.313
      ]
    ]
  }
];

export const LEVEL_COUNT = LEVEL_CATALOG.length;

export function findLevelById(levelId) {
  return LEVEL_CATALOG.find(level => level.id === levelId) ?? LEVEL_CATALOG[0];
}

export function findLevelByIndex(index) {
  return LEVEL_CATALOG[index] ?? LEVEL_CATALOG[0];
}
