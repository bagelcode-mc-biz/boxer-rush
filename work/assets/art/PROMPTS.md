# Boxer Rush ImageGen 제작 프롬프트

내장 ImageGen으로 각 원본 시트를 별도로 제작했다. 파일명은 아트 카탈로그에서 사용하는 시트 이름과 같다. 칸 분리, 알파 보존, 셀 정렬, 크기 조절, WebP 내보내기는 `work/tools/pack-art.mjs`로 수행했다.

## 4지역 지면

`fields.png` · 불투명 배경

Use case: stylized-concept. Game asset atlas. Original Boxer Rush mobile game pixel art, deliberate crisp chunky pixel clusters and sophisticated limited palettes, dark aubergine/ink outlines on sprites, warm brass highlights, a nostalgic 32-bit arcade look. Strong low-resolution readability. Fully original imagery. No words, numbers, logos, watermarks, text, cell labels, or legend. Render one square image containing EXACTLY FOUR equal square orthographic top-down seamless ground-material textures in a precise 2 columns x 2 rows grid, filling each quadrant edge-to-edge, absolutely no dividers or gutters. Row 1 left wild meadow grass with muted olive/sage, a few ochre tufts and stone chips; row 1 right dark pine forest floor with muted emerald needles and subtle roots; row 2 left marsh ground in subdued teal and moss with tiny shallow pool motifs; row 2 right red canyon dust with rose-clay and cracked rust gravel. Dense micro-detail with low contrast and little large-scale structure, uniform overhead light. These are flat continuously repeating terrain tiles seen from straight above, no composition center, no landscape horizon, no paths, no major props, no buildings or characters. Each quadrant must work as a homogeneous tile cropped exactly at half width and half height.

## 전투 공간 6종

`arenas.png` · 불투명 배경

Use case: stylized-concept. Game environment atlas. Original Boxer Rush mobile game pixel art, deliberate crisp chunky pixel clusters and sophisticated limited palettes, dark aubergine/ink outlines on sprites, warm brass highlights, a nostalgic 32-bit arcade look. Strong low-resolution readability. Fully original imagery. No words, numbers, logos, watermarks, text, cell labels, or legend. Square canvas EXACTLY three equally wide columns, two equally high rows, six equal-size edge-to-edge panels, no gutters or separator lines. Six top-down videogame combat floors viewed orthographically from directly overhead. In every panel central 70% is open matte fightable floor and the distinctive decoration sits within outer 15%, no figures, no HUD. Panel order left to right: row 1 1) luxurious champion boxing ring, muted desaturated dark indigo canvas with understated gold corners and ropes along outer edge; 2) industrial scrap boss arena, burgundy tiled floor, apricot warning stripes, vents/iron sides; 3) black-blue underground co-op ring, teal and amber luminous wall strips. Row 2 4) disused forge-material dungeon, charcoal and moss concrete with old rails, side crates; 5) clean standardized timed-challenge ring, dark jade floor with bronze boundary stripes; 6) training dojo sparring floor, oxblood wood with pale tape corners and cool gym mats. Visually distinct and subdued enough for dozens of sprites, strong readability across all maps.

## 복서 12포즈

`hero.png` · 투명 배경

Use case: stylized-concept. Game character sprite sheet, transparent. Original Boxer Rush mobile game pixel art, deliberate crisp chunky pixel clusters and sophisticated limited palettes, dark aubergine/ink outlines on sprites, warm brass highlights, a nostalgic 32-bit arcade look. Strong low-resolution readability. Fully original imagery. No words, numbers, logos, watermarks, text, cell labels, or legend. One adult compact athletic original boxer with tan skin, dark swept hair, teal fingerless gloves, ink/navy boxing shorts with copper belt, boots, white wrap details. Slightly elevated 3/4 profile, mostly facing RIGHT. EXACT RECTANGULAR GRID 4 equal columns × 3 equal rows, no dividers or gutter lines, twelve isolated full-body poses of the exact same character and costume. Use invisible even cell boundaries; keep at least 12% transparent padding on every side of every cell, every silhouette inside its cell, feet visible, no floating scenery or large motion lines. Row 1 left to right: upright guarded idle, run stride right front foot, run passing position, opposite run extension. Row 2: left straight jab, broad right hook, low lunging rush, vertical uppercut. Row 3: compact cross counter, low leaning evasion, hands up solid guard, staggered hurt. True alpha outside silhouettes, no fake checkerboard, no white fills around assets.

## 일반 적·보스

`enemies.png` · 투명 배경

Use case: stylized-concept. Transparent game character sprite atlas. Original Boxer Rush mobile game pixel art, deliberate crisp chunky pixel clusters and sophisticated limited palettes, dark aubergine/ink outlines on sprites, warm brass highlights, a nostalgic 32-bit arcade look. Strong low-resolution readability. Fully original imagery. No words, numbers, logos, watermarks, text, cell labels, or legend. Exact 4 columns x 4 rows equal square cells, four isolated full-body poses per enemy row. All face RIGHT in consistent moderately elevated top-down 3/4 side view. Cells have generous transparent padding and completely disconnected silhouettes. Across each row poses are guarded idle, lively running stride, extended punch/slam attack, stagger/recoil or down. Row 1 compact plum hooded street brawler with wrapped fists and brown boots, a villain; row 2 slim teal varsity delinquent with silver hair and long trousers; row 3 imposing original Golden Champion heavyweight with thick golden gloves, brass shoulder wrap and deep indigo shorts, face exposed; row 4 big asymmetrical Scrap Colossus armored mechanical boxer, rusty steel plates and glowing amber eye slit, massive scrap gauntlets. Four rows, four columns, exactly sixteen center-aligned pixel sprites, no repeat objects elsewhere, transparent true alpha background.

## 전투 효과 16종

`effects.png` · 투명 배경

Use case: stylized-concept. Transparent fighting game VFX texture atlas. Original Boxer Rush mobile game pixel art, deliberate crisp chunky pixel clusters and sophisticated limited palettes, dark aubergine/ink outlines on sprites, warm brass highlights, a nostalgic 32-bit arcade look. Strong low-resolution readability. Fully original imagery. No words, numbers, logos, watermarks, text, cell labels, or legend. Exactly 4 equal columns × 4 equal rows, sixteen isolated pixel-art effect shapes centered in their cells, even dimensions, 12% transparent clearance on all edges of each cell, no visible grid. NO characters, only visual effect textures, thin irregular highlights with pointed ends, transparent negative space within rings. Row 1: small warm white impact star; large turquoise open crescent hook arc; orange elongated dash speed trail pointing right; luminous pale-amber rising uppercut arc. Row 2: blue-white horizontal cross counter beam; turquoise circular rippling shockwave ring; broad aqua guard shield outline with tiny sparks; lavender slender fade/evade speed slashes. Row 3: gold shattered armor burst; orange thin elliptical target mark ring; pale-gold diamond weakness spark; bright amber vertical loot-beam rays rising from several fragments. Row 4: gold upward level-up burst; purple teleport portal ring; orange-red angular critical starburst; grey desaturated dusty fall burst. Authentic game VFX pixel shapes on real transparent alpha.

## 스킬 01–20

`skills0.png` · 투명 배경

