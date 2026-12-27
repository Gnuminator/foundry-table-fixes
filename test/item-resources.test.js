import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TARGET_ID, fixItemResources } from '../scripts/item-resources.js';

const quiet = { log() {}, warn() {} };

/** Just enough of Foundry's Hooks and game for the fix. */
function fakeFoundry({ active = true, register = true, userId = 'me' } = {}) {
  const writes = [];
  const ItemResources = {
    updateItemResources(item) {
      writes.push(item);
    },
  };
  const Hooks = {
    events: { updateItem: [] },
    on(name, fn) {
      this.events[name].push({ fn });
    },
    off(name, fn) {
      this.events[name] = this.events[name].filter(entry => entry.fn !== fn);
    },
    call(name, ...args) {
      for (const entry of this.events[name]) entry.fn(...args);
    },
  };
  if (register) Hooks.on('updateItem', ItemResources.updateItemResources);
  const game = { user: { id: userId }, modules: new Map([[TARGET_ID, { active }]]) };
  return { writes, Hooks, game, load: async () => ({ ItemResources }), log: quiet };
}

test('writes only for the change this browser made', async () => {
  const env = fakeFoundry();
  assert.equal(await fixItemResources(env), true);
  env.Hooks.call('updateItem', 'theirs', {}, {}, 'someone-else');
  env.Hooks.call('updateItem', 'mine', {}, {}, 'me');
  assert.deepEqual(env.writes, ['mine']);
  assert.equal(env.Hooks.events.updateItem.length, 1);
});

test('does nothing when the module is not active', async () => {
  const env = fakeFoundry({ active: false });
  assert.equal(await fixItemResources(env), false);
  env.Hooks.call('updateItem', 'theirs', {}, {}, 'someone-else');
  assert.deepEqual(env.writes, ['theirs']);
});

test('adds no hook when the one it replaces is gone', async () => {
  const env = fakeFoundry({ register: false });
  assert.equal(await fixItemResources(env), false);
  assert.equal(env.Hooks.events.updateItem.length, 0);
});
