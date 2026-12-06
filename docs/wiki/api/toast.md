# Toast

A toast is one short message, such as "Saved", that floats at the bottom centre of the window for a few seconds. Show it from anywhere with `CC_ShowToast`, and draw it once per frame with `Toast`. ccompose keeps the message and its deadline, and asks for frames until the deadline, so the toast goes away on time even while the app [idles](../Lifecycle.md#redrawing-only-when-needed). Declared in `ccompose/toast.h`.

## Example

```c
static void saved(CC_Task t, void *arg) {           // CC_Spawn done callback
    CC_ShowToast("Saved", 2.0);
}

static void frame(void) {
    CC_Begin();
    Column("Root", .layout = { .sizing = { Grow(), Grow() } }) {
        if (CC_Clicked("save")) CC_Spawn(save_file, saved, &doc);
        Button("save", .layout = { .padding = PadAll(8) }) { Text("Save"); }

        Toast(.backgroundColor = Color(40, 40, 40, 230),
              .textColor       = Color(255, 255, 255, 255));
    }
    CC_End();
}
```

One toast shows at a time. A new `CC_ShowToast` replaces the one on screen, and `CC_ShowToast(NULL, 0)` hides it. The text is copied, up to 255 bytes, so a temporary buffer is fine. `Toast` can sit anywhere inside the layout, because it floats at the window's bottom edge above everything else.

## Reference

| Name | Form | What it does |
| --- | --- | --- |
| `CC_ShowToast` | `void (const char *message, double seconds)` | Show `message` for `seconds`, or 3 seconds when `seconds` is 0 or less. Replaces the current toast. `NULL` hides it. |
| `Toast` | `bool Toast(.field = ...)` | Draw the toast while it is showing and return true. Returns false and draws nothing once its time has run out, or before any `CC_ShowToast`. |
| `CC_Toast` | `bool (CC_ToastOpts opts)` | Function behind `Toast`. |

### Options

| Field | Default |
| --- | --- |
| `.backgroundColor` | `Color(40, 40, 40, 230)` |
| `.textColor` | white |
| `.fontId` | the global font |
| `.fontSize` | the global font size |
| `.padding` | 16 left and right, 10 top and bottom |
| `.cornerRadius` | 8 on every corner |
| `.bottom` | `24`, the gap to the window's bottom edge |
| `.zIndex` | `100` |