Use case: stylized-concept. Single transparent game icon atlas asset. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Exact four equally wide columns and five equally high rows, exactly TWENTY individual distinct centered icons, in row-major order, on REAL alpha transparency. The grid is invisible, each pictogram should use only central 72% of its cell, no touching, no external shadow, no colored card background, no badges, no text. Bold readable silhouette at 42px. Use the specified family color as primary hue but not a tint on the full canvas. Place each item explicitly as listed in order (cell numbering is an instruction only, do not write it):
cell 1 standalone active cyan: 3 fast jabs with one wrapped fist and two trailing ghost fists.
cell 2 standalone active turquoise green: swinging boxing glove on a teal half-circle.
cell 3 standalone active amber: charging glove with a short blazing meteor trail.
cell 4 standalone active ember orange: glove punching up through an orange rising column.
cell 5 standalone active rose scarlet: two crossing fists with a small rose impact.
cell 6 standalone active turquoise green: expanding teal shockwave circle around a fist.
cell 7 standalone active cyan: single fist surrounded by six faint cyan echoes.
cell 8 standalone active ice blue: armored boxer boot stomps out a short icy ring.
cell 9 compact passive turquoise green: wide teal triple-fan of curved hook traces.
cell 10 compact passive amber: amber winged sprint boot.
cell 11 compact passive ice blue: an icy shield with three calm rising breath wisps.
cell 12 compact passive ember orange: orange glove breaking a little brass target crown.
cell 13 compact passive amber: amber dotted after-image flowing along a bright trail.
cell 14 compact passive ice blue: two overlapping reinforced ice-blue shield plates.
cell 15 compact passive turquoise green: teal capture arc with one brass coin.
cell 16 compact passive cyan: one steel glove with a sharply bright cyan knuckle.
cell 17 compact passive cyan: cyan string of repeat punches curling past a timer dot.
cell 18 compact passive turquoise green: heavy turquoise hook striking a single target at its tip.
cell 19 compact passive gold yellow: gold rhythm rings winding toward a little heart.
cell 20 compact passive amber: amber triple impact stars aligned after boot tracks.

## 스킬 21–40

`skills1.png` · 투명 배경

Use case: stylized-concept. Single transparent game icon atlas asset. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Exact four equally wide columns and five equally high rows, exactly TWENTY individual distinct centered icons, in row-major order, on REAL alpha transparency. The grid is invisible, each pictogram should use only central 72% of its cell, no touching, no external shadow, no colored card background, no badges, no text. Bold readable silhouette at 42px. Use the specified family color as primary hue but not a tint on the full canvas. Place each item explicitly as listed in order (cell numbering is an instruction only, do not write it):
cell 1 standalone active cyan: two separate cyan gloves punching two small dots.
cell 2 standalone active cyan: two cyan punch traces connecting into one orange opening.
cell 3 standalone active ember orange: orange glove striking centered protective body padding.
cell 4 standalone active turquoise green: two large opposing teal crescents.
cell 5 standalone active lilac: lilac sidestep silhouette with straight return punch.
cell 6 standalone active ice blue: two icy forearms raised in front of face.
cell 7 standalone active rose scarlet: sharp rose hook with a sidestep boot trail.
cell 8 standalone active gold yellow: paired gold feint shadow and confirmed hits.
cell 9 compact passive cyan: two linked cyan rhythm pulses with bright final point.
cell 10 compact passive cyan: cyan front glove and follow-up ghost glove.
cell 11 compact passive ember orange: orange corkscrew torque around steel boxing fist.
cell 12 compact passive ember orange: orange fracture across a broken guard shield.
cell 13 compact passive turquoise green: turquoise expanding dotted hook radius.
cell 14 compact passive lilac: lilac moving head silhouette with subtle doubled outline.
cell 15 compact passive lilac: lilac quick bootprints stepping through sparks.
cell 16 compact passive ice blue: icy crossed wraps protecting a chin silhouette.
cell 17 compact passive rose scarlet: scarlet precision timer and timing spark.
cell 18 compact passive rose scarlet: scarlet guard opening with a cocked glove.
cell 19 compact passive gold yellow: three calm gold wind wisps rising above chest wrap.
cell 20 compact passive gold yellow: balanced gold alternating rhythmic chevrons.

## 스킬 41–60

`skills2.png` · 투명 배경

Use case: stylized-concept. Single transparent game icon atlas asset. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Exact four equally wide columns and five equally high rows, exactly TWENTY individual distinct centered icons, in row-major order, on REAL alpha transparency. The grid is invisible, each pictogram should use only central 72% of its cell, no touching, no external shadow, no colored card background, no badges, no text. Bold readable silhouette at 42px. Use the specified family color as primary hue but not a tint on the full canvas. Place each item explicitly as listed in order (cell numbering is an instruction only, do not write it):
cell 1 standalone active ember orange: orange heavyweight fist angling down like a hammer.
cell 2 standalone active turquoise green: upward scooping turquoise hook sweeping three dots.
cell 3 standalone active amber: amber forward straight punch and a reach arrow.
cell 4 standalone active amber: three staggered amber dash-jab impact points.
cell 5 standalone active lilac: lilac crouched weaving silhouette under a curved fist.
cell 6 standalone active lilac: lilac mirrored boots stepping backward from a double jab.
cell 7 standalone active ice blue: ice-blue parry shield with a pinpoint reflecting flare.
cell 8 standalone active gold yellow: gold volley ending in one large triangular impact.
cell 9 compact passive cyan: cyan two-jab and green sweeping arc linked by a tiny knot.
cell 10 compact passive amber: amber sprint and lilac fade traces linked by a knot.
cell 11 compact passive ice blue: iced shield with an orange returning punch.
cell 12 compact passive amber: amber crosshair mark fracturing into teal sparks.
cell 13 compact passive cyan: cyan triple-jab uncovering an orange diamond opening.
cell 14 compact passive gold yellow: gold tempo crescendos with a teal sweeping trace.
cell 15 compact passive cyan: cyan stacked small punches pressing one target.
cell 16 compact passive ember orange: tiny orange diamond at heart of a pinpoint impact.
cell 17 compact passive turquoise green: teal wide outward curve along a cluster of dots.
cell 18 compact passive amber: amber twin forward acceleration chevrons with low sparks.
cell 19 compact passive lilac: lilac reflex sidestep with a returning circular arrow.
cell 20 compact passive gold yellow: gold last-round bell with small energized rays.

## 스킬 61–80

`skills3.png` · 투명 배경

