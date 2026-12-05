# 美术与科普资料

## 美术

饮食安排新增食物图标使用图像生成工具制作。以原有米饭、鸡肉和西兰花为画风参考，统一深棕轮廓与平涂阴影，整理为两张透明图集。

角色、训练室和奶油色界面采用用户选定的 L 版日系角色画法。五条跑酷路线以之后提供的清线手绘菜场作为景物参考，使用灰蓝石板、青绿棚布和较简洁的建筑色块。插画使用内置图像生成工具制作，界面和玩法道具配合工程里的原有尺寸绘制。

| 用途 | 工程素材 | 生成提示摘要 |
| --- | --- | --- |
| 六档镜前立绘 | `assets/hero-220-plus.png`、`assets/hero-200-220.png`、`assets/hero-180-200.png`、`assets/hero-160-180.png`、`assets/hero-140-160.png`、`assets/hero-under-140.png` | 同一成年角色，火滴眉、红黄火焰头、深色短袖运动连帽衫、奶油色内搭和红黑跑鞋。六档沿用同一视角和脚底位置。200–220 斤档参考相邻两张立绘生成，腰腹、脸颊和四肢的饱满程度取中间。140–160、160–180 和 180–200 斤档分别加圆下腹轮廓并调整衣摆。 |
| 六档跑步、待机、跳跃 | `assets/run-motion.png`（220+）、`assets/run-motion-200-220.png`、`assets/run-motion-180-200.png`、`assets/run-motion-160-180.png`、`assets/run-motion-140-160.png`、`assets/run-motion-under-140.png` | 参考各档立绘和原跑姿，用内置图像生成工具绘制六档体型的左右脚交替循环。保留 5 列 × 2 行、2720 × 868 像素和每格 544 × 434 像素规格。首格待机，中间八格跑步，末格为跳跃。跑鞋保持接近侧视，逐帧校准落脚线和头部位置，缓冲时头部略低，蹬地时回升。六档第 8 帧沿用同档第 4 帧的四分之三侧脸。低体重三档按立绘补画跑姿中上臂、前臂、膝盖和小腿的块面阴影，并对齐原有轮廓。 |
| 六档跳跃重绘 | 上述六张图集的末格 | 用内置图像生成工具参考同档跑步帧，统一四分之三侧脸、头身比例、肌肉块面阴影、配色和线条粗细。低于 160 斤的两档增加前后腿的展开幅度，低于 140 斤档的步幅最大。 |
| 六档滑铲 | `assets/daily-slide.png`（220+）、`assets/daily-slide-200-220.png`、`assets/daily-slide-180-200.png`、`assets/daily-slide-160-180.png`、`assets/daily-slide-140-160.png`、`assets/daily-slide-under-140.png` | 以用户确认的后仰撑地姿势为基准，使用内置图像生成工具参考同档跑姿重绘。按实际显示大小校准外轮廓粗细、肤色明暗、帽衫和跑鞋色彩，火焰发梢和发束分界按同档跑步帧收细。上身后仰，后手掌撑地，两只鞋在髋部前方，近侧腿向前伸，远侧腿抬膝弯曲。每档一张 760 × 365 像素透明图，按滑铲的地面位置和角色原点对齐，游戏内按原图宽高比等比绘制。 |
| 健身房训练动作 | `assets/stations/gym-*.png` | 用内置 ImageGen 以现有立绘重绘六档体型。共用 180–200 斤档的姿势母版，固定器械、镜头和动作起止位置。每张两列四行，依次为卧推、前侧面深蹲、硬拉和站立弯举。 |
| 赛道健身房 | `assets/stations/fitness-pavilion.png` | 用内置 ImageGen 参考现有前景素材的细描边和沿结构的明暗，绘制开放式训练棚、哑铃标志、橙色训练凳、双层哑铃架和壶铃。 |
| 知识站 | `assets/stations/knowledge-noticeboard.png`、`assets/stations/quiz-desk.jpg` | 用内置 ImageGen 参考赛道前景，将赛道知识站重绘为社区科普公告栏，配并排的运动和营养海报及橙色问答按钮。 |
| 六档力竭 | `assets/exhausted/` | 使用内置 ImageGen 分别参考六档立绘，绘制角色原地扶膝喘气，保留每档的身形、火焰发型和跑步服装。透明素材按双脚中心与赛道路面位置对齐。 |
| 河岸公园 | `assets/riverside.jpg` | 清晨河堤、青灰河水、垂柳、亭子和远处居民楼。 |
| 烟火菜场 | `assets/market.jpg` | 依照指定参考绘制青绿波边棚布、木牌、橙红灯笼、四组蔬菜筐和灰蓝石板。 |
| 街角训练馆 | `assets/gym-street.jpg` | 青色棚檐、玻璃窗内器材剪影与侧面球场。 |
| 雨天街区 | `assets/rain.png` | 灰蓝巷子、暖色窗光和积水倒影，沿用原画色彩并局部清理雨丝。 |
| 雾中步道 | `assets/fog.jpg` | 浅雾中的山坡、松树、栏杆和远处瓦屋。 |
| 跑酷前景 | `assets/foreground/` | 以当前五张清线手绘背景为参考，使用内置图像生成工具制作蓝灰石板路、排水沟、跨栏、低棚、吊箱、踏台和临时桥。关卡按原落脚线、沟沿和通行高度摆放素材。 |
| 高架石台 | `assets/foreground/stone-deck.png` | 使用内置 ImageGen 参考烟火菜场实机画面，重绘正视的蓝灰石砌桥身和浅色压顶。长平台与短踏台共用这张贴图，Godot 绘制等宽的圆角描边。 |
| 高架石台立柱 | `assets/foreground/stone-pier.png` | 使用内置 ImageGen 参考高架桥身，绘制蓝灰石块、细描边和略宽的石基。短立柱从顶部取样，使石基保持原比例。 |
| 可冲破石墙 | `assets/foreground/breakable-stone-wall-thin.png` | 使用内置图像生成工具基于原石墙收细外轮廓和石缝，保留九层石块、暖色亮边和裂纹。撞碎时从同一张贴图截取石块。 |
| 可冲破木箱墙 | `assets/foreground/breakable-crate-wall.png` | 使用内置图像生成工具，以悬挂木箱和木板为木材样式参考，绘制四只叠放的木箱。赛道等概率生成石墙或木箱墙，撞碎时使用对应贴图。 |
| 滑铲低棚 | `assets/foreground/canopy-cafe.png`、`assets/track/canopy-cafe-post.png` | 使用内置图像生成工具，对照木板、临时桥、跨栏和水壶的细线和明暗，整体绘制咖啡店的奶油白与咖啡棕条纹遮阳篷，配短垂边和深灰金属支架，再从同一张图切出棚顶和支柱。 |
| 路障 | `assets/foreground/hurdle-folding.png`、`assets/foreground/hurdle-municipal.png` | 使用内置图像生成工具，对照木板、临时桥和拾取道具，绘制红白折叠路障与蓝色市政围栏。生成路障时等概率选用一款，完整贴图与碎片共用对应样式。 |
| 跑酷特效与操作提示 | `assets/track/`、`scripts/run_wake.gd` | 以内置图像生成工具参考主角立绘的深暖色轮廓、清晰块面和赛璐璐阴影，绘制薄雾、雨丝、积水、水纹、火星和接触阴影。Godot 着色器绘制尾部透明的动作箭头。冲刺速度线和滑铲尘雾由 Godot 在赛道坐标中生成，随时间展开、飘散和淡出。 |
| 背景雾气 | `assets/track/fog-wisp.png`、`scripts/backdrop_mist.gd` | 雾中步道的远近雾层按不同速度漂移。雨天街区的薄雾贴着背景路面低处掠过。Godot 对原手绘雾纹做连续弯曲，并随时间改变透明度。 |
| 赛道路牌与拾取物 | `assets/track/`、`assets/track/pickups/` | 沿用主角立绘的清线卡通风格，绘制城市检查点蓝牌、奶油色训练站牌、棚柱、挂链和拾取物。检查点路牌参考训练站牌的线条和跨栏的金属上色，以内置 ImageGen 绘制蓝色铝牌、浅色细边和灰色金属立柱。站点名称和编号由 Godot 绘制。 |
| 赛道食物 | `assets/track/pickups/broccoli.png`、`whole-wheat-toast.png`、`fried-drumstick.png`、`donut.png` | 西兰花和全麦面包沿用配餐插画。炸鸡腿和甜甜圈由内置 ImageGen 生成，共同参考香蕉与奶茶的暖棕细轮廓、平涂、左上高光与右下阴影，使用透明底，按 45 像素检查轮廓。炸鸡腿采用斜向构图，左下露短骨，肉面用少量弧形脆皮纹。甜甜圈采用珊瑚粉草莓糖霜、浅金糖粒、暖棕烘焙边和通透的中心圆孔。 |
| 训练站插画与卡路里币 | `assets/track/training/`、`assets/track/calorie-coin.png` | 以主角立绘为风格参考，绘制配餐食材和金色卡路里币。采用大块平涂、少量硬边阴影和清晰轮廓。 |
| 镜前训练室 | `assets/studio.jpg` | 暗青墙面、正面全身镜和浅木地板，窗光与器材集中在边缘。 |
| 饮食安排背景 | `assets/backgrounds/dining-room.jpg` | 内置 ImageGen 参考镜前训练室。近景是浅木餐桌、青绿色陶瓷盘、筷子和餐巾，边缘保留暖色窗光。 |
| 卡路里商店背景 | `assets/backgrounds/calorie-shop-v2.jpg` | 内置 ImageGen 参考镜前训练室画风，并按实机界面的留白安排画面。店内有玻璃门、条纹棚、价签货架、手提篮和前景收银台。 |
| 商店装备 | `assets/shop-gear.png` | 弹力带、便当盒、跑鞋、水壶，沿用角色的手绘轮廓和两层块面阴影，排成四列透明图集。 |
| 手腕和跑鞋三档装备 | `assets/shop-wrist-shoe-tiers.png` | 内置图像生成工具绘制 3 列 × 2 行透明图集。沿用装备的暖深棕清线、奶油色高光与块面阴影。上排从绿色硅胶手环、蓝色运动手环到橙色运动手表，下排从绿色帆布跑鞋、蓝色缓震跑鞋到橙色竞速跑鞋。 |
| 发带、护膝、水壶、耳机三档装备 | `assets/shop-training-tiers.png` | 内置图像生成工具绘制十二件清线手绘装备。每行对应一个部位，从左到右为绿、蓝、橙三档。发带从毛圈棉升级到透气拼接和系带款，护膝从软套升级到双绑带和铰链护壳，水壶从旋盖升级到翻盖和竞速咬嘴，耳机从有线耳塞升级到无线耳挂和骨传导后挂。 |
| 能量饮料补给 | `assets/supplies/energy-drink.png` | 用内置 ImageGen 参考原水壶与奶茶的暖棕细描边和块面上色，绘制透明底蓝绿色铝罐。罐顶露出银色拉环，罐身正面放黄色闪电，高光沿左上受光面，右侧以一块深青色收暗。 |
| 应急护垫补给 | `assets/supplies/emergency-pad.png` | 用内置 ImageGen 参考原橙色护垫和蓝色线圈本的清线手绘风格，绘制带两条深灰搭扣的橙色缓冲护垫。正面印奶油色盾牌，高光沿左上受光面，侧边和底面保留连贯暗部。 |
| 知识站笔记补给 | `assets/supplies/quiz-notes.png` | 用内置 ImageGen 参考原蓝色线圈本重绘。沿用四枚奶油色线圈、纸页边和暖棕描边，米色封面标签以砖红色哑铃为主图，下方保留缩小的双点路线。透明底按商店卡片的显示尺寸校对。 |

