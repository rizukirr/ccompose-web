# Custom drawing

`Draw` creates a container whose final position and size are handed to your callback, so you can draw inside a box that ccompose lays out, with ccompose's drawing helpers or with raylib.

## Example

```c
static void paint_bars(CC_BoundingBox bb, void *user) {
    const float *values = user;                      // your own data
    float w = bb.width / 3;
    for (int i = 0; i < 3; ++i) {
        float h = bb.height * values[i];
        CC_FillRect((CC_BoundingBox){ bb.x + i * w, bb.y + bb.height - h, w - 4, h },
                    ColorHex(0x66BFFF));
    }
}

static float values[3] = { 0.3f, 0.8f, 0.5f };

static void chart(void) {
    Draw("Chart", paint_bars, values,
         .layout = { .sizing = { Grow(), Fixed(120) } }) {}
}
```

## Reference

| Name | Form | What it does | Page |
| --- | --- | --- | --- |
| `Draw` | `Draw("id", CC_DrawFn fn, void *user, .field = ...) { }` | A `Column` whose final bounding box is passed to your callback, so you can draw into it with raylib. | [Custom drawing](../Custom-Drawing.md) |
| `DrawRow` | `DrawRow("id", fn, user, ...) { }` | Same, with children flowing left to right. | [Custom drawing](../Custom-Drawing.md#leaf-vs-block-form) |
| `DrawColumn` | `DrawColumn("id", fn, user, ...) { }` | Same as `Draw`. | [Custom drawing](../Custom-Drawing.md#leaf-vs-block-form) |
| `CC_DrawFn` | `void (*)(CC_BoundingBox bb, void *user)` | Callback type. `bb` is in screen pixels. | [Custom drawing](../Custom-Drawing.md#callback-signature) |
| `CC_AcquireDrawSlot` | `CC_DrawSlot *(CC_DrawFn fn, void *user)` | Pool call behind the macros. Use it to attach a callback to `Element` or another container. Returns `NULL` when the 128-entry pool is full. | [Custom drawing](../Custom-Drawing.md#escape-hatch-attaching-a-callback-to-a-non-draw-element) |
| `CC_DrawSlot` | struct | Pool entry. Don't fill it yourself. | [Custom drawing](../Custom-Drawing.md#slot-pool) |
| `CC_FillRect` | `void (CC_BoundingBox bb, CC_Color color)` | Fill a rectangle. Call inside a callback. No-op headless. | [Custom drawing](../Custom-Drawing.md#drawing-helpers) |
| `CC_FillRoundedRect` | `void (CC_BoundingBox bb, CC_CornerRadius radius, CC_Color color)` | Fill a rectangle with each corner's own radius, clamped to half the shorter side. | [Custom drawing](../Custom-Drawing.md#drawing-helpers) |
| `CC_FillArc` | `void (CC_Vector2 center, float inner_radius, float outer_radius, float start_deg, float end_deg, CC_Color color)` | Fill a ring segment, or a pie slice when `inner_radius` is 0. `0` degrees points right, positive turns clockwise. | [Custom drawing](../Custom-Drawing.md#drawing-helpers) |
| `CC_StrokeLine` | `void (CC_Vector2 from, CC_Vector2 to, float thickness, CC_Color color)` | Draw a line. | [Custom drawing](../Custom-Drawing.md#drawing-helpers) |
| `CC_ToRaylibColor` | `Color (CC_Color c)` | Convert to raylib's `Color`, clamped and rounded. Raylib only. | [Custom drawing](../Custom-Drawing.md#drawing-helpers) |