Use case: stylized-concept. Single transparent game icon atlas asset. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Exact four equally wide columns and five equally high rows, exactly TWENTY individual distinct centered icons, in row-major order, on REAL alpha transparency. The grid is invisible, each pictogram should use only central 72% of its cell, no touching, no external shadow, no colored card background, no badges, no text. Bold readable silhouette at 42px. Use the specified family color as primary hue but not a tint on the full canvas. Place each item explicitly as listed in order (cell numbering is an instruction only, do not write it):
cell 1 standalone active ember orange: orange twisting drill fist shattering armor plates.
cell 2 standalone active amber: amber pivot boot with a sharp dash bend and mark.
cell 3 standalone active lilac: lilac sideways step immediately swept into a hook.
cell 4 standalone active ice blue: ice-blue angled shoulder and layered guard plate.
cell 5 standalone active rose scarlet: scarlet counter punch following a lilac dodge ghost.
cell 6 standalone active rose scarlet: scarlet straight lance punch intercepting a point.
cell 7 standalone active gold yellow: gold three-form combo with low hook and final uppercut.
cell 8 standalone active gold yellow: bright gold championship bell with three orbiting glove streaks.
cell 9 compact passive rose scarlet: scarlet parried hit connected to orange finish spark.
cell 10 compact passive ice blue: ice shield returning a scarlet sharp punch.
cell 11 compact passive lilac: lilac evasive ghost connected to rose cross punch.
cell 12 compact passive gold yellow: gold linked alternating pulses tied to cyan jab.
cell 13 compact passive gold yellow: gold target weakness revealed as orange diamond.
cell 14 compact passive ice blue: ice mirror guard throwing back a teal shock ring.
cell 15 compact passive ember orange: large orange final descending fist against a cracked target.
cell 16 compact passive turquoise green: teal sweeping broom arc and small recirculating trace.
cell 17 compact passive cyan: cyan glove with two distance measurement ticks, no numbers.
cell 18 compact passive lilac: lilac breath wisps and small recuperating heart.
cell 19 compact passive rose scarlet: rose repeated counter with a return arrow.
cell 20 compact passive gold yellow: gold ringing bell, upward wave arrow and bright readiness spark.

## 환경물 12종

`props.png` · 투명 배경

Use case: stylized-concept. Transparent environment prop atlas. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Precise equal grid exactly 3 columns by 4 rows, 12 isolated environment objects, true alpha with generous padding. Top-down 3/4 angle slightly overhead. Row 1 meadow: wildflower-and-grass clump, weathered mossy stone, little berry bush. Row 2 forest: compact tall pine, broken tree stump with fungi, fern cluster and root. Row 3 marsh: cattail reeds, green lilypads and tiny shallow pond, old lichen branch. Row 4 canyon: low red rock cluster, bleached ancient bone and pebbles, dry tuft and cactus. Each item a single clustered silhouette, no large floor/background and no outer shadows.

## UI 아이콘 20종

`ui.png` · 투명 배경

Use case: stylized-concept. Transparent game user-interface sprite atlas. Original Boxer Rush mobile action RPG. Crisp deliberate chunky 32-bit arcade pixel art with dark aubergine/ink outlines, selective brass highlights and disciplined limited palettes. No letters, numbers, words, logos, watermarks or labels. Exact four equal columns and five rows, 20 centered high-contrast pictograms, true background alpha, equal comfortable padding, no text/badges/dark tile/background. Cell order left to right row by row: row1 purple merchant satchel, red training boxing glove, warm brown gear backpack, cyan sparks over boxing wraps; row2 golden trophy, violet dungeon gate, orange attacking fist, steel blue defense shield; row3 red health heart, lilac winged dodge boot, ruby-red critical-damage starburst, brass critical-accuracy bullseye; row4 brown hanging heavy sandbag, steel loaded barbell, blue-gray treadmill, brass-blacksmith anvil with hammer; row5 gold coin pile, steel metal ingots, faceted ruby stone, blue event ticket with clean notch and no printed marks. Bold isolated icons, legible at 24 pixels.

## 전직 스킨

`skins.png` · 투명 배경

Use case: stylized-concept. Transparent original player-costume sprite sheet. Original Boxer Rush mobile boxing action RPG. Crisp authentic chunky 32-bit arcade pixel art with dark aubergine/ink outlines and selective brass glints. Slightly elevated three-quarter profile for character sprites, face right. No titles, lettering, labels, numbers, watermarks, logos or scenery outside subject. Exact invisible 4 columns x 3 rows, 12 equal-size padded cells, one adult male boxer figure per cell, same tan face and swept dark hair each row. Four right-facing poses in each row: guarded idle, long running stride, straight jab with extended glove, full vertical forearm block with recoil. Row 1 cyan thunder costume with asymmetrical shoulder and long arctic wraps, row 2 burgundy challenger with tied headband and split-leg kicksuit, row 3 heavy dark-gold champion with ceremonial shoulder straps, bullion gloves and indigo briefs. All independent silhouettes, no touching, all feet visible, true alpha.

## 고블린·이계 몬스터

`specials.png` · 투명 배경

Use case: stylized-concept. Transparent token creature sprite atlas. Original Boxer Rush mobile boxing action RPG. Crisp authentic chunky 32-bit arcade pixel art with dark aubergine/ink outlines and selective brass glints. Slightly elevated three-quarter profile for character sprites, face right. No titles, lettering, labels, numbers, watermarks, logos or scenery outside subject. EXACTLY 4 equal columns x 4 equal rows, four poses isolated per character, cells invisible and generously padded. Poses from left to right in each row: neutral idle, sprinting right, striking or flailing, staggered falling. Row 1 small goblin with big gold coin sack and brass buckles. Row 2 purple-faced gear-stealing goblin wearing dented helmet and carrying a stolen shoulder guard. Row 3 wiry forge goblin with bent tongs and three metal ingots in a backpack, soot-red warm accents. Row 4 compact otherworldly half-humanoid reward elemental in teal/purple, floating tiny orange crystal in chest, short angular mitts and apparently luminous eyes. Right-facing sharp silhouettes. No freestanding particles beyond padding, true alpha, no scene.

## 침입자·레이드 동료

`support.png` · 투명 배경

Use case: stylized-concept. Transparent game character sprite sheet. Original Boxer Rush mobile boxing action RPG. Crisp authentic chunky 32-bit arcade pixel art with dark aubergine/ink outlines and selective brass glints. Slightly elevated three-quarter profile for character sprites, face right. No titles, lettering, labels, numbers, watermarks, logos or scenery outside subject. Exact invisible 4 columns x 3 rows, each row a different character and each of four columns the poses idle, running, hitting, staggered/guard, full body shows feet facing right with real alpha all around. Row 1 purple otherworldly portal invader with black shoulder armor and asymmetric violet eye mask, a pale compact energy gauntlet. Row 2 adult defensive boxing teammate with slate/icy blue padded vest, broad sturdy silhouette and heavy gloves. Row 3 adult quick offensive boxing teammate, golden orange sleeves and short platinum hair, small light hand-wraps. True transparent background. No scenery, no visible grid.

## 초상 6종

`portraits.png` · 투명 배경

Use case: stylized-concept. Head-and-shoulders portrait atlas for RPG HUD and profiles. Original Boxer Rush mobile boxing action RPG. Crisp authentic chunky 32-bit arcade pixel art with dark aubergine/ink outlines and selective brass glints. Slightly elevated three-quarter profile for character sprites, face right. No titles, lettering, labels, numbers, watermarks, logos or scenery outside subject. Exact invisible 3 columns x 2 rows, 6 separate large readable front or three quarter head-and-shoulders portraits in real alpha, no circular borders. Row 1 default young adult tan boxer with swept short dark hair, teal glove; same cyan thunder uniform with asymmetrical white wrap; same crimson challenger, burgundy headband. Row 2 same gold champion costume boxer's warm brass glove and dark navy collar; imposing original Golden Champion boss with victory-yellow oversized glove and deep indigo robe; armored Scrap Colossus boss with asymmetrical rusted face grill and amber glow. Equal cells, isolated and generous padding, no names.