原始场景插画为 1672 × 941 像素。五条赛道另用 `assets/backgrounds/` 中的 3779 × 848 像素全景图滚动。每张全景的中段和循环接缝都重绘成连续景物，按路沿、栏杆和河面高度与两侧原画对齐。

续景使用内置图像生成工具。共同提示为参考各条赛道的原图，绘制相同配色、平视和清线手绘风格的 3:1 横向续景。两端分别衔接原图的右边和左边，保留水平路沿、蓝灰石板和安静的接缝区域，画面中无人、无界面和无新增文字。

接缝重绘同样使用内置图像生成工具。以跨过接缝的 896 × 848 像素裁图为输入，保持两侧构图和轮廓，重画中央约 136 像素的交叠区域。提示词要求将树干、柳枝、瓦顶、棚布、围栏和山脊分别画成连贯的轮廓，水线、墙基和石板接缝与两侧对齐。

| 赛道全景 | 续景提示 |
| --- | --- |
| `riverside-panorama.jpg` | 低矮石拱桥、柳树、水边平台和远处白墙民居。 |
| `market-panorama.jpg` | 窄幅水果铺、石拱巷口、吊灯和干货铺，延续青绿棚布和蓝灰瓦。 |
| `gym-street-panorama.jpg` | 有围栏和篮筐的室外球场、休息棚、长椅和带侧窗的器材房。 |
| `rain-panorama.png` | 雨巷、木廊、暖窗、盆栽和积水。原图仅做局部修补，局内雨丝由 Godot 实时绘制。 |
| `fog-panorama.jpg` | 雾谷、错落山脊、远处民居、松树和低矮的石砌观景台。 |

