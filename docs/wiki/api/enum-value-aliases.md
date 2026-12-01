# Enum value aliases

Every Clay enum value has a `CC_` name. Use them for fields that take a fixed set of options.

## Example

```c
static void enums_demo(bool vertical) {
    Element(vertical ? CC_TOP_TO_BOTTOM : CC_LEFT_TO_RIGHT, "Flow") {
        Text("Wrapped and centered text", .wrapMode = CC_TEXT_WRAP_WORDS,
                                          .textAlignment = CC_TEXT_ALIGN_CENTER);
    }
    Column("Scrim", .floating = { .attachTo = CC_ATTACH_TO_ROOT,
                                  .pointerCaptureMode = CC_POINTER_CAPTURE_MODE_PASSTHROUGH }) {}
}
```

## Reference

| ccompose | Field |
| --- | --- |
| `CC_LEFT_TO_RIGHT`, `CC_TOP_TO_BOTTOM` | `.layout.layoutDirection`, first argument of `Element` |
| `CC_SIZING_TYPE_FIT`, `CC_SIZING_TYPE_GROW`, `CC_SIZING_TYPE_PERCENT`, `CC_SIZING_TYPE_FIXED` | `CC_SizingAxis.type`, when inspecting sizing. Prefer `Fit()` and friends when writing it. |
| `CC_ALIGN_X_LEFT`, `CC_ALIGN_X_CENTER`, `CC_ALIGN_X_RIGHT` | `.childAlignment.x`. Same as `AlignXStart()` / `AlignXCenter()` / `AlignXEnd()`. |
| `CC_ALIGN_Y_TOP`, `CC_ALIGN_Y_CENTER`, `CC_ALIGN_Y_BOTTOM` | `.childAlignment.y`. Same as `AlignYStart()` / `AlignYCenter()` / `AlignYEnd()`. |
| `CC_TEXT_WRAP_WORDS` *(default)*, `CC_TEXT_WRAP_NEWLINES`, `CC_TEXT_WRAP_NONE` | `Text` `.wrapMode` ([Text](../Text.md#wrapping)) |
| `CC_TEXT_ALIGN_LEFT` *(default)*, `CC_TEXT_ALIGN_CENTER`, `CC_TEXT_ALIGN_RIGHT` | `Text` `.textAlignment` ([Text](../Text.md#alignment)) |
| `CC_ATTACH_TO_*`, `CC_ATTACH_POINT_*` | `.floating` ([Floating](../Floating.md#fields)) |
| `CC_POINTER_CAPTURE_MODE_CAPTURE` *(default)*, `CC_POINTER_CAPTURE_MODE_PASSTHROUGH` | `.floating.pointerCaptureMode`. Passthrough lets clicks reach what is under a floating element. |
| `CC_RENDER_COMMAND_TYPE_CUSTOM` | `CC_RenderCommand.commandType` for `Draw`, `Shadow` and `CircularProgress` output |
| `CC_TRANSITION_*`, `CC_EXIT_TRANSITION_ORDERING_*` | See [Transitions](./transitions.md) |
