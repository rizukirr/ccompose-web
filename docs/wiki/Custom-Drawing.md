# Custom drawing

Use `Draw`, `DrawRow`, or `DrawColumn` to paint custom content inside a rectangle positioned by Clay. Your callback can draw shapes with ccompose's [drawing helpers](#drawing-helpers), or anything else, such as gradients, textures or shaders, through raylib.

## The shape

```c
void paint(CC_BoundingBox bb, void *user);

Draw("canvas", paint, &state,
     .layout = { .sizing = { Grow(), Fixed(200) } },
     .cornerRadius = RadiusAll(8));
```

- `"canvas"` is the element id used for hover, click, and scroll identity.
- `paint` is your callback. It runs once per frame at this element's position in the render command stream.
- `&state` is a `void *` passed to `paint`. It may be `NULL`.
- The remaining arguments are `Clay_ElementDeclaration` fields. ccompose reserves `.custom` for the callback.

Three flavours differ only in child layout direction:

| Macro | Direction | Same as |
| --- | --- | --- |
| `Draw` | top-to-bottom | `Column` |
| `DrawRow` | left-to-right | `Row` |
| `DrawColumn` | top-to-bottom | `Column` |

## Callback signature

```c
typedef void (*CC_DrawFn)(CC_BoundingBox bb, void *user);
```

`bb` is the element's absolute-pixel rectangle (top-left origin, y grows down). Use `bb.x` / `bb.y` / `bb.width` / `bb.height` to position your primitives.

```c
static void paint_progress(CC_BoundingBox bb, void *user) {
    float *pct = (float *)user;         // 0.0 .. 1.0
    CC_FillRect((CC_BoundingBox){ bb.x, bb.y, bb.width * (*pct), bb.height },
                Color(80, 180, 255, 255));
}

static float progress = 0.42f;
Draw("progress", paint_progress, &progress,
     .layout = { .sizing = { Grow(), Fixed(6) } },
     .backgroundColor = Color(40, 40, 50, 255),
     .cornerRadius = RadiusAll(3));
```

Clay emits the callback in its render command stream:

- Children declared inside the `Draw` block stack on top of what you painted.
- Siblings rendered after still paint on top of both.
- The `.backgroundColor` you set on the Draw element is drawn before your callback runs.

## Leaf vs block form

```c
// Leaf: no children, callback draws everything:
Draw("canvas", paint_fn, &state,
     .layout = {.sizing = {Grow(), Fixed(200)}},
     .cornerRadius = RadiusAll(8));

// Block: callback draws first, children layered on top:
Draw("canvas", paint_fn, &state, .layout = {...}) {
    Text("Overlay", .fontSize = 20, ...);
}
```

Both forms use the container macros' single-iteration `for` loop. Follow the [container control-flow rules](./Containers.md#control-flow-caveats): avoid `break` and use braces around conditional container blocks.

## Drawing helpers

Simple shapes need no raylib calls and no colour conversion. These take a `CC_Color` and draw at once, so call them inside a callback:

| Helper | What it draws |
| --- | --- |
| `CC_FillRect(bb, color)` | A filled rectangle. |
| `CC_FillRoundedRect(bb, radius, color)` | A filled rectangle with each corner's own radius, such as `RadiusTopBottom(8, 0)`. Each radius is clamped to half the shorter side. |
| `CC_FillArc(center, inner_radius, outer_radius, start_deg, end_deg, color)` | A ring segment. Angles are in degrees, `0` points right and positive turns clockwise on screen. An `inner_radius` of `0` gives a pie slice. |
| `CC_StrokeLine(from, to, thickness, color)` | A line. |

```c
static void paint_gauge(CC_BoundingBox bb, void *user) {
    float value = *(float *)user;                        // 0 .. 1
    CC_Vector2 c = { bb.x + bb.width / 2, bb.y + bb.height };
    float r = bb.height;
    CC_FillArc(c, r * 0.7f, r, 180, 360, Color(60, 60, 70, 255));
    CC_FillArc(c, r * 0.7f, r, 180, 180 + 180 * value, Color(80, 180, 255, 255));
}
```

