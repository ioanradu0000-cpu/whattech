# Original Chip artwork

`chip-original-face.png` is the owner's supplied **Chip-Original-Video-Face.png**, copied byte-for-byte. This is the active pointing pose, including the original smiling video face. Do not redraw it. It appears beside the homepage tools and is registered for Choice and Advice sections. The earlier blank-screen `chip-pointing.png` is retained as an unused original, not deleted or overwritten.

Other original PNG/WebP poses can be supplied separately; they are not invented:

| Path | Pose |
| --- | --- |
| `chip-original-face.png` | Original pointing / screwdriver pose with the video face — supplied |
| `chip-budget.webp` | Holding money / celebrating savings |
| `chip-disappointed.webp` | Facepalm / disappointed |
| `chip-excited.webp` | Excitedly pointing at an offer |
| `chip-thinking.webp` | Thinking / explaining |

Also supply reference frames from the TikTok videos so the provisional palette and texture can be matched to the original backgrounds.

After adding an original asset, register its category and path in `src/data/chip.ts` (`chipAssets`). An unregistered asset is not requested by the browser. `ChipSection` renders the full-body image with `object-fit: contain`, explicit dimensions, lazy loading, and an upper-right/right-edge responsive placement. A failed image is removed without a substitute character.

Other pose files and a separate animated face are intentionally absent, rather than fabricated. The supplied pointing PNG with its static original face is preserved unchanged and shown with `object-fit: contain`. Product photography must be original/licensed or otherwise authorized for use. Device outline icons elsewhere identify categories and are not represented as Chip or product photographs.