## 콘텐츠·상점 카드

`cards.png` · 투명 배경

Use case: stylized-concept. Transparent game activity pictogram atlas. Original Boxer Rush mobile boxing action RPG. Crisp authentic chunky 32-bit arcade pixel art with dark aubergine/ink outlines and selective brass glints. Slightly elevated three-quarter profile for character sprites, face right. No titles, lettering, labels, numbers, watermarks, logos or scenery outside subject. Invisible 4 × 2 equally sized grid, eight centered independent, chunky, true-alpha mini illustrations sized for small RPG cards with generous padding. Row 1: training care package with sandbag wraps and gold ingot, champion package with polished gloves and a trophy, daily supply crate with coin, raid with 3 raised boxing gloves in a circle. Row 2: forge dungeon grate with iron pick and amber lantern, stopwatch and small central glove hit for timed limit trial, a wood and leather standing boxing sparring dummy, a violet-gold engraved raid pass ticket without text. No card backgrounds, text or grid lines.

## 흙길 표면

`road.png` · 불투명 배경

Use case: stylized-concept. Original Boxer Rush pixel art road-surface texture. One completely seamless single square overhead material atlas tile, edge-to-edge muted ochre-tan beaten earth, tiny grain and short worn gravel flecks, low contrast and no directional shadows. A perfectly flat orthographic top-down playable road material. No trees, grass, bricks, curbs, icons, characters, paths drawn within the tile, lettering, borders, or major features. Crisp 32-bit arcade pixel clusters with restrained simple color.

## 게임 아이콘

`brand.png` · 투명 배경

Use case: logo-brand. One standalone square original Boxer Rush mobile game icon centered on true transparent exterior, elegant authentic 32-bit arcade pixel art. A pair of warm ivory and teal boxing gloves tied together on a simple deep-plum hexagonal crest, small brass trim, very strong silhouette and simple shading. No letters, words, numbers, text, logo of any existing property, gradient fog, watermark or surrounding decorative objects. Crisp at 32px. Crest centered, generous 14 percent edge clearance in all directions.

## 시작 화면

`splash.png` · 불투명 배경

Use case: illustration-story. Original Boxer Rush mobile arcade title/loading background without text, portrait canvas. Exquisite chunky 32-bit arcade pixel art with deep aubergine, dusky indigo and restrained brass. Elevated three-quarter view of an original tan, swept dark-haired boxer with teal gloves standing inside a boxing ring, back/side view facing an empty opposite corner. Upper half kept very dark and open so UI text can be overlaid; bright selective cyan glove and amber ring-corner pools, central clear silhouette. Low visual noise, no signage, text, labels, logos, HUD, watermarks or copyrighted characters.

## 일반 필드 거리 배경 교체

ImageGen 기본 내장 도구로 제작했다. `work/tools/pack-art.mjs`의 `street-ground street-props street-fronts` 레시피로 내보낸다.

### 석재 포장 바닥

Use case: stylized-concept. Create a single original seamless square game ground texture for Boxer Rush, a portrait top-down pixel-art boxing street brawler. Exact orthographic zenith, flat walkable surface, full bleed, repeats left/right and top/bottom, no borders. The entire tile is a weathered OLD CITY STREET PLAZA paved with small irregular muted charcoal-gray / warm pewter squared cobblestone pavers with a quietly earthy gray grout. Wide pedestrian brawling space in a lightly retro industrial boxing district. Crisp authentic 32-bit hand-placed arcade pixel clusters, tight muted warm slate palette, medium-dark overall values for bright bright cyan combat effects and brown/gold characters to visibly pop. The surface is materially readable as a hand-laid town square or cobbled street. Restrained clustered pebble-sized wear, occasional nuanced slightly different gray blocks, mostly subtly varied unobtrusive tonal textures with compact staggered stone rows. Soft neutral ambient daylight with even across-tile illumination. No horizon, vanishing point, strong lighting gradient, shadows cast by any props, water, rivers, puddles, grass, asphalt lane lines, curbs, sidewalks, boundaries, cracks big enough to look like barriers, tiles with large motifs, dramatic swirls, patterns like rails, buildings, props, figures, logos, title, text, grid guides, frame or vignette. Every part of the canvas is the same walkable plaza paving. It is game production art to display under moving sprites, not a concept painting. Square 1:1 tile.

### 길거리 소품

Use case: stylized-concept. Generate an ORIGINAL pixel art transparent environment prop sprite atlas for Boxer Rush, a mobile top-down arcade boxing street brawler. Exact invisible 3 columns by 4 rows, precisely TWELVE independent objects or small object clusters, one centered in each equally sized cell, comfortable empty margins on all sides of every object, no object touches another, no grids or labels. View overhead three-quarter game sprite looking down, no perspective horizon, crisp hand-placed chunky 32-bit arcade pixel clusters with dark brown aubergine outlines, muted desaturated tones, selective warm bronze glints. Street props are low rooftop-free sidewalk accents, no surrounding floor patch, stand-alone cutouts with real transparency. Rows in order: row 1, battered sandbag tied on a low iron gym stand, low wood bench with teal towel, low cluster of three canvas boxing duffel bags; row 2, collapsed muted amber market basket with loose dull oranges, short stack of weathered wooden produce crates, small squared old stone planter with olive leaves; row 3, brass-capped low street bollard pair, sewer maintenance access lid with subtly ornamented metal surface, low knocked-over thin iron railing section; row 4, pair of old dark petrol-blue industrial drums, compact street maintenance trolley with brass tool case, low narrow stack of wooden pallets. Give each object an unmistakable silhouette at 30px. Low contrast selective shadows contained under each individual prop. No characters, walls, pavement background, water, text, numbers, icon cards, lighting gradient, frame, watermark, branded symbols, gridlines. True alpha throughout all blank space.

### 거리 건물 전면

Use case: stylized-concept. Generate original pixel art 2×2 transparent atlas of exactly FOUR street-facing low neighborhood storefront façade props for Boxer Rush, a gritty warm retro top-down arcade boxing game. The viewpoint is orthographic/2.5D elevated overhead three-quarter, see short cropped awnings and front of the low building, parallel horizontal frontage, no oblique isometric diagonal alignment. Each façade is wide at about 2:1, cropped to one shallow building bay with a clean compact silhouette, no pavement backdrop, minimal depth, no whole towering buildings, and transparency on all sides. The geometries are flush along their lower horizontal foot / building line so can be positioned against the top edge of a game map; all detailing is clearly above the building foot. Invisible grid EXACTLY two equal columns by two rows, each contained in central 80% width and 72% height of its cell with empty padding. Row 1 left: cool soot gray neighborhood boxing gym with red-brown brick, wide shuttered doors and one small discrete unlettered boxing glove emblem above the door; row 1 right: old street market covered storefront, olive striped short awning, supportive dark wood trim and flanking shutters, no goods at its feet. Row 2 left: dusky urban old-town gray masonry workshop with simple arched gate and one inset amber lamp; row 2 right: rusty low industrial work bay with two corrugated metal shutters and an old brass ventilation grill. Art style authentic chunky precise hand-placed 32-bit pixel clusters with dark aubergine-brown outlines and muted charcoal, warm gray and olive palette, selective small warm amber highlights. Soft neutral uniform lighting, no horizon, no pavement, no sidewalk, no characters, no words, numbers, lettering, signs with lettering, logos, frames, grids or watermark. True transparent background.

