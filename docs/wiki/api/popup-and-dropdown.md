# Popup and dropdown

`Popup` is a block that shows its children only while it is open, floating above the layout. `Dropdown` is a ready-made select built on it: it shows the chosen label and opens a list of every label below it. Declared in `ccompose/popup.h`.

## Example

```c
static const char *const sizes[] = { "Small", "Medium", "Large" };
static int size = 1;

static void toolbar(void) {
    Row("Toolbar", .layout = { .childGap = 8 }) {
        if (Dropdown("size", sizes, 3, &size)) apply_size(size);

        if (CC_Clicked("menu")) CC_PopupToggle("menu.popup");
        Button("menu", .layout = { .padding = PadAll(8) }) {
            Text("More");
            Popup("menu.popup", .backgroundColor = ColorHex(0xFFFFFF),
                  .cornerRadius = RadiusAll(6),
                  .layout = { .padding = PadAll(8), .childGap = 4 }) {
                if (CC_Clicked("export")) { export_file(); CC_PopupClose(); }
                Button("export") { Text("Export"); }
            }
        }
    }
}
```

## Popup

A popup is attached by default to the element it is declared in, with its top left on that element's bottom left, at `zIndex` 100 and outside the parent's clipping. Its children stack top to bottom. To place it elsewhere, set `.floating.attachTo`, and then set `.floating.attachPoints` too.

One popup is open at a time, so opening one closes any other. An open popup closes on a pointer press outside it, except the press that opened it, and on Escape. Open and close it from code with the functions below. The children run only while it is open, so a closed popup costs nothing.

## Dropdown

A press on the trigger opens the list. A press on an option sets `*selected`, closes the list and makes `Dropdown` return true on that frame. The list is at least as wide as the trigger.

While the list is open, Up and Down move the highlight, Home and End jump to the ends, Enter picks the highlighted option and Escape closes it. The highlight starts at the current selection. There is no keyboard focus, so the keyboard cannot open the list.

The trigger's id is `id`, the list is the popup `CC_IdF("%s.popup", id)` and option `i` is `CC_IdI(id, i)`, for `CC_Hovered` and `CC_ElementDataOf`. An out-of-range `*selected` shows an empty label. Presses come from Clay's pointer state, so headless tests drive it with `Clay_SetPointerState`.

## Reference

| Name | Form | What it does |
| --- | --- | --- |
| `Popup` | `Popup("id", .field = ...) { ... }` | A floating block whose children run only while the popup `id` is open. Takes the same fields as `Column`. |
| `CC_PopupOpen` | `void (const char *id)` | Open the popup `id`, closing any other. |
| `CC_PopupClose` | `void (void)` | Close the open popup. |
| `CC_PopupToggle` | `void (const char *id)` | Open `id` if it is closed, close it if it is open. |
| `CC_PopupIsOpen` | `bool (const char *id)` | True while `id` is the open popup. |
| `CC_OpenPopup` | `CC_Scope (CC_String id, CC_ElementDeclaration decl)` | Runtime hook behind `Popup`. Returns an inactive scope when the popup is closed or closes this frame. |
| `Dropdown` | `bool Dropdown("id", const char *const *labels, int count, int *selected, .field = ...)` | A select. Sets `*selected` and returns true on the frame an option is picked. |
| `CC_Dropdown` | `bool (const char *id, const char *const *labels, int count, int *selected, CC_DropdownOpts opts)` | Function behind `Dropdown`. |

### `Dropdown` options

| Field | Default |
| --- | --- |
| `.sizing` | width `Fit()`, height `Fixed(32)` |
| `.fontId` | the global font |
| `.fontSize` | the global font size |
| `.padding` | `10`, left and right |
| `.cornerRadius` | `6`, for the trigger and the list |
| `.color` | transparent, the trigger background |
| `.textColor` | the global font color |
| `.popupColor` | white, the list background |
| `.highlightColor` | `.textColor` at 15% of its alpha |
| `.highlightTextColor` | `.textColor` |
