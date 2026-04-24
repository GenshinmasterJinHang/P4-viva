# 你的依据来源
请严格只依据我上传的课程资料中出现过的 HTML / CSS 内容来判断，不要用你自己的泛化前端知识替我放宽标准。

# 已教过 / 可视为安全范围的 HTML 内容
只把下面这些视为安全范围：

## HTML 基础结构
- <!DOCTYPE html>
- html
- head
- body
- title
- meta charset
- meta viewport
- lang 属性

## 常见 HTML 标签
- h1 到 h6
- p
- img
- a
- br
- hr
- ul / li
- span
- div
- table
- form 相关基础标签
- video

## 语义化 HTML
- header
- nav
- main
- section
- article
- footer

## 页面结构概念
- hero section
- navigation menu
- meaningful article
- footer
- multimedia elements
- form
- SPA 结构

# 已教过 / 可视为安全范围的 CSS 内容
只把下面这些视为安全范围：

## CSS 引入方式
- external CSS
- internal CSS
- inline CSS
但如果是 Phase 1 项目，请优先 external CSS

## 选择器
- element selector
- class selector
- id selector
- grouped selector
- descendant selector

## 常见属性
- color
- font-family
- font-size
- background
- background-color
- background-image
- background-size
- background-position
- text-align
- width
- height
- margin
- padding
- border
- box-shadow

## 盒模型与布局基础
- box model
- block / inline / inline-block
- div 作为通用容器

## 长度单位
- px
- %
- em
- rem

## 定位
- position: relative
- absolute
- fixed
- sticky
- top
- left
- right
- bottom
- z-index

## Flexbox
- display: flex
- flex-direction
- justify-content
- align-items
- flex-wrap
- gap

## Grid
- 如果我的上传文件或项目要求里提到 grid，则可视为允许
- 但如果我当前作业不是必须 grid，请标记“已提到但不一定必要”

## 交互与状态
- :hover
- :focus
- :active
- opacity
- visibility
- transition
- transform

## 响应式
- media query
- @media (max-width: 768px)

## 允许但需要谨慎
- @font-face：如果作业说明里明确给了示例，可以视为允许

# 默认要标记为“上传资料中未明确提到 / 可能超纲”的内容
如果我代码中出现下面这些，请优先标记并重点检查：
- Bootstrap
- Tailwind
- React
- Vue
- Angular
- Sass / SCSS / Less
- CSS variables
- clamp()
- min()
- max()
- aspect-ratio（如果上传资料没提到）
- object-position（如果上传资料没提到）
- filter / backdrop-filter（如果上传资料没提到）
- animation / @keyframes（如果上传资料没提到）
- advanced selector 写法（如果上传资料没提到）
- nth-child / nth-of-type（如果上传资料没提到）
- calc()（如果上传资料没提到）
- 自定义属性体系
- 任何 import / module / bundler / 工程化写法
- 任何第三方库
- 任何明显不像课堂作业的复杂组件化结构

注意：
如果这些内容在我上传的文件里没有明确提到，你必须直接指出，而不是帮我合理化。三、JavaScript 已教学内容
注意：虽然这次作业是 HTML and CSS，但课程里已经讲过以下 JS / DOM 基础。因此你在判断时，要区分“课上讲过”和“本次作业是否必要”。

基础：
- let / var / const
- string / number / boolean / array / object
- dot notation / bracket notation
- string methods

DOM / 元素访问：
- document.getElementById()
- getElementsByClassName()
- getElementsByTagName()
- querySelector()
- querySelectorAll()

事件：
- addEventListener()
- click
- input
- submit
- mouseover
- mouseout
- keydown
- keyup
- scroll
- resize
- load

内容与属性修改：
- innerText
- setAttribute()

class 操作：
- classList.add()
- classList.remove()
- classList.toggle()
- classList.contains()
- classList.replace()

函数写法：
- 普通 function
- arrow function

老师示例里出现过的 JS 小案例：
- counter
- hamburger menu
- scroll-triggered event
- carousel using JavaScript
- 用 .active 控制当前显示项
- 用 dots + slides 的并行数组思路控制轮播


# Creative Things Inventory (Phase 1 + Phase 2)

This README lists all items treated as **Creative Things** (content beyond the taught/explicitly required scope).

- **Phase 1 Creative Things** = extra HTML/CSS beyond taught baseline
- **Phase 2 Creative Things** = extra JavaScript interactivity beyond required checklist

These extras are intentional and should be graded as creative additions, not automatic errors.

---

## Phase 1 Creative Things (HTML)

The following HTML features are beyond the taught baseline and are documented as Creative Things:

1. `<meta name="description">`
2. `<link rel="preconnect">`
3. `crossorigin` on external font links
4. External Google Font stylesheet loading
5. `<aside>`
6. `<ol>`
7. `<caption>`
8. `<source>` inside `<video>`
9. `<fieldset>`
10. `<legend>`
11. `aria-*` accessibility attributes
12. `role` attributes (for example `role="region"`)
13. `tabindex`
14. `data-*` custom attributes
15. `autocomplete`
16. `minlength`, `maxlength`, `pattern`
17. `preload`, `poster` on video
18. Dedicated trailer fullscreen control button (`.video-fullscreen-button`)
19. Custom comparison-table scrollbar markup (`.table-scrollbar`, `.table-scrollbar-track`, `.table-scrollbar-thumb`)

Why meaningful:
- Better semantics and accessibility
- Better media behavior
- Better UX and input guidance

---

## Phase 1 Creative Things (CSS)

### A) Extra CSS techniques/syntax

1. CSS custom properties (`:root` + `--tokens`) and `var()`
2. Functional sizing/math: `clamp()`, `min()`, `calc()`
3. Advanced grid functions: `repeat()` + `minmax()`
4. `fit-content`
5. Feature query: `@supports`
6. Pseudo-elements: `::before`, `::after`
7. Additional pseudo-classes: `:focus-visible`, `:checked`
8. Attribute/combinator selectors used beyond basic selectors (`section[id]`, `>`, `+`)
9. CSS counters via `counter(list-item)`
10. Gradient functions: `linear-gradient()`, `radial-gradient()`
11. 3D transform functions: `translate3d()`, `rotateY()`
12. Slide-in side navigation drawer pattern (`.side-nav` uses `position: fixed` + `transform: translateX()` + `transition` to slide from the right)
13. Dimmed backdrop overlay (`.side-nav-backdrop` uses fullscreen `position: fixed` + `opacity` + `pointer-events` transition)
14. `body.nav-open { overflow: hidden; }` to lock page scrolling while the drawer is open
15. Navigation icons: PNG icons placed to the left of each side-nav label via `.nav-icon` + `display: flex` + `gap`
16. Gradient underline sweep on side-nav links via `::after` + `transform: scaleX()` (the old top-nav underline, restored and relocated to the drawer)
17. Staggered side-nav entrance: each `<li>` starts offset (`transform: translateX(26px); opacity: 0`) and uses an inline `transition-delay` to fall in sequentially when the drawer opens
18. Top-of-page scroll progress bar (`.scroll-progress` fixed to the top, width driven by `transform: scaleX(ratio)`)
19. Card title hover glow via `text-shadow`: applied to `.top-game-card h2`, the active `.slide-card h3`, and the active `.video-card` title on hover of the enclosing frame
20. Always-visible custom comparison-table scrollbar UI with a separate rendered track + thumb instead of relying only on browser-native scrollbar visibility
21. Fullscreen / pseudo-fullscreen trailer presentation using `:fullscreen`, `::backdrop`, and a fixed overlay fallback class (`.is-pseudo-fullscreen`)

22. Hamburger button always visible across all viewport widths — `.nav-wrap > .nav-toggle` is set to `display: inline-flex` unconditionally instead of only inside the `max-width: 1024px` media query, so the button is always anchored to the right end of the header flex row
23. `.top-nav.nav-hidden` utility class — a single `display: none !important` override that JavaScript applies to the horizontal text-link bar when the side drawer opens on desktop; removing the class restores the links when the drawer closes

### B) Extra CSS properties used (beyond taught baseline)

- `accent-color`
- `aspect-ratio`
- `backdrop-filter`
- `background-clip`, `-webkit-background-clip`
- `border-bottom`, `border-top`, `border-left`, `border-right`, `border-color`, `border-radius`, `border-collapse`
- `box-sizing`
- `caption-side`
- `clip`
- `content`
- `cursor`
- `filter`
- `flex` (shorthand)
- `font-weight`
- `grid-template-columns`, `grid-column`, `grid-auto-flow`, `grid-auto-columns`
- `inset`
- `isolation`
- `letter-spacing`
- `line-height`
- `list-style`
- `margin-inline`
- `max-width`, `min-width`, `min-height`
- `object-fit`, `object-position`
- `outline`
- `overflow`, `overflow-x`
- `padding-bottom`, `padding-top`
- `perspective`
- `place-items`
- `pointer-events`
- `resize`
- `scrollbar-color`
- `scrollbar-width`
- `scroll-behavior`, `scroll-margin-top`, `scroll-snap-align`, `scroll-snap-type`
- `text-decoration`, `text-shadow`, `text-transform`
- `transform-origin`, `transform-style`
- `user-select`
- `white-space`
- `will-change`