## 구역별 거리 리소스

ImageGen 기본 내장 도구로 구역마다 바닥 원본과 전면 원본을 한 장씩 제작했다. 전면 원본 한 장은 건물 2종으로 내보낸다. 시장 바닥은 원본의 위쪽에서 벽돌 결이 이어지는 구간을 잘라 사용한다.

### 체육관 바닥

Use case: stylized-concept. Original Boxer Rush 32-bit arcade pixel art, game-ready single square seamless floor texture under characters in a top-down boxing brawler. The fight surface outside a neighborhood BOXING GYM. Cool dusty denim blue-gray asphalt, even medium-dark value, fine chipped asphalt aggregate, a few broad softly feathered repaving patches in muted slate and hairline wear. Smooth asphalt is the defining material; tiny aggregate with subtle variation. No painted markings or lettering, no cobblestones, no rhythmic square blocks. Exact orthographic view straight down. Fill 100% of this square with an evenly lit repeating walkable material, match opposite image edges exactly in x and y. Authentic chunky hand-arranged pixel clusters and a restrained palette. The player's brown/purple enemies, teal effects and white damage numbers must stand out on a subdued background. Treat this as a material sample, with no layout center. No walls, props, objects, floor boundaries, curbs, gutters, central road shapes, water, foliage, characters, cast shadows, horizon, GUI, labels, logo or vignette. Square 1:1 tile.

### 체육관 건물 전면

Use case: stylized-concept. Original Boxer Rush late 32-bit handmade arcade pixel art. True transparent game art atlas of two separate wide environment building fronts. Exact invisible two equally sized columns and one row, two distinct standalone sprites. Place each roughly 2:1 frontage wholly within 84% width and 82% height of its own half, generous clean transparent margins, no touching. Two differentiated buildings on a neighborhood BOXING GYM street. Left cell: iconic oxblood red-brick boxing gym frontage, dark teal metal double entrance, subtle old brass boxing glove pictogram high over the door, low tiled overhang. Right cell: related worn terracotta brick boxing club training annex, broad greenish steel frame and inset factory windows, closed teal garage shutters and a small unlettered side entrance. Restrained oxblood and dark teal, brass highlights. Both clearly gym buildings, no market awnings. Straight-on street elevations with a slight overhead three-quarter view showing a shallow roof coping, perpendicular parallel edges, horizontal bottom foot, compact silhouette. Only the building frontage as a cutout, no surrounding ground apron, no opaque canvas fill, no scenery/shadows outside the sprite. Muted colors, chunky sharp pixel details and deliberate ink contours. No people, no words, no letters, no watermarks, no grid, no UI. True alpha in all surrounding blank space. Landscape aspect ratio.

### 시장 바닥

Use case: stylized-concept. Original Boxer Rush 32-bit arcade pixel art, game-ready single square seamless floor texture under characters in a top-down boxing brawler. The fight surface of a historic STREET MARKET. Low-contrast warm dusty ochre, faded honey and muted clay FINE RANDOMIZED HERRINGBONE BRICK PAVERS. Narrow flat rectangular terracotta bricks, angled herringbone geometry legible at gameplay scale, softly worn joints and subtle shading. Warm toasted caramel earth tones, medium value subdued for vivid combat sprites. No cobblestones, no props, no awnings, no saturated yellow. Exact orthographic view straight down. Fill 100% of this square with an evenly lit repeating walkable material, match opposite image edges exactly in x and y. Authentic chunky hand-arranged pixel clusters and a restrained palette. The player's brown/purple enemies, teal effects and white damage numbers must stand out on a subdued background. Treat this as a material sample, with no layout center. No walls, props, objects, floor boundaries, curbs, gutters, central road shapes, water, foliage, characters, cast shadows, horizon, GUI, labels, logo or vignette. Square 1:1 tile.

### 시장 건물 전면

Use case: stylized-concept. Original Boxer Rush late 32-bit handmade arcade pixel art. True transparent game art atlas of two separate wide environment building fronts. Exact invisible two equally sized columns and one row, two distinct standalone sprites. Place each roughly 2:1 frontage wholly within 84% width and 82% height of its own half, generous clean transparent margins, no touching. A bustling market after closing, expressed with two very distinctive historic STREET MARKET shopfronts. Left cell: broad muted moss-green and faded cream striped awning over a dark recessed double stall, cedar timber frame, low timber display counters attached to the frontage. Right cell: faded burgundy and pale sandstone striped fabric awning, worn wood produce-shop shutters, narrow attached copper side light. Generous textile ribbons and a lively rhythm, warm amber wood, chunky readable silhouettes, no food or loose goods on the ground. Straight-on street elevations with a slight overhead three-quarter view showing a shallow roof coping, perpendicular parallel edges, horizontal bottom foot, compact silhouette. Only the building frontage as a cutout, no surrounding ground apron, no opaque canvas fill, no scenery/shadows outside the sprite. Muted colors, chunky sharp pixel details and deliberate ink contours. No people, no words, no letters, no watermarks, no grid, no UI. True alpha in all surrounding blank space. Landscape aspect ratio.

### 구시가지 바닥

Use case: stylized-concept. Original Boxer Rush 32-bit arcade pixel art, game-ready single square seamless floor texture under characters in a top-down boxing brawler. The open walkable plaza of a historic OLD TOWN. Large irregular OLD SLATE FLAGSTONE polygons, varied five- and six-sided slabs and pale smooth cracks, muted desaturated gray-green and cool blue-green stone, a few almost imperceptible lichen marks within grout. Quiet, matte medium-value pixel art, a strong irregular ashlar or polygonal slab read. No small uniform bricks, no checkerboard, no grass islands, no green vegetation tufts. Exact orthographic view straight down. Fill 100% of this square with an evenly lit repeating walkable material, match opposite image edges exactly in x and y. Authentic chunky hand-arranged pixel clusters and a restrained palette. The player's brown/purple enemies, teal effects and white damage numbers must stand out on a subdued background. Treat this as a material sample, with no layout center. No walls, props, objects, floor boundaries, curbs, gutters, central road shapes, water, foliage, characters, cast shadows, horizon, GUI, labels, logo or vignette. Square 1:1 tile.

### 구시가지 건물 전면

Use case: stylized-concept. Original Boxer Rush late 32-bit handmade arcade pixel art. True transparent game art atlas of two separate wide environment building fronts. Exact invisible two equally sized columns and one row, two distinct standalone sprites. Place each roughly 2:1 frontage wholly within 84% width and 82% height of its own half, generous clean transparent margins, no touching. Two distinct OLD TOWN civic and residential stone façades. Left cell: pale weathered limestone with broad stepped Romanesque round arch, dark inset wood double doors, two narrow arched windows and desaturated gilded fixture. Right cell: charming gray sage-plaster and blue-gray stone row house with a shallow aged slate roof strip, two deep shutters, low arched side entrance and warm lantern. Light weathered masonry, muted gray-sage earth accents, strong arched silhouette, no awnings or modern roller doors. Straight-on street elevations with a slight overhead three-quarter view showing a shallow roof coping, perpendicular parallel edges, horizontal bottom foot, compact silhouette. Only the building frontage as a cutout, no surrounding ground apron, no opaque canvas fill, no scenery/shadows outside the sprite. Muted colors, chunky sharp pixel details and deliberate ink contours. No people, no words, no letters, no watermarks, no grid, no UI. True alpha in all surrounding blank space. Landscape aspect ratio.

