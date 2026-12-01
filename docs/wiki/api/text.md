# Text

`Text` adds a text leaf to the current container. It takes any C string, plus optional style fields. Fields you leave out fall back to the global font, size and color set on the [Fonts](./fonts.md) page.

## Example

```c
static void labels(int score) {
    char buf[32];
    snprintf(buf, sizeof buf, "Score: %d", score);   // runtime strings are fine

    Column("Labels", .layout = { .childGap = 4 }) {
        Text("Plain text uses the global style");
        Text(buf, .fontSize = 24, .textColor = ColorHex(0xFFD166));
        Text("A long paragraph that wraps at word boundaries",
             .wrapMode = CC_TEXT_WRAP_WORDS,
             .textAlignment = CC_TEXT_ALIGN_CENTER);
    }
}
```

## Reference

| Name | Form | What it does | Page |
| --- | --- | --- | --- |
| `Text` | `Text(const char *str, .field = ...)` | Text leaf. Fields are `CC_TextElementConfig`: `.fontId`, `.fontSize`, `.textColor`, `.letterSpacing`, `.lineHeight`, `.wrapMode`, `.textAlignment`. Unset font, size and color fall back to the globals. | [Text](../Text.md) |
| `CC_DEFAULT_FONT_SIZE` | `16` | Starting global font size. | [Text](../Text.md#default-font-size) |