面板、按钮、计量条和图标为 SVG。跑酷贴图按场景与动作由 Godot 合成，文字和实时计量由界面绘制。

<details>
<summary>高架石台与立柱完整生成提示词</summary>

桥身

```text
Use case: stylized-concept. Create an original 2D side-scrolling game texture for the visible front face of a raised stone footbridge. Use the reference screenshot only for the project's existing clean hand-drawn cartoon finish, muted blue-gray colors and camera angle. This is the new standalone footbridge material. Show one very wide and shallow, completely flat frontal strip of blue-gray masonry, about 8:1 or wider. It has a thin continuous light gray stone cap with subtle small joints, a clear bevel underneath, two low courses of horizontally laid cut stone blocks with restrained staggered joints in a finer desaturated indigo line, sparse small hand-drawn edge highlights, and a slightly darker base course. Keep the cap and the horizontal courses perfectly straight and parallel, with quiet colors and stable shading across the full width. All details must read when the whole strip is only 30 pixels high on screen. Make the central masonry extend to both ends, with no end features, to work at multiple widths. The artwork is a rectangular interior material and the game adds the outer dark rounded ink border. Present the strip across nearly the full width on a plain white background, leaving ample white above and below the strip for clean extraction. No perspective, no side face, no end caps, no outer outline, no feet, no supports, no characters, no road surface, no backdrop, no text, no extra sample panels.
```