### 공방 바닥

Use case: stylized-concept. Original Boxer Rush 32-bit arcade pixel art, game-ready single square seamless floor texture under characters in a top-down boxing brawler. The open WORKSHOP DISTRICT forecourt has one completely flat floor of muted rust-brown charcoal iron plate sections embedded flush in warm industrial concrete. Large varied panels and straight subtle hairline joints, lightly rubbed matte oxide and faint worn stipple. Sparse tiny flush iron fasteners near joints with low contrast and no bright specular metal. Deep warm charcoal and rose-brown values. Hard industrial material with broad quiet shapes, no bright warning stripes, rails, channels, pipes, openings, flames, water, barrels or props. Exact orthographic view straight down. Fill 100% of this square with an evenly lit repeating walkable material, match opposite image edges exactly in x and y. Authentic chunky hand-arranged pixel clusters and a restrained palette. The player's brown/purple enemies, teal effects and white damage numbers must stand out on a subdued background. Treat this as a material sample, with no layout center. No walls, props, objects, floor boundaries, curbs, gutters, central road shapes, water, foliage, characters, cast shadows, horizon, GUI, labels, logo or vignette. Square 1:1 tile.

### 공방 건물 전면

Use case: stylized-concept. Original Boxer Rush late 32-bit handmade arcade pixel art. True transparent game art atlas of two separate wide environment building fronts. Exact invisible two equally sized columns and one row, two distinct standalone sprites. Place each roughly 2:1 frontage wholly within 84% width and 82% height of its own half, generous clean transparent margins, no touching. Two distinct INDUSTRIAL WORKSHOP façades. Left cell: heavy aged warm-black cast-iron-frame workshop loading bay, one rusted corrugated double door below chunky shallow red-brown coping beam, trimmed copper exhaust attached high to wall. Right cell: charcoal fabrication shed with broad slatted vent above two segmented smokey amber windows, short oxidized copper roof strip and recessed industrial side gate. Muted iron blue charcoal and burnt oxide wood-metal, clearly big industrial silhouettes, no market awnings or stone arches. Straight-on street elevations with a slight overhead three-quarter view showing a shallow roof coping, perpendicular parallel edges, horizontal bottom foot, compact silhouette. Only the building frontage as a cutout, no surrounding ground apron, no opaque canvas fill, no scenery/shadows outside the sprite. Muted colors, chunky sharp pixel details and deliberate ink contours. No people, no words, no letters, no watermarks, no grid, no UI. True alpha in all surrounding blank space. Landscape aspect ratio.

## 챕터별 복서 6종

`district-fighters.png` · 내장 ImageGen으로 제작한 4열 6행 투명 스프라이트 시트

Create a single production-ready transparent animation sprite atlas PNG for an original 2D arcade boxing RPG, portrait aspect 2:3, 1024 x 1536. Exact uniform invisible grid of FOUR columns by SIX rows, 24 isolated full-body sprites. Every cell is square, exactly 256 x 256 on 1024 x 1536. Center each body in the middle of its own cell, including bag and accessories. Cell centers x=128,384,640,896. Row centers y=128,384,640,896,1152,1408. Leave generous fully transparent margins on all sides and between every figure. No frames, no grid lines, no FX, no UI, no text, no shadows, no background, no floor.
High-quality hand-pixeled 16-bit pixel art beat-em-up sprites, clear dark ink 1-2 pixel contour, rich color clusters, chunky shapes, restrained shading, highlights on gloves. Compact 3-head-high proportions with big fists and chunky boots. Legible silhouettes at 36 pixels tall. Every figure is facing to the RIGHT in profile with slight 3/4 view, including on hit reaction. All adult stylized characters or toy robots.
Each row is ONE character in four consecutive animation poses. Consistent design and scale across all four columns. Column 1 = poised boxing guard. Column 2 = wide mid-run stride leaning forward. Column 3 = straight punch to the right with one fist extended, front knee bent. Column 4 = arms crossed high blocking with both fists covering face, leaning back braced. Four full bodies per row with no overlap. Each occupies about 70-78% of a square tile's height, feet visible at all times.
Row 1 = lean market courier, bright cyan tied headband fluttering behind, burnt orange sleeveless vest, black shorts, yellow boxing gloves, small boxy delivery satchel.
Row 2 = stocky market porter with cream towel on head, dark green apron, tan wicker basket strapped on back, huge red boxing gloves.
Row 3 = old town masked street boxer with striking ivory fox mask, red tunic, black pants, dark gloves with white knuckle stripes.
Row 4 = midnight blue hooded boxer, pale glowing eyes, very distinctive trailing violet half-cape streaming behind back, silver gloves.
Row 5 = small wind-up tin robot boxer, brass round head with key sticking up, turquoise enamel body, bright cyan visor, rounded orange boxing gloves.
Row 6 = hulking charcoal steam robot with orange glowing eyes, oversized yellow industrial gauntlets, steel boiler and two stubby exhaust pipes on back.
Make one coherent, precisely aligned 4x6 transparent game sprite sheet. No unrelated objects.

## 챔피언의 길 인트로

내장 ImageGen으로 만든 두 시트다. 대사는 HTML에서 별도로 표시한다. `node work/tools/pack-art.mjs intro-gym intro-street`으로 게임용 WebP 네 장을 내보낸다.

### 체육관 청소와 야간 훈련

`intro-gym.png`의 윗줄 두 컷만 사용한다. 아래 두 컷은 이전 시안이다. 참고 자료는 기존 hero, portraitChampion, 체육관 포스터 시안이다.