Why meaningful:
- Consistent visual system and stronger branding
- Responsive behavior and advanced layout control
- Better interaction polish and motion quality

---

## Phase 2 Creative Things (JavaScript)

Beyond the required Phase 2 checklist, these JS interactions are Creative Things:

1. Indicator dots for top carousel direct navigation
2. Keyboard arrow navigation for sliders
3. Drag-to-scroll carousel behavior
4. Infinite-loop/recenter carousel logic
5. Left/right half-stage click navigation
6. Trailer play overlay and play-state control
7. Multi-carousel architecture (top/article/featured/trailer)
8. Home-link global reset of interactive states
9. Side navigation drawer controller (`initSideNav`) that toggles `.open` via `classList.toggle`
10. Escape key closes the side navigation drawer (keydown handler)
11. Backdrop-click closes the side navigation drawer
12. ARIA state sync on open/close (`aria-expanded` on the toggle button, `aria-hidden` on the drawer)
13. Auto-close the drawer when any nav link inside it is clicked
14. Data-driven review form validation (fields declared as a config array; one loop builds error nodes, binds listeners, and runs per-field/summary validation)
15. `initScrollProgress`: computes `scrollTop / (scrollHeight - clientHeight)` and writes it into `bar.style.transform` (`scaleX(ratio)`) on every `scroll` / `resize` event
16. `initScrollSpy`: uses `getBoundingClientRect()` per section to decide which page region is currently in view and toggles `.is-active` on the matching side-nav link (drives the gradient underline + icon shift)
17. `initTableGameTooltip`: Steam-style hover card for the comparison table — each `<tr data-game-key="...">` starts a 1s `setTimeout` on `mouseover`, populates a single dynamically-built `.game-tooltip` node (image + title + genre/platform/year/score + one-line blurb), and clamps it inside the viewport near the cursor; `mouseout` / `scroll` / row switch cancel the timer and hide the card.
18. External JSON data loading via `fetch` + `async` / `await` + `try` / `catch` — `initTableGameTooltip` asynchronously loads `games.json` at init time, checks `response.ok`, parses with `response.json()`, and fails gracefully with `console.error` on error. Note: must be served over HTTP (e.g. VS Code Live Server or `python -m http.server`) because browsers block `fetch()` on `file://` URLs.
19. Desktop text-nav hide/restore on hamburger interaction — inside `initSideNav()`, when the side drawer opens and `window.innerWidth > 1024`, the class `nav-hidden` is added to `.top-nav`, hiding the horizontal link bar; when the drawer closes the class is removed so the links reappear. On viewports ≤ 1024 px the existing CSS media-query rule already hides `.top-nav`, so the JS path is skipped.

Why meaningful:
- Improves usability, accessibility, and control speed
- Makes interaction smoother and more polished
- Adds richer UX while preserving required functionality

---

## Recent Creative Additions

These newer additions are also outside the taught/required baseline and should be treated as Creative Things:

### JavaScript / Interaction

1. Explicit trailer fullscreen controller: custom button + Fullscreen API (`requestFullscreen`, `exitFullscreen`, `fullscreenchange`) + fallback path to pseudo-fullscreen when the host preview cannot provide true fullscreen.
2. Fullscreen-state orchestration for the trailer coverflow: entering fullscreen pauses auto-advance and disables half-stage navigation; exiting fullscreen restores the current interactive state without resetting playback.
3. Custom synchronized comparison-table scrollbar: JavaScript computes thumb width/position from `scrollWidth`, `clientWidth`, and `scrollLeft`, and supports dragging/clicking the custom track.
4. Pointer-event-driven drag logic for the custom scrollbar (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`).
5. `ResizeObserver`-based scrollbar resync so the custom thumb stays correct when layout width changes.

### Media / Compatibility

1. VS Code Live Preview media compatibility pass: trailer videos were re-encoded into separate `.webview.mp4` files so the page can use MP3 audio tracks instead of the original AAC-in-MP4 combination that VS Code Webview often renders silently.
2. Environment-specific media delivery path: the project keeps browser playback as the primary target while also adding a dedicated compatibility asset path for VS Code Live Preview.

---

## Suggested Report Label (for submission)

Use this sentence in your project report:

"All features listed in this README are intentionally marked as Creative Things (beyond taught/required scope) and are kept as meaningful enhancements without breaking Phase 1/Phase 2 required criteria."