立柱

```text
Use case: stylized-concept. Draw one transparent game sprite of a tall, narrow stone bridge pier for the existing 2D Chinese side-scrolling game's raised stone platform. The screenshot is a style and proportion reference: match the blue-gray stone masonry and thin warm charcoal outlines of the horizontal bridge deck, and replace the glossy, plain vertical bar shown beneath it with masonry. Output just the single isolated pier. Perfectly straight-on orthographic front elevation, no vanishing points or visible top plane. A simple slim structural column about 5 to 5.5 times as tall as it is wide, with parallel plumb sides. Build it from six or seven subtly varied blue-gray cut stone blocks stacked vertically, with horizontal close-set seams, simple flat faces, modest block-by-block bevel highlights and a narrow shaded facet on the right. The very bottom finishes in a slightly wider low rectangular stone plinth with subtly clipped corners and no flare above it. The top is flat and plain and will be hidden under the bridge deck at varying heights. Use the screenshot's clean fine hand-drawn cartoon lines and restrained flat cel shading. Tones around #78819a on the main stone faces, muted slate #59647f for narrow shaded edges and #3d2b24 only for the slim outer silhouette. Structure should remain readable at 30 pixels wide. Keep it quiet enough to sit behind the runner. Transparent background, clean alpha, centered sprite with comfortable margins, no cast shadow, no terrain, no decorative carving, no rounded metal tube, no continuous glossy highlight down the side, no separate graphics, no labels, no text.
```

</details>