Produce ONE high-quality narrative illustration sheet, a 2 by 2 pixel-art comic page FOR A MOBILE GAME, format portrait 4:5 (e.g. 1280x1600px). The whole image is divided precisely at x=50% and y=50% into FOUR EQUAL 4:5 full-bleed contiguous upright rectangular panels. TWO columns and TWO rows. NO gutters, NO margin, NO borders. The four quadrants are separate sequential keyframes of the same story with the same hero, readable in sequence. Each quadrant MUST also work on its own as a beautiful full-screen 4:5 illustration. Keep each panel's subjects comfortably inside the panel. I add the Korean subtitles and UI later in code. Absolutely NO words, NO lettering, no captions, no speech bubbles, no UI, no numerals, no logos or signatures, no watermarks anywhere including the poster.
Original BLU art direction. The 1st input is the CHARACTER reference for the protagonist, the 2nd is the opponent portrait ONLY in the poster in the last panel, the 3rd is local reference for the gym façade, palette and character proportions only, do NOT reproduce its UI or text. A hand-pixelled 1990s arcade boxing RPG opening cinematic. Rich detailed 16-bit pixel art with unmistakable chunky crisp square pixels, clustered shade steps, clean dark outline and restrained dithering, warm amber lights, saturated crimson gloves contrasting with midnight ink-blue shadows, atmospheric foreground silhouettes. Expressive athletic young ADULT male Korean boxer age 22, lean and scrappy, tousled fluffy near-black hair, characteristic jagged bangs with one eye visible, expressive dark eyes, tan skin, faded dark teal boxing shorts with ivory waistband, brown boots. Same recognizable appealing adult hero in all four, matching the references as a detailed cutscene version of the sprite. Natural gestures and anatomy. Strong readable shapes even on a small phone. Dramatic variation in camera distance between panels.
TOP LEFT, quiet wide establishing shot. Sunset pours in from tall high windows of a humble old brick boxing gym, floating amber dust, ropes and one red corner post clearly describe a boxing ring. INSIDE the ropes on the ring canvas the young hero wears a simple faded cream T-shirt over his boxing shorts, looks down as he works pushing a long wooden mop with both bare hands, mop head clearly touching the canvas, a little bucket nearby. He is the only person here. Evening glow, warm nostalgic. The mop, hands and face are easy to read.
TOP RIGHT, contrast, later the same gym is dark blue, closed, moonlight from the high windows. Dynamic profile of the SAME black-haired adult boxer now training alone, bare shoulders, wearing matching big RED boxing gloves with light cuffs and the same shorts. He is tightly framed waist up in left profile facing RIGHT, connecting a single straight punch with a large hanging dark brown leather heavy bag on the right. Other glove tucked up by his jaw. Sharp sweat droplets caught in the blue moonlight. No writing, no other people.
BOTTOM LEFT, dramatic story turn, gym lights suddenly back on in golden amber. Over-the-shoulder shot: close silhouette of our sweaty black-haired hero with one red glove in the LOWER LEFT foreground turning his head to look back. In midground center-right at the bright open gym doorway stands his unmistakable elderly stocky trainer with short gray hair, gray moustache, dark navy tracksuit with two white stripes down the sleeves and a white towel around his neck. Trainer has a kind, proud half smile, one hand on the light switch by the door, as if he caught the boxer practicing after hours. Warm expressive faces. Coach is the main focus in this panel.
BOTTOM RIGHT, payoff, cinematic hero portrait on his very first fight day. Golden sunrise outside that brick boxing gym. Punchy low camera angle showing face, upper body, both paired RED boxing gloves held near his chest, lean bare muscular shoulders and familiar messy black hair rim-lit in gold. Our same young ADULT boxer is large, clear, confident, determined with slight smile, looking up and forward to the RIGHT. Against the wall behind him up to the left, a much smaller taped vintage fight poster with the blond, golden-gloved purple-caped champion portrait from input 2 printed on it, graphic red rays only, NO text. This is a printed image not a second person. Frame the hero's eyes near the upper-middle, familiar red gloves near center, enough lower shadow below them to fade into game UI. Finish with a soaring, optimistic mood.
Critical: a single cohesive pixel art comic with the FOUR equally sized panels exactly in this order, four independently framed shots, edge-to-edge artwork, no decoration between panels or over the edges. No text at all. No photorealism, no 3D or airbrushed style.

### 체육관에 들이닥친 패거리와 거리의 대치

`intro-street.png`의 왼쪽과 오른쪽을 각각 3컷과 4컷에 사용한다. 참고 자료는 위의 인트로 원본, hood와 school 스프라이트다.

Draw ONE matching two-frame sequel strip for this original arcade game's intro. A landscape 8:5 full-bleed sheet (e.g. 1536x960) with exactly TWO EQUAL vertical 4:5 illustrations side by side. They meet EXACTLY at the vertical center line x=50%. NO gutters, NO borders. They are separate shots and will be displayed individually. Each half is one complete beautiful upright mobile game keyframe. This is ONLY THE NEW PAIR (panels 3 and 4). Do not redraw the earlier panels. No writing of any kind.
Input 1 is a style, location, lighting and CHARACTER reference only: match its very crisp chunky pixelated anime drawing exactly, same old trainer with grey mustache and white towel wearing a navy tracksuit, same brick gym, same determined athletic Korean young adult HERO aged 22, black tousled hair, tan skin, lean bare shoulders, big RED boxing gloves with cream cuffs, teal boxing shorts with an ivory waistband. Reference 2 shows the brawlers' sleeveless purple hoodies and wrapped hands; reference 3 shows a second adult brawler with silver hair and a green varsity jacket with cream sleeves. Match those enemy designs. NO sports match is going on. NO weapons, NO blood. Everyone is adult. Beautiful masterfully clustered pixel art, 1990s Japanese beat-em-up game intro. Deep ink-blue shadows and strong warm orange highlights, crisp blocky stairs and expressive highlights like the reference, detailed backgrounds. No vector or blurry digital painting. Do not add text, title, symbols, lettering, captions, dialogue bubbles, labels, numbers, UI, frames or watermarks. No text even in the scenery. Keep story details centered inside each frame and out of the bottom 17% fade area.
LEFT HALF: new scene 3, the shakedown. Inside the red-brick boxing gym at dusk. Dynamic medium shot from inside across the edge of a boxing ring. The wooden front door has been flung wide open. A broad adult silver-haired gangster in a green varsity jacket with cream sleeves leans aggressively from the RIGHT SIDE of this panel, face scowling, pointing a finger at the gym owner, demanding the keys. Two to three intimidating adult gang members in PURPLE sleeveless hooded sweatshirts crowd behind him in the open doorway. At the LEFT of this same panel the gray mustachioed elderly gym owner from the reference firmly stands his ground with a stern, worried expression, navy tracksuit and signature white towel around neck. Both faces are fully visible, readable, in profile facing each other. The confrontation must be instantly clear, not a fight or handshake. Red ring ropes in lower foreground. A pendulum lamp overhead. Hard orange slant of warm light through door. No smiling. The young hero is OUT OF VIEW in this shot.
RIGHT HALF: new scene 4, a very iconic dramatic action game key visual. The HERO is now OUTSIDE his gym in a dark blue paved city alley at vivid sunset, determined, about to face down waves of thugs. A dynamic low over-the-shoulder three-quarter rear view of our hero occupies the near LEFT foreground of the RIGHT picture only, with stunning golden rimlight picking out his messy black hair, focused visible side profile, muscular bare back, raised guarded RED BOXING GLOVES with ivory cuffs, waistband and teal shorts. He looks toward the RIGHT into a horde of 9-12 adult gang members blocking the road just ahead, distinct figures wearing purple sleeveless hoodies and green cream varsity jackets, fists raised toward him, a few larger leaders near us and many smaller silhouettes on the street behind, all opponents stand facing our hero. Single lone hero is distinct and prominent. Hero face and gloves and nearest enemies in center vertical band. This is one against a whole street. Red brick gym facade with a pair of gold boxing gloves relief high up, shuttered shops, wires and street lamps, receding city skyline, warm dramatic sunset clouds and deep blue paving stones. NO ring or spectators outdoors. Emotional, defiant moment.
Deliver ONE single landscape sheet with exactly TWO equal-width side-by-side portrait scenes as described, at same scale of visible pixels as the style reference.

## 챔피언의 길 5~20장 거리와 적

내장 ImageGen으로 만든 네 시트다. 4열 4행의 건물과 바닥은 5~20장 순서다. 건물과 적은 투명 PNG다. `node work/tools/pack-art.mjs campaign-ground campaign-fronts campaign-shops campaign-fighters`로 게임용 WebP 파일을 내보낸다.

