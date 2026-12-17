# Original för hjältefilmen

Sajten använder inte filerna här direkt. `npm run hero` gör om allt i `docs/assets/hero*` från dem. Sedan version 31 spelas filmen i en slinga på sajten, och scrollen styr bara texterna.

| Fil | Vad | Higgsfield |
| --- | --- | --- |
| `hero-start.png` | Startbilden, 2688x1520. Åtta glas svävar, en kupa häller ut bubbel. | `gpt_image_2_6`, 16:9, 2k, hög kvalitet. Jobb `cc17173e-6d65-43fd-b804-f9e343bfef1b` |
| `hero-4k.mp4` | Filmen "Skålen" (version 30), 3840x2160, 8 s. Glasen rör sig, rödvinsglaset och flöjten skålar mitt i och glider tillbaka. Första och sista rutan är samma bild. | `cinematic_studio_3_0`, 4k direkt, 16:9, utan ljud, startbilden ovan som både första och sista bild. Jobb `196ef4e1-8435-4223-911e-b43b567b6225` (192 krediter) |

Prompt för filmen: "Elegant slow-motion luxury product film, one continuous take, locked-off camera with no camera movement and no zoom. Eight glasses with drinks float weightlessly above a dark slate stone in warm amber smoky light. Every glass drifts and rotates very gently in place, liquids sway softly, champagne bubbles rise, the ice cube turns in the whisky, steam curls from the tea glass, and the tilted crystal coupe keeps pouring a glossy ribbon of champagne that splashes onto the slate. Around the middle of the film the red wine glass and the champagne flute glide toward each other and softly clink their rims together in a toast, a small burst of sparkling droplets and a little red wine splash fly out in slow motion, then both glasses glide back to exactly where they started. The film ends on the same composition it began with. Warm amber rim light, controlled reflections, smoky haze drifting slowly in the background, photorealistic. No people, no hands, no text, no new objects, no cuts."

Den förra filmen (version 18 till 29, 6 s, sakta inzoomning) var jobb `2a9cb07c-a21b-4d80-b0a2-de65368fbbee`, uppskalad med Topaz (`2192f06c-ae29-4c43-8960-ae2dd142fcde`). Den finns kvar i git-historiken.
