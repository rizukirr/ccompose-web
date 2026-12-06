# API reference

Look up public macros, functions, types, and constants from `ccompose.h` by purpose. Each page covers one area, and each row links to the guide page with examples. Names marked *raylib only* are unavailable in headless builds (`-DCCOMPOSE_BACKEND_RAYLIB=OFF`).

Names starting with `CC__` (two underscores) or ending in `_`, such as `CC_BOX_IMPL_`, support macro expansion. Treat them as internal.

| Page | Covers |
| --- | --- |
| [Lifecycle and window](./api/lifecycle-and-window.md) | Init, frame loop, shutdown, window size, flags, background, idle redraw, time and screenshots. |
| [Fonts](./api/fonts.md) | Loading fonts and the global font, size and color. |
| [Containers](./api/containers.md) | `Column`, `Row`, `Box`, `Element`, `Button` and their runtime hooks. |
| [Text](./api/text.md) | The `Text` leaf and its default size. |
| [Text input](./api/text-input.md) | `TextInput`, its options, events, focus and the `CC_TextEdit` state. |
| [Toggle and segmented](./api/toggle-and-segmented.md) | `Toggle` switches and `Segmented` controls with their options. |
| [Stepper](./api/stepper.md) | The `Stepper` number control and its options. |
| [Popup, dropdown and date picker](./api/popup-and-dropdown.md) | `Popup`, its open and close functions, the `Dropdown` select and the `DatePicker` calendar. |
| [Toast](./api/toast.md) | `CC_ShowToast` and the `Toast` message that floats at the bottom of the window. |
| [Images](./api/images.md) | `Image`, scale modes and texture loading. Raylib only. |
| [Spacers and dividers](./api/spacers-and-dividers.md) | `HSpacer`, `VSpacer`, `Spacer`, `HDivider`, `VDivider`. |
| [Progress indicators](./api/progress-indicators.md) | `LinearProgress`, `CircularProgress` and indeterminate mode. |
| [Shadow](./api/shadow.md) | `Shadow` and its options. |
| [Custom drawing](./api/custom-drawing.md) | `Draw`, `DrawRow`, `DrawColumn`, the drawing helpers and the draw-slot pool. |
| [Input](./api/input.md) | Keyboard and mouse state, shortcuts and the `CC_KEY_*` constants. |
| [Interaction](./api/interaction.md) | `CC_Hovered`, `CC_Clicked`, element layout data and button feedback. |
| [Scroll and clip](./api/scroll-and-clip.md) | `CC_ScrollUpdate`, `CC_Scroll` and the `Clip` shorthands. |
| [Floating](./api/floating.md) | `FloatOnParent`, `FloatOnRoot`, attach modes and points. |
| [Sizing, padding and alignment sugar](./api/sizing-padding-and-alignment-sugar.md) | `Fit`, `Grow`, `Fixed`, `Percent`, padding and child alignment helpers. |
| [Color, border and radius sugar](./api/color-border-and-radius-sugar.md) | `Color`, `ColorHex`, border width and corner radius helpers. |
| [Transitions](./api/transitions.md) | `DefineTransition`, effects, easings and transition enums. |
| [Tasks](./api/tasks.md) | `CC_Spawn`, progress, cancel and the `done` callback for work off the UI thread. |
| [Element ids and strings](./api/element-ids-and-strings.md) | `CC_IdI`, `CC_IdF`, `CC_IDI`, `CC_SID`, `CLAY_ID` and `CC_StrIntern`. |
| [Type aliases](./api/type-aliases.md) | Every `CC_` type and the Clay type it maps to. |
| [Enum value aliases](./api/enum-value-aliases.md) | Every `CC_` enum value and the field it belongs to. |
| [Compile-time constants](./api/compile-time-constants.md) | Fixed values and overridable defaults. |