### 餐桌与商店背景提示词

使用内置 ImageGen，以 `assets/studio.jpg` 为风格参考。餐桌使用共同部分与对应场景部分，重绘后的商店使用独立提示并参考实机截图的界面遮挡。

<details>
<summary>完整制作提示词</summary>

共同部分

```text
Use case: stylized-concept. Full-screen 16:9 landscape background key art for an existing Chinese 2D Godot game. Reference image only for perspective, medium, light, and visual style. Match the supplied training room: clean hand-drawn cartoon linework, thin warm-brown controlled outlines, precise cel-painted planes and edges, broad flat material colors, faint wood grain, quiet desaturated petrol-teal walls, honey-brown wood, ivory and olive accents, strong golden afternoon light from a wood-framed window to the upper left, angular sun patches, and a mildly eye-level side-view indoor perspective. Crisp restrained detail and attractive negative space. Static illustration, edge to edge. No text anywhere, signage lettering, watermarks, glyphs, UI widgets, interface rectangles or characters. Keep visual contrast restrained as a background for warm ivory game cards.
```

饮食安排

```text
Depict a simple home dining nook in the same building, with a warm wood dining table in the near foreground. We need the table to read from its wide horizontal front edge and top surface across the bottom 22 percent of the image, with a clean pale sage ceramic plate partly visible along the lower center-left, a pair of chopsticks and a folded oat-colored napkin nearer the lower right. Leave usable empty table between these objects. Behind, a quiet teal wall, wooden chair backs low in frame, a sunlight window to the far left and a simple ceramic pitcher or small plant at the far right. The large central area is mostly covered by UI in the game, so conserve detail there and carry the room mood and storytelling through the outer edges and foreground. A comfortable, believable eating area with no mirror, no exercise equipment, no counter full of clutter.
```

卡路里商店重绘

```text
Use case: stylized-concept. Paint a new 16:9 full-bleed landscape background for the existing Calorie Shop page in a 2D hand-drawn game.

Reference 1 is the mirror training room, for style only. Match its warm fine ink contours, crisp cel-painted shapes, deep muted teal, caramel/orange wood, olive accents, and golden slanted late-afternoon window light. Reference 2 is an actual game screenshot, for UI coverage only. Do not paint any part of its UI or letters.

Instead of a training-room-looking space with a bare teal wall, show a clearly recognizable, small, cozy neighborhood fitness-and-food retail shop. Think of a compact shop viewed from just inside the doorway, with a shopfront display window and a deliberate warm, intimate mood. Put short rows of fully stocked narrow wooden display shelves, lined-up tins and water bottles with simple unlettered label blocks, and small ivory price tabs in a thin line on each shelf edge. There is a low canvas valance in muted jade and ivory stripes above the shelving near the upper right. Use angled afternoon light from a glass storefront with a timber frame at the left edge. No gym machines, exercise rack, oversized bare center wall or mirror.

Composition is explicitly designed for real UI that masks almost all of the middle: put the striped shop valance and at least one row of shelf products between 12% and 23% down the image on the right half, where they will still be seen. Create a distinctly recognizable near-foreground shop checkout in the lower-right corner with a register and a wicker shopping basket. The counter top starts roughly 83% down the picture, with the chunky register keypad, its till front and a little white receipt deliberately far down in the bottom 12%, around 82% of frame width. Arrange a stack of shallow shopping baskets and kraft paper bags by the lower left, visible between the bottom of the UI and the frame edge. There should be sufficient dark value contrast to read the outlines of these retail shapes even with a translucent dimming layer. Tie everything together with plain dark teal and golden brown tones, no harsh white cutouts.

The result is an illustration of the environment alone, no characters, no actual text, no watermarks, no signage lettering, no overlay or any drawn interface. Preserve a production-quality 16:9 frame and prioritize a recognizable checkout/corner shop at first glance.
```

</details>

## 开放素材

