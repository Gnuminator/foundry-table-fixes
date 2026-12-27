# Table Fixes

A small Foundry VTT module (v14, dnd5e) that works around bugs in other modules while their
authors have not fixed them. Each fix only does something when the module it fixes is active, and
none of the other module's files are changed.

## Fixes

### 5e - Resource trackers (`dnd5e-item-resources`)

When the uses of an item change, every connected browser tries to save the module's data on
that character. Players who do not own the character see
"User NAME lacks permission to update Actor". With this fix only the browser that made the change
saves it. The bug is [reported upstream](https://github.com/misthero/dnd5e-item-resources/issues/8);
remove this module once that is fixed.

Not covered: the same module can also write while drawing a character sheet, to tidy its own
saved data. That could only raise the error for someone who can open a sheet they do not own, for example a
player with Observer permission.

## Install

In Foundry's setup screen, **Install Module**, paste this manifest URL, then enable **Table Fixes**
in your world:

```text
https://github.com/Gnuminator/foundry-table-fixes/releases/latest/download/module.json
```

## Test

```bash
npm test
```

MIT licence.