When a callback does call raylib, `CC_ToRaylibColor(c)` converts a `CC_Color` to raylib's `Color`, clamping and rounding each channel. It exists only with the raylib backend, and the four helpers do nothing in headless builds.

## Drawing with a shader

A callback can paint a fragment shader into its box. `examples/shader.c` in the ccompose repository is a complete, runnable version of this section: an animated plasma that follows the box and glows under the mouse, with text laid on top.

```c
typedef struct {
    Shader shader;
    int size_loc, time_loc, mouse_loc;
    Texture2D white;                                     // 1x1 white texture
} ShaderState;

static void paint_shader(CC_BoundingBox bb, void *user) {
    ShaderState *s = user;
    float size[2] = { bb.width, bb.height };
    float time = (float)CC_Time();
    Vector2 m = GetMousePosition();
    float mouse[2] = { m.x - bb.x, m.y - bb.y };         // box pixels

    SetShaderValue(s->shader, s->size_loc, size, SHADER_UNIFORM_VEC2);
    SetShaderValue(s->shader, s->time_loc, &time, SHADER_UNIFORM_FLOAT);
    SetShaderValue(s->shader, s->mouse_loc, mouse, SHADER_UNIFORM_VEC2);

    BeginShaderMode(s->shader);
    DrawTexturePro(s->white, (Rectangle){ 0, 0, 1, 1 },
                   (Rectangle){ bb.x, bb.y, bb.width, bb.height },
                   (Vector2){ 0, 0 }, 0.0f, WHITE);
    EndShaderMode();
}

static ShaderState state;

static void frame(void) {
    CC_Begin();
    CC_RequestFrames(0);                                 // it animates every frame
    Draw("Canvas", paint_shader, &state,
         .layout = { .sizing = { Grow(), Grow() } }) {
        Text("Children draw on top of the shader");
    }
    CC_End();
}

int main(void) {
    CC_Init();
    state.shader    = LoadShaderFromMemory(NULL, FRAGMENT_SOURCE);
    state.size_loc  = GetShaderLocation(state.shader, "uSize");
    state.time_loc  = GetShaderLocation(state.shader, "uTime");
    state.mouse_loc = GetShaderLocation(state.shader, "uMouse");
    Image pixel = GenImageColor(1, 1, WHITE);
    state.white = LoadTextureFromImage(pixel);
    UnloadImage(pixel);

    CC_RUN_LOOP(frame);

    UnloadTexture(state.white);                          // before CC_Shutdown
    UnloadShader(state.shader);
    CC_Shutdown();
}
```

`FRAGMENT_SOURCE` reads `fragTexCoord`, which runs from `0,0` at the box's top left to `1,1` at its bottom right, and multiplies it by `uSize` to work in box pixels. The example shows the GLSL for desktop (`#version 330`) and for the web (`#version 100`).

Five rules make this work:

- **Lifetime.** A shader and a texture are GPU objects, so they need the GL context that `CC_Init` creates. Load them after `CC_Init` and unload them before `CC_Shutdown`, which closes the window and the context with it.
- **Size.** The callback receives the box every frame, so a texture stretched over `bb` in shader mode always fills it, whatever size the layout gives. Pass the size as a uniform. Nothing needs resizing.
- **Where the callback runs.** ccompose calls it from `CC_End`, between raylib's `BeginDrawing` and `EndDrawing`, with a scissor set to the box. `BeginShaderMode` and `EndShaderMode` are safe there. Never call `BeginDrawing` again. A shader that needs several passes renders into a `RenderTexture2D` first, but `BeginTextureMode` keeps the box's scissor and would clip that pass, so do those passes before `CC_Begin`. Recreate the render texture when the box changes size, and draw it with `DrawTextureRec` with a negative source height, because render textures are stored upside down.
- **Drawing the box.** Draw a 1x1 white texture stretched over the box, not a rectangle. raylib draws shapes from a one-pixel region of its default font texture, so a rectangle's `fragTexCoord` barely changes across it and the shader comes out flat. Avoid `gl_FragCoord` too, which is flipped and scaled on high DPI screens.
- **Animation.** ccompose idles between frames, so a shader that changes over time calls `CC_RequestFrames(0)` every frame it runs. Time comes from `CC_Time()`, and `GetMousePosition()` is in the same pixels as `bb`.

