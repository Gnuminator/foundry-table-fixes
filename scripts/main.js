import { TARGET_ID, fixItemResources } from './item-resources.js';

Hooks.once('ready', () => {
  // The same URL the target's own main.js imports from, so we get the same class object.
  const load = () => import(foundry.utils.getRoute(`/modules/${TARGET_ID}/scripts/ItemResources.js`));
  fixItemResources({ game, Hooks, load }).catch(error =>
    console.error(`Table Fixes | could not fix ${TARGET_ID}:`, error)
  );
});
