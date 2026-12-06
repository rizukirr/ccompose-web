# Stepper

`Stepper` is a minus button, the value as text and a plus button in a row, for whole numbers such as a count or a quantity. It keeps no state of its own: you pass a pointer to your `int`, it changes it on the frame a button is pressed, and it returns true on that frame when the value changed. Every option left zero gets the default in the table. Declared in `ccompose/stepper.h`.

## Example

```c
static int guests = 2;
static int volume = 50;

static void settings(void) {
    if (Stepper("guests", &guests, .min = 1, .max = 12))
        update_table(guests);
    Stepper("volume", &volume, .min = 0, .max = 100, .step = 5,
            .buttonColor = ColorHex(0x2A2A30));
}
```

When `.min` or `.max` is non-zero the value is clamped to `[min, max]`, so leaving both at `0` means unbounded. A press that cannot move the value, at a bound or at the `int` range, returns false. A `NULL` value draws `0` and never changes.

The row carries the id, and the buttons carry `"<id>.dec"` and `"<id>.inc"`. They are opened like `Button`, so they get its hover and press feedback, and `CC_Hovered(CC_IdF("%s.inc", "guests"))` asks about the plus button. The press is read from Clay's pointer state, so headless apps and tests drive it with `Clay_SetPointerState`. At most 128 steppers can be drawn in one frame, because the value text is formatted into a fixed ring of 128 buffers.

## Reference

| Name | Form | What it does |
| --- | --- | --- |
| `Stepper` | `bool Stepper("id", int *value, .field = ...)` | Lowers `*value` by `.step` on minus and raises it on plus. Returns true on the frame the value changed. |
| `CC_Stepper` | `bool (const char *id, int *value, CC_StepperOpts opts)` | Function behind `Stepper`. |

### Options

| Field | Default |
| --- | --- |
| `.min`, `.max` | both `0`, unbounded. Set either to clamp to `[min, max]`. |
| `.step` | `1`, the amount per press |
| `.sizing` | width `Fit()`, height `Fixed(32)` |
| `.buttonWidth` | `32`, the width of each button |
| `.fontId` | the global font |
| `.fontSize` | the global font size |
| `.padding` | `12`, horizontal padding around the value |
| `.cornerRadius` | `6`, for the track and the buttons |
| `.color` | transparent, the track |
| `.buttonColor` | transparent, the buttons |
| `.textColor` | the global font color, the value |
| `.buttonTextColor` | `.textColor`, the `-` and `+` |