## Passing state

Use `user` to pass colors, animation state, texture pointers, or other data to the callback. Keep that data valid through `CC_End()`, when `Clay_EndLayout` invokes the callback.

```c
typedef struct Chart {
    const float *samples;
    int count;
    Color stroke;
} Chart;

static void paint_chart(CC_BoundingBox bb, void *user) {
    Chart *c = (Chart *)user;
    // ... draw c->samples across [bb.x, bb.x+bb.width] ...
}

Chart c = { my_series, 128, (Color){ 200, 220, 255, 255 } };
Draw("chart", paint_chart, &c,
     .layout = { .sizing = { Grow(), Fixed(120) } });
```

A local variable in the frame function remains valid if that function calls `CC_End()` before returning.

## `.custom` is reserved

The `Draw` macro assigns `.custom` last, overwriting any `.custom = {...}` argument. ccompose uses that field to carry the callback to the renderer.

```c
// The macro overwrites this .custom payload.
Draw("canvas", paint, NULL,
     .custom = { .customData = my_thing },
     .layout = { ... });
```

The same goes for `.custom = Shadow(...)`: on a `Draw` element it is dropped. Put the shadow on a parent element that wraps the drawn one. See [Styling](./Styling.md#shadow).

For direct control of `.custom`, use `Element`, `Column`, `Row`, or `Box` with `CC_AcquireDrawSlot`, as shown below.

## Slot pool

Draw slots come from a per-frame pool of `CC_DRAW_POOL_SIZE` entries, 128 by default. `CC_Begin()` resets the pool without heap allocation. When the pool is full:

- `CC_AcquireDrawSlot` returns `NULL`.
- `Draw`, `DrawRow`, and `DrawColumn` still open a layout element. The renderer draws its background, border, and corners but skips the callback because `.custom.customData` is `NULL`.
- ccompose reports no error. Check the return value when acquiring slots directly.

Every [`CircularProgress`](./Progress.md) ring takes one slot from this pool too, so rings and `Draw` elements count toward the same cap.

If you need more than 128 slots per frame, batch related drawing into one callback.

## Escape hatch: attaching a callback to a non-Draw element

For a runtime layout direction or direct control of `.custom`, acquire a slot explicitly:

```c
Element(direction, "canvas",
        .layout = { .sizing = { Grow(), Fixed(200) } },
        .custom = { .customData = CC_AcquireDrawSlot(paint_fn, &state) }) {
    /* optional children */
}
```

The returned pointer is valid until the next `CC_Begin()`. Don't hold onto it across frames.

## Gotchas

- In headless builds (`-DCCOMPOSE_BACKEND_RAYLIB=OFF`), the macros still declare layout elements, but callbacks never run and `CC_AcquireDrawSlot` returns `NULL`.
- A callback that animates, such as one that reads `CC_Time()`, must call `CC_RequestFrames`, because ccompose idles between frames. See [Redrawing only when needed](./Lifecycle.md#redrawing-only-when-needed).
- Callbacks follow Clay's render command order. Avoid relying on draw order across unrelated branches.
- A callback can draw outside `bb`. Set `.clip` on the element or an ancestor to hide overflow. See [Scroll and clip](./Scroll.md).
- The renderer also supports Clay's vendored 3D-model demo. ccompose identifies its own slots with `_tag = -1`. Leave `_tag` to ccompose.

## See also

- [Containers](./Containers.md): `Column` / `Row` / `Box` / `Element` for normal flow.
- [Lifecycle](./Lifecycle.md): when `CC_Begin` / `CC_End` run and when the pool resets.
- [Headless mode](./Headless-Mode.md): compile-time backend switch.
