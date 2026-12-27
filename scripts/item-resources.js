/**
 * Fix for "5e - Resource trackers" (dnd5e-item-resources), issue 8 upstream:
 * https://github.com/misthero/dnd5e-item-resources/issues/8
 *
 * Its updateItem hook runs in every connected browser and calls actor.update() there, so each
 * player who does not own the actor gets "lacks permission to update Actor". This replaces the
 * hook with one that runs only in the browser that made the change.
 */
export const TARGET_ID = 'dnd5e-item-resources';

export async function fixItemResources({ game, Hooks, load, log = console }) {
  if (!game.modules.get(TARGET_ID)?.active) return false;

  const { ItemResources } = await load();
  const original = ItemResources?.updateItemResources;
  const registered = Hooks.events.updateItem?.some(entry => entry.fn === original);
  if (!original || !registered) {
    log.warn(
      `Table Fixes | ${TARGET_ID} no longer registers the hook this fix replaces. ` +
        'Nothing was changed; check whether the fix is still needed.'
    );
    return false;
  }

  Hooks.off('updateItem', original);
  Hooks.on('updateItem', (item, changes, options, userId) => {
    if (userId !== game.user.id) return;
    return original.call(ItemResources, item, changes, options, userId);
  });
  log.log(`Table Fixes | ${TARGET_ID}: only the browser that changes an item now writes its bar.`);
  return true;
}
