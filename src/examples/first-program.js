export default `#include "ccompose.h"

int main(void) {
    CC_SetWindow(960, 640, "My first ccompose app");
    CC_SetBackground(Color(18, 18, 20, 255));
    CC_Init();

    while (CC_Running()) {
        CC_Begin();

        Column("Root",
               .layout = { .sizing = { Grow(), Grow() },
                           .padding = PadAll(24),
                           .childGap = 12 }) {

            Text("Hello, ccompose!",
                 .textColor = Color(236, 236, 236, 255),
                 .fontSize  = 32);

            Row("Toolbar",
                .layout = { .childGap = 8,
                            .childAlignment = { .y = AlignYCenter() } }) {
                Text("File", .textColor = Color(200,200,200,255), .fontSize = 14);
                Text("Edit", .textColor = Color(200,200,200,255), .fontSize = 14);
                Text("View", .textColor = Color(200,200,200,255), .fontSize = 14);
            }
        }

        CC_End();
    }

    CC_Shutdown();
    return 0;
}
`
