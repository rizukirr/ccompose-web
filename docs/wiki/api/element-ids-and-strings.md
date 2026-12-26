# Element ids and strings

Elements are identified by a hash of their id string. Use a string literal for fixed elements, `CC_IdI` or `CC_IdF` for ids built at runtime, such as rows in a loop, and `CC_SID` to turn a runtime string into an id for Clay calls.

## Example

```c
static void rows(int count) {
    Column("Rows") {
        for (int i = 0; i < count; ++i) {
            if (CC_Clicked(CC_IdI("row", i))) select_row(i);
            Button(CC_IdI("row", i), .layout = { .padding = PadAll(4) }) {
                Text(CC_IdF("Row %d", i));
            }
        }
    }
    // Hit-test row 3 again without any buffer
    if (CC_Hovered(CC_IdI("row", 3))) { /* ... */ }
}
```

## Reference

| Name | Form | What it does | Page |
| --- | --- | --- | --- |
| `CC_IdI` | `const char *CC_IdI(label, index)` | The interned string `"label[index]"`, for rows and grid cells. Pass it to any widget and to `CC_Clicked`, `CC_Hovered` and `CC_ElementDataOf`. | [Containers](../Containers.md#id-guidance) |
| `CC_IdF` | `const char *CC_IdF(const char *fmt, ...)` | Format an id like `printf` and intern it. Valid until `CC_Shutdown`. Build ids from a bounded set, since every distinct one is kept. | [Containers](../Containers.md#id-guidance) |
| `CC_IDI` | `CC_ElementId CC_IDI("label", index)` | Clay's hashed id for a label plus an index, for raw `CLAY({ ... })` blocks. Does not match `CC_IdI`. | [Containers](../Containers.md#id-guidance) |
| `CC_SID` | `CC_ElementId CC_SID(CC_String s)` | Id from a runtime string. | [Containers](../Containers.md#id-guidance) |
| `CLAY_ID` | `CC_ElementId CLAY_ID("label")` | Clay's id from a literal. Use `.id` for `.floating.parentId`. | [Floating](../Floating.md#dropdown-attached-by-id) |
| `CC_StrIntern` | `CC_String (const char *s)` | Copy a runtime string into permanent storage, so it stays valid after your buffer is reused. Every distinct string is kept until `CC_Shutdown`. `Text` copies its argument, so it does not need this. | [Architecture](../Architecture.md) |