- 跑酷配乐使用 Fupi 的 [Funky Disco Beats to Boogie/Woogie to](https://opengameart.org/content/funky-disco-beats-to-boogiewoogie-to)。标题、训练室与结算配乐使用 omfgdude 的 [Lofi Hip Hop Loop](https://opengameart.org/content/lofi-hip-hop-loop)。两首均为 CC0 1.0，使用作者提供的 Ogg Vorbis 音源，在游戏中分别循环并调整音量。
- UI 数字使用宽度微调后的 [Barlow Condensed Bold](https://github.com/google/fonts/tree/main/ofl/barlowcondensed)，采用 SIL OFL 1.1，授权文本位于 `assets/interface/BARLOW-OFL.txt`。
- 主界面标题使用站酷快乐体的七字子集，采用 SIL OFL 1.1，授权文本位于 `assets/interface/ZCOOL-KUAILE-OFL.txt`。[Google Fonts 源文件](https://github.com/google/fonts/tree/main/ofl/zcoolkuaile)
- Web 版界面使用 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 的半粗体子集，采用 SIL OFL 1.1，授权文本位于 `assets/interface/NOTO-SANS-SC-OFL.txt`。
- 跑步脚步取自 Joseph SARDIN 的 [Footsteps, Shoe on Concrete](https://bigsoundbank.com/footsteps-shoe-on-concrete-s0514.html)，冲刺取自 Woven 的 [Fast Whoosh](https://www.woven.video/sfx/whoosh-sound-effect)。均为 CC0。
- 起跳、滑铲、撞开障碍和跑步失误分别取自 Freesound 上 khenshom 的 [衣料摩擦](https://freesound.org/people/khenshom/sounds/481075/)、LPA134 的 [鞋底擦混凝土](https://freesound.org/people/LPA134/sounds/329514/)、ittou 的 [纸箱撞击](https://freesound.org/people/ittou/sounds/465450/)和 jcdecha 的 [布料撞墙](https://freesound.org/people/jcdecha/sounds/235451/)。均为 CC0。
- 按钮、体力提醒、操作失败、举重反馈和训练完成音取自 Robin Lamb 的 [UI Sound Effects](https://opengameart.org/content/ui-sound-effects-button-clicks-user-feedback-notifications)。拾取、无币结算和商店兑换音取自 WobbleBoxx 的 [Level up, power up, Coin get](https://opengameart.org/content/level-up-power-up-coin-get-13-sounds)。均为 CC0。
- 知识站答对提示音和结算时卡路里币递增的音效由本项目合成。

## 食物卡数据来源

食物卡使用 USDA FoodData Central 的 SR Legacy 数据，按每 100 克可食部分记录能量、总碳水化合物、蛋白质和脂肪。热量取整到 1 大卡，营养克数显示两位小数。乳清蛋白粉、豆浆等采用下表所列代表性产品的数据。 [USDA FoodData Central 数据下载](https://fdc.nal.usda.gov/download-datasets/)

| 食物及准备方式 | FoodData Central 条目 |
|---|---|
| 熟白米饭 | [169757](https://fdc.nal.usda.gov/food-details/169757/nutrients) |
| 去皮水煮红薯 | [168484](https://fdc.nal.usda.gov/food-details/168484/nutrients) |
| 干燕麦片 | [173904](https://fdc.nal.usda.gov/food-details/173904/nutrients) |
| 水煮甜玉米 | [169999](https://fdc.nal.usda.gov/food-details/169999/nutrients) |
| 去皮水煮土豆 | [170440](https://fdc.nal.usda.gov/food-details/170440/nutrients) |
| 烤全麦面包 | [172689](https://fdc.nal.usda.gov/food-details/172689/nutrients) |
| 熟藜麦 | [168917](https://fdc.nal.usda.gov/food-details/168917/nutrients) |
| 无加盐熟小麦面条 | [168928](https://fdc.nal.usda.gov/food-details/168928/nutrients) |
| 烤去皮鸡胸肉 | [171477](https://fdc.nal.usda.gov/food-details/171477/nutrients) |
| 硫酸钙制作的硬豆腐 | [172475](https://fdc.nal.usda.gov/food-details/172475/nutrients) |
| 水煮全蛋 | [173424](https://fdc.nal.usda.gov/food-details/173424/nutrients) |
| 熟养殖大西洋鲑 | [175168](https://fdc.nal.usda.gov/food-details/175168/nutrients) |
| 水浸淡色金枪鱼罐头，沥干 | [171986](https://fdc.nal.usda.gov/food-details/171986/nutrients) |
| 熟去可见脂肪的上腰脊牛排 | [168634](https://fdc.nal.usda.gov/food-details/168634/nutrients) |
| 烤瘦猪里脊 | [168250](https://fdc.nal.usda.gov/food-details/168250/nutrients) |
| 熟虾仁 | [175180](https://fdc.nal.usda.gov/food-details/175180/nutrients) |
| 熟大西洋鳕鱼 | [171956](https://fdc.nal.usda.gov/food-details/171956/nutrients) |
| 水煮小白菜 | [170391](https://fdc.nal.usda.gov/food-details/170391/nutrients) |
| 水煮西兰花 | [169967](https://fdc.nal.usda.gov/food-details/169967/nutrients) |
| 生番茄 | [170457](https://fdc.nal.usda.gov/food-details/170457/nutrients) |
| 生胡萝卜 | [170393](https://fdc.nal.usda.gov/food-details/170393/nutrients) |
| 水煮菠菜 | [168463](https://fdc.nal.usda.gov/food-details/168463/nutrients) |
| 水煮南瓜 | [168449](https://fdc.nal.usda.gov/food-details/168449/nutrients) |
| 生香蕉果肉 | [173944](https://fdc.nal.usda.gov/food-details/173944/nutrients) |
| 带皮生苹果 | [171688](https://fdc.nal.usda.gov/food-details/171688/nutrients) |
| 生蓝莓 | [171711](https://fdc.nal.usda.gov/food-details/171711/nutrients) |
| 生橙子果肉 | [169097](https://fdc.nal.usda.gov/food-details/169097/nutrients) |
| 全脂牛奶 | [172217](https://fdc.nal.usda.gov/food-details/172217/nutrients) |
| 原味脱脂希腊酸奶 | [170894](https://fdc.nal.usda.gov/food-details/170894/nutrients) |
| 无糖豆浆 | [175215](https://fdc.nal.usda.gov/food-details/175215/nutrients) |
| 生牛油果果肉 | [171705](https://fdc.nal.usda.gov/food-details/171705/nutrients) |
| 杏仁 | [170567](https://fdc.nal.usda.gov/food-details/170567/nutrients) |
| 核桃仁 | [170187](https://fdc.nal.usda.gov/food-details/170187/nutrients) |
| 无盐干烤花生仁 | [173806](https://fdc.nal.usda.gov/food-details/173806/nutrients) |
| 橄榄油 | [171413](https://fdc.nal.usda.gov/food-details/171413/nutrients) |
| 乳清蛋白粉 | [173180](https://fdc.nal.usda.gov/food-details/173180/nutrients) |

## 科普出处

- 合理搭配、食物多样和营养标签。 [《中国居民膳食指南（2022）》核心推荐](https://wjw.fj.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm)
- 能量平衡、能量消耗和体重变化。 [NIDDK 模型说明](https://www.niddk.nih.gov/research-funding/at-niddk/labs-branches/laboratory-biological-modeling/integrative-physiology-section/research/body-weight-planner) · [Hall 等对动态能量平衡的研究](https://pubmed.ncbi.nlm.nih.gov/21872751/)
- 日常活动、适度运动强度和肌肉力量。 [NIDDK 身体活动](https://www.niddk.nih.gov/health-information/weight-management/tips-get-active-eat-healthy-feel-great) · [CDC 活动强度](https://www.cdc.gov/physical-activity-basics/measuring/index.html) · [美国身体活动指南](https://www.cdc.gov/physical-activity/media/pdfs/Physical_Activity_Guidelines_2nd_edition.pdf)
- 短期体重变化。 [克利夫兰诊所体重波动](https://health.clevelandclinic.org/weight-fluctuations)
- 作息、调整计划与体重维持。 [NHLBI 健康睡眠习惯](https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits) · [CDC 健康习惯](https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html) · [CDC 体重维持](https://www.cdc.gov/healthy-weight-growth/losing-weight/keeping-it-off.html)
