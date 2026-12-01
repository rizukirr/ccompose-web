# Scroll and clip

`.clip` hides whatever overflows an element, and its `.childOffset` scrolls the contents. `CC_ScrollUpdate` moves that offset from the mouse wheel and dragging, and keeps it within the content. Keep the `CC_Scroll` state across frames.

## Example

```c
static CC_Scroll list_scroll;                        // persists across frames

static void list(void) {
    CC_ScrollUpdate(&list_scroll, "List", .vertical = true, .wheel = true, .drag = true);
    Column("List", .layout = { .sizing = { Grow(), Fixed(200) }, .childGap = 4 },
                   .clip = ClipY(list_scroll.offset)) {
        for (int i = 0; i < 50; ++i) {
            char row[16];
            snprintf(row, sizeof row, "Row %d", i);
            Text(row);
        }
    }
}
```

## Reference

| Name | Form | What it does | Page |
| --- | --- | --- | --- |
| `CC_ScrollUpdate` | `CC_ScrollUpdate(CC_Scroll *s, "id", .horizontal, .vertical, .wheel, .drag, .wheelSpeed, .noClamp)` | Drive a scroll offset from wheel and drag input, clamped to the content. Call before the element. No-op headless. | [Scroll and clip](../Scroll.md#cc_scroll) |
| `CC_Scroll` | `struct { CC_Vector2 offset; bool dragging; }` | Your persistent scroll state. Feed `offset` into `.clip`. | [Scroll and clip](../Scroll.md#cc_scroll) |
| `CC_ScrollConfig` | struct | Fields for `CC_ScrollUpdate`. `wheelSpeed` defaults to 40 px. | [Scroll and clip](../Scroll.md#cc_scrollconfig-designated-init-into-cc_scrollupdate) |
| `ClipX` | `.clip = ClipX(CC_Vector2 offset)` | Clip and scroll horizontally. | [Scroll and clip](../Scroll.md#clip-shorthands) |
| `ClipY` | `.clip = ClipY(offset)` | Clip and scroll vertically. | [Scroll and clip](../Scroll.md#clip-shorthands) |
| `ClipXY` | `.clip = ClipXY(offset)` | Both axes. | [Scroll and clip](../Scroll.md#clip-shorthands) |
