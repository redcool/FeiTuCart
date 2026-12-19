// Wave 2 upgrade input: P1/P2 keyboard hotkeys plus D-pad UP/DOWN on any gamepad slot (1P~4P).
// Keeps main.js thin and lets 3P/4P gamepad-only drivers trigger Lv2/Lv3 upgrades without a keyboard.

const RACE_STATES = new Set(['racing', 'countdown', 'intro', 'finished']);
const KEYMAP = [
  { armor: ['KeyQ', 'Digit1'], weapon: ['KeyR', 'Digit2'] },
  { armor: ['Comma', 'Numpad1'], weapon: ['Period', 'Numpad2'] },
];

export function installUpgradeKeyboard({ getWorld, getState } = {}) {
  const onKeyDown = (event) => {
    if (event.repeat) return;
    const state = typeof getState === 'function' ? getState() : null;
    const world = typeof getWorld === 'function' ? getWorld() : null;
    if (!RACE_STATES.has(state) || world?.mode !== 'race' || !world.upgrades || !world.players?.length) return;
    for (let slot = 0; slot < Math.min(2, world.players.length); slot += 1) {
      const entry = KEYMAP[slot];
      const kind = entry.armor.includes(event.code) ? 'armor' : entry.weapon.includes(event.code) ? 'weapon' : null;
      if (kind) {
        try { world.upgrades.tryUpgrade(world.players[slot], kind); } catch (error) { console.warn('[upgrade-input] key failed', error); }
        break;
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}

/** Per-frame poll: handles gamepad D-pad upgrades for all local slots (and 1P gamepad). */
export function pollUpgradeInputs(world) {
  if (!world || !world.upgrades || !world.players?.length) return;
  const { upgrades, players, inputRouter } = world;
  if (inputRouter) {
    for (let slot = 0; slot < players.length; slot += 1) {
      if (inputRouter.consumePressed(slot, 'upgradeArmor')) upgrades.tryUpgrade(players[slot], 'armor');
      if (inputRouter.consumePressed(slot, 'upgradeWeapon')) upgrades.tryUpgrade(players[slot], 'weapon');
    }
    return;
  }
  const controller = typeof window.__ftInputController === 'function' ? window.__ftInputController() : null;
  if (!controller) return;
  if (controller.consumePressed('upgradeArmor')) upgrades.tryUpgrade(players[0], 'armor');
  if (controller.consumePressed('upgradeWeapon')) upgrades.tryUpgrade(players[0], 'weapon');
}

export function describeUpgradeInputs() {
  return {
    keyboard: [
      { slot: 0, armor: KEYMAP[0].armor.slice(), weapon: KEYMAP[0].weapon.slice() },
      { slot: 1, armor: KEYMAP[1].armor.slice(), weapon: KEYMAP[1].weapon.slice() },
    ],
    gamepad: { allSlots: true, armor: 'D-pad UP (12)', weapon: 'D-pad DOWN (13)' },
  };
}