### `campaign-fronts.png`

```text
Use case: stylized-concept. An original game sprite atlas for Boxer Rush, 16 different isolated building storefronts. Strict 4 columns × 4 rows = 16 equal cells, LANDSCAPE canvas aspect ratio 3:2. Each sprite centered in its own cell with 10% EMPTY TRANSPARENT padding on every side, NO overlapping cells, NO lettering, no text, no grid or labels or logo. Standalone chunky pixel-art buildings with dark aubergine outlines, readable silhouettes and rich but muted colors. Classic 32-bit overhead beat-em-up. Orthographic straight-on street elevation, horizontal level bottom edge, slight overhead angle shows shallow roof coping. Thin wide building facades with a horizontal frontage at ground level, compact silhouette, 1.7:1 width to height. No surrounding ground, sky, roads, shadows, people or vehicles. Every building is fully visible with true alpha all around. Each cell contains one building, exactly 16.
First row, left to right (1) teal art deco train station with round clock (2) night bazaar with red lanterns, striped awning (3) ochre bus garage with twin large doors (4) purple neon arcade with a glowing pixel alien.
Second row, left to right (5) iron truss bridge arch with steel girders and stone piers (6) aquamarine dock house with a life preserver (7) red brick warehouse with green sliding doors (8) shipyard gantry with overhead crane and chains.
Third row, left to right (9) slate freight terminal with yellow loading shutters (10) crimson and teal stacked shipping containers (11) coastal stone jetty outpost with striped lighthouse (12) downtown glass plaza pavilion with two white pillars.
Bottom row, left to right (13) navy television studio with roof satellite dish and pink neon lights (14) red stadium entrance with turnstiles and flags (15) elegant purple boxing clubhouse with golden glove ornament (16) ornate indigo finals coliseum entrance with gold trophy and spotlights. Distinct readable large designs. Preserve exact 4 by 4 grid with 16 detached building sprites.
```

### `campaign-ground.png`

```text
Use case: stylized-concept. Square image containing a pixel-art game tile texture atlas for Boxer Rush, EXACT 4 COLUMNS by 4 ROWS of 16 equal SQUARE seamless street floor texture samples edge-to-edge, NO gaps, NO labels, NO lines or gutters separating samples. EVERY one fills its entire quadrant to its edges. Straight down orthogonal view of ONLY flat ground. Each tile independent, uniform surface. NO curbs, drains, grass, obstacles, walls, reflections, buildings, large cracks, paths, markings, water or decorations. These are repeatable ground textures that will be seen underneath dozens of characters, low contrast, medium-dark muted colors, gentle variation and subtle wear, uniform diffuse overhead lighting, absolute flat 2D. Late 32-bit handheld pixel-art economy of shapes with short dithered clusters. Brick/plank shapes relatively small, 8-12 courses per square. NO lighting gradient, vignette, demarcation, bevels or text.
Row 1 left to right: (1) cool grey rectangular platform tiles, (2) dark purple plum cobbles, (3) desaturated brown asphalt, (4) faded blue herringbone brick.
Row 2: (5) dark gunmetal riveted steel plates, (6) driftwood warm brown horizontal boards, (7) burnt-red warehouse bricks, (8) blue-green oxidised iron plates.
Row 3: (9) industrial grey poured concrete, (10) old rust-brown metal cargo deck with fine ridges, (11) blue slate irregular paving, (12) neutral graphite granite square tiles.
Row 4: (13) midnight indigo polished rectangular tiles, (14) faded terracotta athletic rubber floor, (15) violet hexagonal stone pavers, (16) rich charcoal-black marble squares with fine dark ochre seams. Exactly 16 square samples of ground materials arranged in a precise 4-by-4 grid.
```

### `campaign-fighters.png`

```text
Use case: stylized-concept. Create a transparent sprite atlas of 6 original adult street brawlers for Boxer Rush. 4 exact columns by 6 equal-height rows. Portrait aspect ratio 2:3. Each of the 24 cells one whole body, generous clear alpha padding and NO overlaps or cell lines. Compact 32-bit classic arcade pixel art with readable dark outlines, 2.5 head tall chibi builds, big fists. Consistent slight top-down three-quarter side view. All facing RIGHT. One outfit per row with four DISTINCT poses, same size, same clothing repeated across each row. For each row left to right Column 1 guarded idle, Column 2 energetic full running stride, Column 3 extended punch to right, Column 4 recoil stagger leaning back. Each pose completely contained in its square. No shadows, props, labels, weapons, lettering, numbers, logos, effects, backgrounds or UI, true transparent background. Row 1: quick subway punk with vivid yellow beanie and turquoise sleeveless puffer, navy slacks. Row 2: chunky night-bazaar bruiser in purple tracksuit, white gloves and huge red mohawk. Row 3: dockyard brawler in yellow rain slicker, blue gloves, navy cap, beard. Row 4: hefty shipping-yard boxer in orange work overalls, steel visor, massive grey padded fists. Row 5: cocky downtown rival in white and magenta varsity jacket, indigo spiky hair, magenta gloves. Row 6: imposing fighter in black hood, crimson gloves and gold-trimmed fight shorts. Each row entirely different from the others. Strict 4 by 6 grid, same 4 poses repeated on a new fighter each row.
```

### `campaign-shops.png`

```text
Use case: stylized-concept. One original Boxer Rush pixel art sprite sheet of SIXTEEN different urban building fronts, each an isolated environment sprite. 4 columns by 4 rows strict invisible grid, landscape aspect ratio 3:2. EXACTLY 16 equally sized building facades, each fully contained in its own cell with 9% clear transparent margins on every side. True transparent alpha, no opaque background, NO ground strip or shadows, no text letters words or logos. Illustration for a classic late 32-bit arcade overhead beat-em-up game. All straight-on street facing elevation with slight overhead view showing shallow roofs, horizontal bottom edge. Compact, chunky pixel art shapes, dark purple ink outlines, warm windows, restrained palette. Readable when small. Low, wide 1.7:1 urban storefront sprites. No people, no labels, no cars, no scenery. Follow this order exactly:
ROW 1 left to right: (1) train station ticket window kiosk teal and gold arched roof, (2) nighttime red Chinese street food stall with yellow awning and glowing paper lanterns, (3) brick repair garage with yellow lintel and huge tire sign, (4) electric purple neon music store with glowing headphones sign.
ROW 2 left to right: (5) industrial steel bridge keeper's booth with big rivets, (6) teal fisherman's shop with anchor sign and hanging rope, (7) brick warehouse loading doors with attached boxes and green roof, (8) mustard yellow heavy machine shop with an attached crane arm.
ROW 3 left to right: (9) grey warehouse office with orange trim, (10) rust-red and blue cargo container office with a little exterior ladder, (11) seaside slate stone house with nautical signal flags and brass lantern, (12) bright urban glass corner cafe with blue awning and plants.
ROW 4 left to right: (13) purple radio studio with antenna and blue neon audio waveform motif, (14) red dome sports venue ticket gate and red banners, (15) luxurious plum and gold trophy shop, (16) gold-trimmed royal blue coliseum arched gate with giant winner wreath and two warm amber lights. 4 by 4 grid, every sprite independent and centered with generous empty padding.
```
