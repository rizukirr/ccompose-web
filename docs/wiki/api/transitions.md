# Transitions

`DefineTransition` declares an animation at file scope. Reference it from any container with `.transition = name()`, and the element animates when it appears, disappears, or changes position, size or color.

## Example

```c
DefineTransition(slide_in, 0.3f,
    .enter = { .slideX = -240, .fade = true },
    .exit  = { .slideX = -240, .fade = true },
    .handler = CC_EaseInOut);

static void sidebar(bool open) {
    if (open) {
        Column("Sidebar", .transition = slide_in(),
                          .layout = { .sizing = { Fixed(240), Grow() } },
                          .backgroundColor = ColorHex(0x1E1E22)) {
            Text("Menu");
        }
    }
}
```

## Reference

| Name | Form | What it does | Page |
| --- | --- | --- | --- |
| `DefineTransition` | `DefineTransition(name, seconds, .enter = {...}, .exit = {...}, .handler, .properties, .interactionHandling)` | Declare a transition at file scope. Use it as `.transition = name()`. | [Transitions](../Transitions.md#definetransition) |
| `CC_TransitionEffect` | struct | One side of a transition: `.slideX`, `.slideY`, `.fade`, `.backgroundColor`, `.overlayColor`, `.borderColor`, `.borderWidth`, `.enterTrigger`, `.exitTrigger`, `.siblingOrdering`. | [Transitions](../Transitions.md#cc_transitioneffect) |
| `CC_EaseOut` | `bool (CC_TransitionArgs)` | Default easing. | [Transitions](../Transitions.md#easing-functions) |
| `CC_Linear`, `CC_EaseIn`, `CC_EaseInOut` | `bool (CC_TransitionArgs)` | Other built-in easings. | [Transitions](../Transitions.md#easing-functions) |
| `CC_TRANSITION_PROPERTY_*` | bit flags | What to animate, when setting `.properties` by hand. | [Transitions](../Transitions.md#property-bitmask) |
| `CC_TRANSITION_STATE_*` | `IDLE`, `ENTERING`, `TRANSITIONING`, `EXITING` | Transition state values. | [Transitions](../Transitions.md#transition-states) |
| `CC_TRANSITION_ENTER_*` | `SKIP_ON_FIRST_PARENT_FRAME` *(default)*, `TRIGGER_ON_FIRST_PARENT_FRAME` | Values for `.enterTrigger`. | [Transitions](../Transitions.md#trigger-and-ordering) |
| `CC_TRANSITION_EXIT_*` | `SKIP_WHEN_PARENT_EXITS` *(default)*, `TRIGGER_WHEN_PARENT_EXITS` | Values for `.exitTrigger`. | [Transitions](../Transitions.md#trigger-and-ordering) |
| `CC_EXIT_TRANSITION_ORDERING_*` | `UNDERNEATH_SIBLINGS` *(default)*, `NATURAL_ORDER`, `ABOVE_SIBLINGS` | Values for `.siblingOrdering`. | [Transitions](../Transitions.md#trigger-and-ordering) |
| `CC_TRANSITION_*_INTERACTIONS_WHILE_TRANSITIONING_POSITION` | `DISABLE_`, `ALLOW_` | Values for `.interactionHandling`. | [Transitions](../Transitions.md) |
