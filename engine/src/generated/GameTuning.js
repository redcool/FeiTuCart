// 本文件由 tools/build-data.mjs 从 content/data/*.json 生成，请勿手改。

export const GAME_TUNING = {
  "$comment": "FeiTuCart 全局数值。代码不写死数字，一律读这里生成的模块。改动后运行 node tools/build-data.mjs。",
  "version": "0.0.1",
  "race": {
    "totalLaps": 3,
    "timeLimitSeconds": 150,
    "scorePerMeter": 0.5,
    "scorePerKill": 60,
    "scorePerPickup": 15
  },
  "vehicle": {
    "wheeledAssaultCar": {
      "id": "wheeledAssaultCar",
      "displayNameZh": "轮式突击车",
      "displayNameEn": "Wheeled Assault Car",
      "descriptionZh": "装甲与极速折中，漂移最稳，靠走位活命。",
      "descriptionEn": "Balanced armour and top speed. The steadiest drift; survival comes from positioning.",
      "maxSpeed": 42,
      "boostSpeed": 55,
      "accelerationRate": 2.4,
      "steerAcceleration": 14,
      "driftSlide": 8.5,
      "steerRecover": 3.2,
      "offRoadSpeedRatio": 0.52,
      "offRoadDamagePerSecond": 7,
      "armor": 1,
      "maxHealth": 160,
      "maxEnergy": 100,
      "startEnergy": 60,
      "driftEnergyGain": 10,
      "boostSeconds": 1.15,
      "boostSpeedBonus": 9,
      "lateralLimitPadding": 2.4,
      "holdSecondsCap": 1.3
    }
  },
  "activeVehicleId": "wheeledAssaultCar",
  "laser": {
    "energyPerSecond": 26,
    "heatPerSecond": 44,
    "coolPerSecond": 30,
    "overheatRecoveryThreshold": 34,
    "range": 55,
    "lateralHitWidth": 6.4,
    "damagePerSecond": 78,
    "softeningHeatThreshold": 45,
    "minimumPowerRatio": 0.45
  },
  "pickup": {
    "poolSize": 6,
    "energyGain": 26,
    "scoreGain": 15,
    "spawnMinProgress": 0.04,
    "spawnSpanProgress": 0.16,
    "lateralRatio": 0.7,
    "collectDistanceMeters": 5,
    "collectLateral": 3.2,
    "keepAliveCount": 3,
    "hoverHeight": 1.4
  },
  "enemies": {
    "poolSizePerType": 5,
    "keepAheadCount": 4,
    "spawnMinProgress": 0.05,
    "spawnSpanProgress": 0.12,
    "steelFangHound": {
      "labelZh": "钢牙猎犬",
      "labelEn": "Steel-Fang Hound",
      "maxHealth": 46,
      "chargeSpeed": 9,
      "chaseLateralSpeed": 3.6,
      "contactDistance": 6.2,
      "contactLateral": 3.4,
      "contactDamage": 5
    },
    "machineGunHead": {
      "labelZh": "轻机枪猎头",
      "labelEn": "Light-MG Head",
      "maxHealth": 70,
      "idleSeconds": 1.5,
      "aimSeconds": 1,
      "fireSeconds": 0.75,
      "fireLateralHalfWidth": 4.6,
      "fireRange": 17,
      "damagePerSecond": 10
    },
    "patrolDrone": {
      "labelZh": "无人机",
      "labelEn": "Patrol Drone",
      "maxHealth": 34,
      "dropDelaySeconds": 1.5,
      "blastRadius": 7.5,
      "blastDamage": 12,
      "flyHeight": 6.5
    }
  },
  "pursuer": {
    "$comment": "追击者：死亡细胞（细胞研究所）与丧尸潮（制药公司）共用同一套逻辑。落后进度越多，追赶越快。",
    "startGapProgress": 0.06,
    "baseSpeed": 34,
    "catchUpPerLap": 4,
    "catchDistanceMeters": 7,
    "damagePerSecond": 26,
    "slackGainPerSecond": 0.8
  }
};

export const RACE_RULES = GAME_TUNING.race;
export const VEHICLE_PROFILES = GAME_TUNING.vehicle;
export const ACTIVE_VEHICLE_ID = GAME_TUNING.activeVehicleId;
export const LASER_TUNING = GAME_TUNING.laser;
export const PICKUP_RULES = GAME_TUNING.pickup;
export const ENEMY_TUNING = GAME_TUNING.enemies;
export const PURSUER_RULES = GAME_TUNING.pursuer;
