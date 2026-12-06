# Toggle and segmented

`Toggle` is an on/off switch and `Segmented` a row of segments with one selected. Both keep no state of their own: you pass a pointer to yours, they change it on the frame the pointer is pressed, and they return true on that frame. Every option left zero gets the default in the table. Declared in `ccompose/toggle.h`.

## Example

```c
static bool dark = false;
static int range = 0;
static const char *const ranges[] = { "Day", "Week", "Month" };

static void settings(void) {
    Row("Theme", .layout = { .childGap = 12,
                             .childAlignment = ChildAlign(.y = AlignYCenter()) }) {
        Text("Dark theme");
        if (Toggle("dark", &dark)) apply_theme(dark);
    }
    if (Segmented("range", ranges, 3, &range, .sizing = { Grow(), Fixed(36) }))
        reload(range);
}
```

The toggle's track carries its id, so `CC_Hovered("dark")` works. The segmented row carries its id and segment `i` carries `CC_IdI(id, i)`, so `CC_Hovered(CC_IdI("range", 1))` asks about the middle segment. `Segmented` draws nothing when `labels` is `NULL` or `count` is not positive.

The press is read from Clay's pointer state, which the raylib backend feeds every frame, so headless apps and tests drive both with `Clay_SetPointerState`.

## Reference

| Name | Form | What it does |
| --- | --- | --- |
| `Toggle` | `bool Toggle("id", bool *on, .field = ...)` | A pill track with a round knob, on the right when on. Flips `*on` and returns true on the frame it is pressed. |
| `Segmented` | `bool Segmented("id", const char *const *labels, int count, int *selected, .field = ...)` | One segment per label. Sets `*selected` to the pressed segment and returns true on that frame. |
| `CC_Toggle` | `bool (const char *id, bool *on, CC_ToggleOpts opts)` | Function behind `Toggle`. |
| `CC_Segmented` | `bool (const char *id, const char *const *labels, int count, int *selected, CC_SegmentedOpts opts)` | Function behind `Segmented`. |

### `Toggle` options

| Field | Default |
| --- | --- |
| `.width` | `44`, the track width |
| `.height` | `24`, the track height |
| `.knobInset` | `3`, the gap between knob and track edge |
| `.onColor` | the global font color, the track when on |
| `.offColor` | `.onColor` at 25% alpha, the track when off |
| `.knobColor` | white |

### `Segmented` options

| Field | Default |
| --- | --- |
| `.sizing` | width `Fit()`, height `Fixed(32)` |
| `.fontId` | the global font |
| `.fontSize` | the global font size |
| `.padding` | `12`, horizontal padding per segment |
| `.cornerRadius` | `6`, for the track and the segments |
| `.color` | transparent, the track |
| `.selectedColor` | the global font color, the selected segment |
| `.textColor` | the global font color, the labels |
| `.selectedTextColor` | white, the selected label |
