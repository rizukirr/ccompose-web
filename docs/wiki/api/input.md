# Input

Read the keyboard and mouse state of the current frame without including `raylib.h`. Call these between `CC_Begin()` and `CC_End()`. Declared in `ccompose/input.h`. The `CC_KEY_*` and `CC_MOUSE_*` values equal raylib's, so they can be passed to raylib too. Headless builds have no input source, so every query returns false or `{0, 0}`.

## Example

```c
static float zoom = 1.0f;

static void frame(void) {
    if (CC_ShortcutPressed(CC_MOD_CTRL, CC_KEY_EQUAL)) zoom += 0.1f;
    if (CC_ShortcutPressed(CC_MOD_CTRL, CC_KEY_MINUS)) zoom -= 0.1f;
    if (CC_ShortcutPressed(CC_MOD_CTRL, CC_KEY_ZERO))  zoom = 1.0f;
    if (CC_ShortcutPressed(CC_MOD_CTRL | CC_MOD_SHIFT, CC_KEY_Z)) redo();
    else if (CC_ShortcutPressed(CC_MOD_CTRL, CC_KEY_Z))           undo();

    CC_Begin();
    Column("Root") {
        char label[24];
        snprintf(label, sizeof label, "Zoom %.0f%%", zoom * 100);
        Text(label);
        if (CC_MouseDown(CC_MOUSE_RIGHT)) Text("Right button held");
    }
    CC_End();
}
```

`CC_ShortcutPressed` needs the held modifiers to match exactly, so Ctrl+Shift+Z does not also fire a Ctrl+Z shortcut. While a [text input](../Text-Input.md) has focus, it reads its own keys, so check `CC_TextInputFocused` before treating a plain key as a shortcut.

## Reference

| Name | Form | What it does |
| --- | --- | --- |
| `CC_KeyDown` | `bool (CC_Key key)` | True while the key is held this frame. |
| `CC_KeyPressed` | `bool (CC_Key key)` | True on the frame the key went down, without auto-repeat. |
| `CC_ModsDown` | `int (void)` | OR of the `CC_MOD_*` flags whose left or right key is held. |
| `CC_ShortcutPressed` | `bool (int mods, CC_Key key)` | True when `key` is pressed this frame while the held modifiers are exactly `mods`. |
| `CC_MouseDown` | `bool (CC_MouseButton button)` | True while the button is held this frame. |
| `CC_MousePressed` | `bool (CC_MouseButton button)` | True on the frame the button went down. |
| `CC_MouseDelta` | `CC_Vector2 (void)` | Pointer movement since the last frame, in pixels. |
| `CC_WheelDelta` | `CC_Vector2 (void)` | Wheel movement this frame. `y` is the usual vertical wheel. |
| `CC_MouseActive` | `bool (void)` | True when the mouse moved, the wheel moved, or the left, right or middle button was pressed or released this frame. |
| `CC_Key` | enum | `CC_KEY_A` to `CC_KEY_Z`, `CC_KEY_ZERO` to `CC_KEY_NINE`, `CC_KEY_F1` to `CC_KEY_F12`, arrows, `CC_KEY_ENTER`, `CC_KEY_ESCAPE`, `CC_KEY_TAB`, `CC_KEY_BACKSPACE`, `CC_KEY_DELETE`, punctuation such as `CC_KEY_EQUAL` and `CC_KEY_MINUS`, modifier keys and the keypad (`CC_KEY_KP_0` to `CC_KEY_KP_9`, `CC_KEY_KP_ADD`, `CC_KEY_KP_SUBTRACT`, `CC_KEY_KP_ENTER`). |
| `CC_MouseButton` | enum | `CC_MOUSE_LEFT`, `CC_MOUSE_RIGHT`, `CC_MOUSE_MIDDLE`. |
| `CC_MOD_*` | flags | `CC_MOD_SHIFT`, `CC_MOD_CTRL`, `CC_MOD_ALT`, `CC_MOD_SUPER`. Combine with `\|`. |
