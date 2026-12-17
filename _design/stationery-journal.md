# A stationery shelf for Aditya Sarangi

17 December 2026  ·  [Previous design](lake-journal.md)

The first things a visitor should be able to do are recognise the writer and pick up an essay. The name sits to the left of an illustrated shop window. Below it, the entire front of each notebook opens a piece of writing.

## What the shelves taught us

| Reference | Detail in the display | Decision for this journal |
| --- | --- | --- |
| [Ginza Itoya, 7F, photographed by Daichi Ano for Office Hiyoshizaka](https://www.hiyoshizaka.com/projects/ginza-itoya%E3%80%887f%E3%80%89) | In the paper drawers, the thin lines of colour are easy to compare because each wooden opening has the same height. | Give all three notebooks the same baseline and spacing. Fix the position of the number and date, then vary the colour and engraving. |
| [TRAVELER’S FACTORY, Nakameguro](https://www.travelers-company.com/about) · [LIVE JAPAN shelf photograph](https://rimage.gnst.jp/livejapan.com/public/article/detail/a/00/01/a0001535/img/zh-cn/a0001535_parts_59dd91091f1c5.jpg?20181220110622=&q=80&rh=490&rw=686) | The middle row shows individual covers facing out. Small pale labels sit below them, while the refill packs underneath are much more closely spaced. | Give the covers room. Let readers switch to a denser list with the date, topic and a short description. Keep the two views in the same order. |
| [Kakimori, Kuramae](https://kakimori.com/en/pages/kakimori) | A few sample notebooks stand above many small numbered compartments. A glance at a sample tells you something about the cover and binding. | Use the cloth grain, hinge, thin page edge and a small amount of shadow to show how a notebook is put together. Keep the body of an essay flat and easy to read. |
| [Kyukyodo, Ginza](https://www.timeout.com/tokyo/shopping/best-stationery-stores-in-tokyo) and [Haibara, Nihombashi](https://www.haibara.co.jp/apps/note/en/) | Rolls of washi and patterned sheets concentrate colour in particular parts of the room. The surrounding fixtures are quiet. | Keep the page close to warm uncoated paper. Concentrate the colour on the notebooks and the four illustrated objects that identify the sections. |
| [Nagasawa, Kobe](https://matcha-jp.com/en/6376) and [HIGHTIDE, Shibuya](https://pathee.com/spots/1480943) | Repeated ink bottles, upright pens and small boxes group related objects by silhouette. | Each subject has a recognisable object. The terminal, chip and cassette carry over from the shelf to the list, where they appear as ink drawings. |
| [Ginza Loft](https://ozjejakso.com/blog/137) and [Hands, Shinjuku](https://magazine.cainz.com/hands/article/43) | Tiered pen displays and cases put useful labels near the items they describe. | Dates sit on the covers. The shelf and list controls sit beside the writing heading. The selected view stays the same when a reader returns. |

The research photographs served as references only. The shopfront is fictional. All artwork and fonts used by the journal load locally.

## Colour and type

| Purpose | Light | Dark |
| --- | --- | --- |
| Paper | `#faf7ef` | `#1b1f1e` |
| Text | `#282722` | `#f6efda` |
| Secondary text | `#655f55` | `#c7beae` |
| Rules | `#cec7b8` | `#4c4e46` |
| Links and active controls | `#a13522` | `#ff9f7e` |

The blue, red and green cloth colours are `#284763`, `#953f26` and `#355646`. The dark theme shades the shop and the shelf while keeping the printed colours of each volume consistent. The small vermilion AS seal doubles as the favicon.

Newsreader sets the name, covers and prose. DM Sans sets the navigation and controls. Monospaced labels keep the dates and edition numbers evenly spaced. The widest shelf occupies 1,100 pixels before the small overhang. The reading column narrows to 700 pixels. At phone widths the shelf scrolls sideways, with a glimpse of the next cover, arrow buttons and a position indicator. Keyboard focus brings the whole cover into view.

## Adding writing

Add a normal Jekyll post in `_posts`. The date determines its position. The home page groups posts in threes, counts from the oldest entry and starts another shelf when needed. Longer titles get smaller type and a smaller illustration. The row can grow if it needs more room.

The optional `cover_art` values `terminal`, `circuits` and `melody` select the three engravings. Without a match, the notebook and magnifying glass appear on brown cloth. To add artwork, save a transparent square WebP in `assets/paper/`, extend the mapping in `_includes/book-card.html` and set the cloth colour in `home.css`. Keep dates and titles in the post metadata. For the section links, use `_data/sections.yml`.

## Artwork record

The built-in image generation tool produced three transparent originals. The WebP exports are in [assets/paper](../assets/paper/). The paper, bookcloth and shelf use small procedural textures in `grain.webp`, `linen.webp` and `oak.webp`. The AS mark is drawn in [monogram.svg](../assets/monogram.svg).

<details>
<summary>Original image prompts and output files</summary>

### Shopfront

`assets/paper/shop.webp`

```text
One original fine editorial illustration for the margin of a writer's travel journal. Wide, low 2.65:1 panoramic composition, isolated cutout on TRANSPARENT background, full subject comfortably inside the frame with 4% clear margin on every side. A straight-on, eye-level street sketch of a charming small independent neighborhood stationery shop in Tokyo, ONLY the street-level shopfront. Not a whole building. Hand-drafted by a very accomplished Japanese illustrator with very fine scratchy warm black fountain pen linework, broken pen hatching, and sparing translucent, luminous watercolor washes. Quiet, precise, sophisticated, loose at the edges like an architect's illustrated travel diary. NO digital shading. A long, low, muted dark pine-green canvas awning with a slightly wavy straight valance, over a warm chestnut wooden shopfront with a large bright multi-paned display window brimming with beautifully observed small, colorful stationery: rows of cream, ochre and muted red notebooks, illustrated postcards, pens in cups, wood cubby shelves, papers. A recessed open glass-paned door slightly right of center, a tiny hanging lantern, little shingle sign with a simple pen nib on it, sidewalk wooden display cart of books to left and a narrow postcard rack to right. An elegant vintage Japanese city bicycle with wire basket leaning on the far left, airy loose sprays of leafy green potted plants by both sides, a classic bright vermilion round Japanese post box on the right. Slender broken ink ground line with some light gray shadow hatching, fading at ends. Cozy late morning light and honey glow inside, plenty of unpainted cream highlights. Keep a striking silhouette and clear subject in small sizes. No sky, no background, no neighboring buildings, no roof or upper floors, no humans, NO writing or words or typography, no border, no signature, no banner. No gradient or tinted background.
```

### Cover engravings

`assets/paper/terminal.webp`, `assets/paper/processor.webp`, `assets/paper/cassette.webp`

```text
A very wide 3.6:1 transparent PNG asset strip with exactly THREE SEPARATE fine line-art specimen illustrations in one horizontal row. Same scale, one in the middle of each third, LARGE pure transparent gaps between, absolutely no overlap. These are single-color engraved technical drawings to be screen-printed as emblems on a vintage stationery cover. Use ONLY black ink for the strokes, no other colors, on TRANSPARENT background, NO WHITE FILL anywhere, all negative spaces transparent. Clean fine yet distinct confident contour lines, detailed nib hatching and stippled drypoint shadows, like beautiful old illustrations in a Japanese hardware catalog circa 1980. Use enough ink so still very clear at 120px. Under each, a very short grounded hatched shadow. Charming, timeless, tasteful, serious. No words, no letters, no logos, no labels, no borders, no backgrounds.
Left third (center 16.7% width): a vintage 1980s compact, chunky, all-in-one desktop computer with deep curved CRT display, disk drive slit, a tiny >_ prompt, separate keyboard in front with tiny keys, little coiled cord on right. Slight three-quarter view from front right. 
Middle third (center 50% width): a single square microprocessor chip, in handsome isometric perspective, a bright plain square die inset on the top, rows of beautiful fine metal pins on all four sides, NO circuit board. Thin parallel intricate etched circuit traces on the surface of the chip.
Right third (center 83.3% width): a single, handsome old 1980s audio cassette tape in slight three-quarter view, two circular spools, very precise details on edges and little screws and label with two thick black horizontal lines, no text. Tape is standing on its long edge. 
All items have equal visual weight. Cutouts, no frame.
```

### Section illustrations

`assets/paper/rabbit-holes.webp`, `assets/paper/music.webp`, `assets/paper/collections.webp`, `assets/paper/studio.webp`

```text
Make a transparent editorial spot illustration sheet, extra wide panorama 4:1. FOUR separate small objects from a Japanese stationery shop, one in the middle of each equal quarter, at 12.5%, 37.5%, 62.5% and 87.5% horizontally. A single horizontal row of 4 isolated, charming watercolor still lifes, equal size, separate and fully visible with transparent space between. No panels. Masterful Japanese illustrated travel diary sketch in very fine loose scratchy warm black pen contours and broken hatching, delicate translucent hand-painted watercolor washes and cream paper highlights. Quiet, sophisticated, beautifully observed, with slight perspective from above. Lovely small details even at tiny scale. Just a few grounding gray hatched shadow strokes immediately below each. Palette of brass, warm light ivory, viridian green, bottle green, burnt vermilion and brown. No writing or text, no people, no brand names. Completely TRANSPARENT background.
1. Leftmost quarter: a beautiful large round brass-rimmed classic magnifying glass with a brown handle, lying diagonally over a small, open, cream pocket notebook with red bookmark.
2. Second quarter: a black vinyl record with a red center peeking halfway out of a beautiful vintage square ivory LP sleeve with abstract burnt orange red sun and simple navy blue mountain illustration. 
3. Third quarter: an old, open wooden card file box, a brass label holder on the front, packed full of upright ivory and colorful index cards with tab dividers and a vintage picture postcard.
4. Rightmost quarter: a vintage deep green adjustable anglepoise desk lamp with round green base, brass joints, warm yellow light; next to a tiny tin of sharp wooden pencils.
Exactly 4, all a little wider than tall, whole silhouettes in frame. NO other elements, no connecting lines, no scenery, no backdrop, no frame.
```

</details>
