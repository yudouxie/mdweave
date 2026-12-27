# 第三方许可说明 / Third-party notices

mdweave 自身的许可见 [LICENSE](LICENSE)（MIT，原作者 Simeon Velichkov）。本目录还包含下列第三方内容，各自遵循自己的许可。
许可全文和版权声明见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。

## 需要特别注意的

- **elkjs（EPL-2.0）**：打包在 `vendor/mermaid.min.js` 中，本项目未修改其代码。源代码可从 <https://github.com/kieler/elkjs/tree/0.9.3> 获取。EPL-2.0 只适用于这一部分。
- **DOMPurify 3.0.5（MPL-2.0 或 Apache-2.0）**：打包在 `vendor/mermaid.min.js` 中，此处选用 Apache-2.0。源代码：<https://github.com/cure53/DOMPurify/tree/3.0.5>。
- **MathJax、Material Components、web-worker（Apache-2.0）**：许可全文见上述文件。
- **kacit 主题**：Hakan Alpay 基于 [tacit](https://github.com/yegor256/tacit)（MIT，Yegor Bugayenko）改了配色和字体，样式绝大部分与 tacit 相同。本项目经由 cleanrmd（MIT）取得，cleanrmd 将其列在 Yegor Bugayenko 名下。kacit 自己的仓库没有许可文件，此处按 tacit 的 MIT 许可保留声明；如作者有异议，将移除该主题。
- **表情图片**：未包含在本仓库内。启用 emoji 选项时，从 jsDelivr 加载 EmojiOne 图片，图片由 [EmojiOne / JoyPixels](https://github.com/joypixels/emojione) 提供，遵循其自己的许可。

## vendor/

| 文件 | 主要组件 | 许可 |
|---|---|---|
| `bootstrap.min.css` | [bootstrap 5.3.3](https://github.com/twbs/bootstrap) | MIT |
| `csso.min.js` | [csso 5.0.5](https://github.com/css/csso) | MIT |
| `markdown-it.min.js` | [markdown-it 13.0.1](https://github.com/markdown-it/markdown-it) | MIT |
| `marked.min.js` | [marked 12.0.1](https://github.com/markedjs/marked) | MIT |
| `mathjax/` | [mathjax 3.2.2](https://github.com/mathjax/MathJax) | Apache-2.0 |
| `mdc.min.js, mdc.min.css` | [Material Components Web 0.36–0.37](https://github.com/material-components/material-components-web) | Apache-2.0 |
| `mermaid.min.js` | [mermaid 10.8.0](https://github.com/mermaid-js/mermaid) | MIT |
| `mithril.min.js` | [mithril 1.1.7](https://github.com/MithrilJS/mithril.js) | MIT |
| `panzoom.min.js` | [@panzoom/panzoom 4.5.1](https://github.com/timmywil/panzoom) | MIT |
| `prism*.js, prism*.css, prism/` | [prismjs 1.29.0](https://github.com/PrismJS/prism) | MIT |
| `remark.min.js` | [remark 15.0.1](https://github.com/remarkjs/remark) | MIT |

修改情况：这些文件由上游 markdown-viewer 的构建脚本打包、压缩。其中 `mermaid.min.js` 和 `prism-autoloader.min.js` 由该脚本打了小补丁，以适应扩展的安全策略和加载方式；`prism*.css` 与部分主题也有小幅调整。

## 主题 themes/

主题经由 [cleanrmd](https://github.com/gadenbuie/cleanrmd) 0.1.0（MIT）收集并压缩。

| 主题 | 来源 | 许可 |
|---|---|---|
| almond | [alvaromontoro/almond.css](https://github.com/alvaromontoro/almond.css) | MIT |
| awsm | [igoradamenko/awsm.css](https://github.com/igoradamenko/awsm.css) | MIT |
| axist | [ruanmartinelli/axist](https://github.com/ruanmartinelli/axist) | MIT |
| bamboo | [rilwis/bamboo](https://github.com/rilwis/bamboo) | MIT |
| bullframe | [marcop135/bullframe.css](https://github.com/marcop135/bullframe.css) | MIT |
| github, github-dark | [github-markdown-css 5.5.1](https://github.com/sindresorhus/github-markdown-css) | MIT |
| holiday | [EvgenyOrekhov/holiday.css](https://github.com/EvgenyOrekhov/holiday.css) | MIT |
| kacit | [Kimeiga/kacit](https://github.com/Kimeiga/kacit) | MIT（源自 tacit，见上文说明） |
| latex | [vincentdoerig/latex-css](https://github.com/vincentdoerig/latex-css) | MIT |
| marx | [mblode/marx](https://github.com/mblode/marx) | MIT |
| mini | [Chalarangelo/mini.css](https://github.com/Chalarangelo/mini.css) | MIT |
| modest | [markdowncss/modest](https://github.com/markdowncss/modest) | MIT |
| new | [xz/new.css](https://github.com/xz/new.css) | MIT |
| no-class | [davidpaulsson/no-class](https://github.com/davidpaulsson/no-class) | MIT |
| pico | [picocss/pico](https://github.com/picocss/pico) | MIT |
| retro | [markdowncss/retro](https://github.com/markdowncss/retro) | MIT |
| sakura, sakura-vader | [oxalorg/sakura](https://github.com/oxalorg/sakura) | MIT |
| semantic | [dimitrinicolas/semantic.css](https://github.com/dimitrinicolas/semantic.css) | MIT |
| simple | [kevquirk/simple.css](https://github.com/kevquirk/simple.css) | MIT |
| style-sans, style-serif | [ungoldman/style.css](https://github.com/ungoldman/style.css) | ISC |
| stylize | [gadenbuie/stylize.css](https://github.com/gadenbuie/stylize.css) | MIT |
| superstylin | [caiogondim/superstylin](https://github.com/caiogondim/superstylin) | MIT（仅在其 package.json 中声明） |
| tacit | [yegor256/tacit](https://github.com/yegor256/tacit) | MIT |
| vanilla | [bradleytaunt/vanilla-css](https://github.com/bradleytaunt/vanilla-css) | MIT |
| water, water-dark | [kognise/water.css](https://github.com/kognise/water.css) | MIT |
| writ | [programble/writ](https://github.com/programble/writ) | ISC |

其中 no-class 含 sanitize.css（CC0-1.0），holiday 含 modern-normalize（MIT）。

## 其他

| 文件 | 来源 | 许可 |
|---|---|---|
| `content/anchor.svg` | [Primer Octicons](https://github.com/primer/octicons) | MIT |
| `icons/` | mdweave 自制 | 同本项目 |

## 打包在内的依赖

按上游锁定的主要组件版本，从 npm 解析到 2024-04-30（5.3 的发布日期）得出。上游没有保存锁定文件，所以间接依赖的版本可能有小出入；个别列出的包也可能只在构建时用到，并未实际打包。

| 包 | 许可 | 所在 |
|---|---|---|
| [@braintree/sanitize-url 6.0.4](https://github.com/braintree/sanitize-url) | MIT | mermaid |
| [@material/animation 0.34.0](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/base 0.35.0](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/button 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/elevation 0.36.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/floating-label 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/line-ripple 0.35.0](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/notched-outline 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/ripple 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/rtl 0.36.0](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/switch 0.36.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/tabs 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/textfield 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/theme 0.35.0](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@material/typography 0.37.1](https://github.com/material-components/material-components-web) | Apache-2.0 | mdc |
| [@panzoom/panzoom 4.5.1](https://github.com/timmywil/panzoom) | MIT | panzoom |
| [@ungap/structured-clone 1.2.0](https://github.com/ungap/structured-clone) | ISC | remark |
| [argparse 2.0.1](https://github.com/nodeca/argparse) | Python-2.0 | markdown-it |
| [bail 2.0.2](https://github.com/wooorm/bail) | MIT | remark |
| [bootstrap 5.3.3](https://github.com/twbs/bootstrap) | MIT | bootstrap |
| [ccount 2.0.1](https://github.com/wooorm/ccount) | MIT | remark |
| [character-entities 2.0.2](https://github.com/wooorm/character-entities) | MIT | mermaid, remark |
| [character-entities-html4 2.1.0](https://github.com/wooorm/character-entities-html4) | MIT | remark |
| [character-entities-legacy 3.0.0](https://github.com/wooorm/character-entities-legacy) | MIT | remark |
| [comma-separated-tokens 2.0.3](https://github.com/wooorm/comma-separated-tokens) | MIT | remark |
| [commander 7.2.0](https://github.com/tj/commander.js) | MIT | mermaid |
| [cose-base 1.0.3](https://github.com/iVis-at-Bilkent/cose-base) | MIT | mermaid |
| [css-tree 2.2.1](https://github.com/csstree/csstree) | MIT | csso |
| [csso 5.0.5](https://github.com/css/csso) | MIT | csso |
| [cytoscape 3.29.2](https://github.com/cytoscape/cytoscape.js) | MIT | mermaid |
| [cytoscape-cose-bilkent 4.1.0](https://github.com/cytoscape/cytoscape.js-cose-bilkent) | MIT | mermaid |
| [d3 7.9.0](https://github.com/d3/d3) | ISC | mermaid |
| [d3-array 2.12.1](https://github.com/d3/d3-array) | BSD-3-Clause | mermaid |
| [d3-array 3.2.4](https://github.com/d3/d3-array) | ISC | mermaid |
| [d3-axis 3.0.0](https://github.com/d3/d3-axis) | ISC | mermaid |
| [d3-brush 3.0.0](https://github.com/d3/d3-brush) | ISC | mermaid |
| [d3-chord 3.0.1](https://github.com/d3/d3-chord) | ISC | mermaid |
| [d3-color 3.1.0](https://github.com/d3/d3-color) | ISC | mermaid |
| [d3-contour 4.0.2](https://github.com/d3/d3-contour) | ISC | mermaid |
| [d3-delaunay 6.0.4](https://github.com/d3/d3-delaunay) | ISC | mermaid |
| [d3-dispatch 3.0.1](https://github.com/d3/d3-dispatch) | ISC | mermaid |
| [d3-drag 3.0.0](https://github.com/d3/d3-drag) | ISC | mermaid |
| [d3-dsv 3.0.1](https://github.com/d3/d3-dsv) | ISC | mermaid |
| [d3-ease 3.0.1](https://github.com/d3/d3-ease) | BSD-3-Clause | mermaid |
| [d3-fetch 3.0.1](https://github.com/d3/d3-fetch) | ISC | mermaid |
| [d3-force 3.0.0](https://github.com/d3/d3-force) | ISC | mermaid |
| [d3-format 3.1.0](https://github.com/d3/d3-format) | ISC | mermaid |
| [d3-geo 3.1.1](https://github.com/d3/d3-geo) | ISC | mermaid |
| [d3-hierarchy 3.1.2](https://github.com/d3/d3-hierarchy) | ISC | mermaid |
| [d3-interpolate 3.0.1](https://github.com/d3/d3-interpolate) | ISC | mermaid |
| [d3-path 1.0.9](https://github.com/d3/d3-path) | BSD-3-Clause | mermaid |
| [d3-path 3.1.0](https://github.com/d3/d3-path) | ISC | mermaid |
| [d3-polygon 3.0.1](https://github.com/d3/d3-polygon) | ISC | mermaid |
| [d3-quadtree 3.0.1](https://github.com/d3/d3-quadtree) | ISC | mermaid |
| [d3-random 3.0.1](https://github.com/d3/d3-random) | ISC | mermaid |
| [d3-sankey 0.12.3](https://github.com/d3/d3-sankey) | BSD-3-Clause | mermaid |
| [d3-scale 4.0.2](https://github.com/d3/d3-scale) | ISC | mermaid |
| [d3-scale-chromatic 3.1.0](https://github.com/d3/d3-scale-chromatic) | ISC | mermaid |
| [d3-selection 3.0.0](https://github.com/d3/d3-selection) | ISC | mermaid |
| [d3-shape 1.3.7](https://github.com/d3/d3-shape) | BSD-3-Clause | mermaid |
| [d3-shape 3.2.0](https://github.com/d3/d3-shape) | ISC | mermaid |
| [d3-time 3.1.0](https://github.com/d3/d3-time) | ISC | mermaid |
| [d3-time-format 4.1.0](https://github.com/d3/d3-time-format) | ISC | mermaid |
| [d3-timer 3.0.1](https://github.com/d3/d3-timer) | ISC | mermaid |
| [d3-transition 3.0.1](https://github.com/d3/d3-transition) | ISC | mermaid |
| [d3-zoom 3.0.0](https://github.com/d3/d3-zoom) | ISC | mermaid |
| [dagre-d3-es 7.0.10](https://github.com/tbo47/dagre-es) | MIT | mermaid |
| [dayjs 1.11.11](https://github.com/iamkun/dayjs) | MIT | mermaid |
| [debug 4.3.4](https://github.com/debug-js/debug) | MIT | mermaid, remark |
| [decode-named-character-reference 1.0.2](https://github.com/wooorm/decode-named-character-reference) | MIT | mermaid, remark |
| [delaunator 5.0.1](https://github.com/mapbox/delaunator) | ISC | mermaid |
| [dequal 2.0.3](https://github.com/lukeed/dequal) | MIT | mermaid, remark |
| [devlop 1.1.0](https://github.com/wooorm/devlop) | MIT | remark |
| [diff 5.2.0](https://github.com/kpdecker/jsdiff) | BSD-3-Clause | mermaid |
| [dompurify 3.0.5](https://github.com/cure53/DOMPurify) | (MPL-2.0 OR Apache-2.0) | mermaid |
| [eastasianwidth 0.2.0](https://github.com/komagata/eastasianwidth) | MIT | markdown-it |
| [elkjs 0.9.3](https://github.com/kieler/elkjs) | EPL-2.0 | mermaid |
| [entities 3.0.1](https://github.com/fb55/entities) | BSD-2-Clause | markdown-it |
| [entities 4.5.0](https://github.com/fb55/entities) | BSD-2-Clause | remark |
| [escape-string-regexp 5.0.0](https://github.com/sindresorhus/escape-string-regexp) | MIT | remark |
| [extend 3.0.2](https://github.com/justmoon/node-extend) | MIT | remark |
| [github-slugger 1.5.0](https://github.com/Flet/github-slugger) | ISC | remark |
| [github-slugger 2.0.0](https://github.com/Flet/github-slugger) | ISC | markdown-it, marked |
| [hast-util-from-parse5 8.0.1](https://github.com/syntax-tree/hast-util-from-parse5) | MIT | remark |
| [hast-util-parse-selector 4.0.0](https://github.com/syntax-tree/hast-util-parse-selector) | MIT | remark |
| [hast-util-raw 9.0.2](https://github.com/syntax-tree/hast-util-raw) | MIT | remark |
| [hast-util-sanitize 5.0.1](https://github.com/syntax-tree/hast-util-sanitize) | MIT | remark |
| [hast-util-to-html 9.0.1](https://github.com/syntax-tree/hast-util-to-html) | MIT | remark |
| [hast-util-to-parse5 8.0.0](https://github.com/syntax-tree/hast-util-to-parse5) | MIT | remark |
| [hast-util-whitespace 3.0.0](https://github.com/syntax-tree/hast-util-whitespace) | MIT | remark |
| [hastscript 8.0.0](https://github.com/syntax-tree/hastscript) | MIT | remark |
| [html-void-elements 3.0.0](https://github.com/wooorm/html-void-elements) | MIT | remark |
| [iconv-lite 0.6.3](https://github.com/ashtuchkin/iconv-lite) | MIT | mermaid |
| [internmap 1.0.1](https://github.com/mbostock/internmap) | ISC | mermaid |
| [internmap 2.0.3](https://github.com/mbostock/internmap) | ISC | mermaid |
| [is-buffer 2.0.5](https://github.com/feross/is-buffer) | MIT | remark |
| [is-plain-obj 4.1.0](https://github.com/sindresorhus/is-plain-obj) | MIT | remark |
| [khroma 2.1.0](https://github.com/fabiospampinato/khroma) | MIT | mermaid |
| [kleur 4.1.5](https://github.com/lukeed/kleur) | MIT | mermaid |
| [layout-base 1.0.2](https://github.com/iVis-at-Bilkent/layout-base) | MIT | mermaid |
| [linkify-it 4.0.1](https://github.com/markdown-it/linkify-it) | MIT | markdown-it |
| [linkify-it 5.0.0](https://github.com/markdown-it/linkify-it) | MIT | marked |
| [lodash-es 4.17.21](https://github.com/lodash/lodash) | MIT | mermaid |
| [longest-streak 3.1.0](https://github.com/wooorm/longest-streak) | MIT | remark |
| [markdown-it 13.0.1](https://github.com/markdown-it/markdown-it) | MIT | markdown-it |
| [markdown-it-abbr 1.0.4](https://github.com/markdown-it/markdown-it-abbr) | MIT | markdown-it |
| [markdown-it-anchor 8.6.7](https://github.com/valeriangalliat/markdown-it-anchor) | Unlicense | markdown-it |
| [markdown-it-attrs 4.1.6](https://github.com/arve0/markdown-it-attrs) | MIT | markdown-it |
| [markdown-it-cjk-breaks 1.1.3](https://github.com/markdown-it/markdown-it-cjk-breaks) | MIT | markdown-it |
| [markdown-it-deflist 2.1.0](https://github.com/markdown-it/markdown-it-deflist) | MIT | markdown-it |
| [markdown-it-footnote 3.0.3](https://github.com/markdown-it/markdown-it-footnote) | MIT | markdown-it |
| [markdown-it-ins 3.0.1](https://github.com/markdown-it/markdown-it-mark) | MIT | markdown-it |
| [markdown-it-mark 3.0.1](https://github.com/markdown-it/markdown-it-mark) | MIT | markdown-it |
| [markdown-it-sub 1.0.0](https://github.com/markdown-it/markdown-it-sub) | MIT | markdown-it |
| [markdown-it-sup 1.0.0](https://github.com/markdown-it/markdown-it-sup) | MIT | markdown-it |
| [markdown-it-task-lists 2.1.1](https://github.com/revin/markdown-it-task-lists) | ISC | markdown-it |
| [markdown-table 3.0.3](https://github.com/wooorm/markdown-table) | MIT | remark |
| [marked 12.0.1](https://github.com/markedjs/marked) | MIT | marked |
| [marked-gfm-heading-id 3.1.3](https://github.com/markedjs/marked-gfm-heading-id) | MIT | marked |
| [marked-linkify-it 3.1.9](https://github.com/UziTech/marked-linkify-it) | MIT | marked |
| [marked-smartypants 1.1.6](https://github.com/markedjs/marked-smartypants) | MIT | marked |
| [mathjax 3.2.2](https://github.com/mathjax/MathJax) | Apache-2.0 | mathjax |
| [mdast-util-find-and-replace 3.0.1](https://github.com/syntax-tree/mdast-util-find-and-replace) | MIT | remark |
| [mdast-util-from-markdown 1.3.1](https://github.com/syntax-tree/mdast-util-from-markdown) | MIT | mermaid |
| [mdast-util-from-markdown 2.0.0](https://github.com/syntax-tree/mdast-util-from-markdown) | MIT | remark |
| [mdast-util-gfm 3.0.0](https://github.com/syntax-tree/mdast-util-gfm) | MIT | remark |
| [mdast-util-gfm-autolink-literal 2.0.0](https://github.com/syntax-tree/mdast-util-gfm-autolink-literal) | MIT | remark |
| [mdast-util-gfm-footnote 2.0.0](https://github.com/syntax-tree/mdast-util-gfm-footnote) | MIT | remark |
| [mdast-util-gfm-strikethrough 2.0.0](https://github.com/syntax-tree/mdast-util-gfm-strikethrough) | MIT | remark |
| [mdast-util-gfm-table 2.0.0](https://github.com/syntax-tree/mdast-util-gfm-table) | MIT | remark |
| [mdast-util-gfm-task-list-item 2.0.0](https://github.com/syntax-tree/mdast-util-gfm-task-list-item) | MIT | remark |
| [mdast-util-newline-to-break 2.0.0](https://github.com/syntax-tree/mdast-util-newline-to-break) | MIT | remark |
| [mdast-util-phrasing 4.1.0](https://github.com/syntax-tree/mdast-util-phrasing) | MIT | remark |
| [mdast-util-to-hast 13.1.0](https://github.com/syntax-tree/mdast-util-to-hast) | MIT | remark |
| [mdast-util-to-markdown 2.1.0](https://github.com/syntax-tree/mdast-util-to-markdown) | MIT | remark |
| [mdast-util-to-string 3.2.0](https://github.com/syntax-tree/mdast-util-to-string) | MIT | mermaid, remark |
| [mdast-util-to-string 4.0.0](https://github.com/syntax-tree/mdast-util-to-string) | MIT | remark |
| [mdn-data 2.0.28](https://github.com/mdn/data) | CC0-1.0 | csso |
| [mdurl 1.0.1](https://github.com/markdown-it/mdurl) | MIT | markdown-it |
| [mermaid 10.8.0](https://github.com/mermaid-js/mermaid) | MIT | mermaid |
| [micromark 3.2.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark 4.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-core-commonmark 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-core-commonmark 2.0.1](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-extension-gfm 3.0.0](https://github.com/micromark/micromark-extension-gfm) | MIT | remark |
| [micromark-extension-gfm-autolink-literal 2.0.0](https://github.com/micromark/micromark-extension-gfm-autolink-literal) | MIT | remark |
| [micromark-extension-gfm-footnote 2.0.0](https://github.com/micromark/micromark-extension-gfm-footnote) | MIT | remark |
| [micromark-extension-gfm-strikethrough 2.0.0](https://github.com/micromark/micromark-extension-gfm-strikethrough) | MIT | remark |
| [micromark-extension-gfm-table 2.0.0](https://github.com/micromark/micromark-extension-gfm-table) | MIT | remark |
| [micromark-extension-gfm-tagfilter 2.0.0](https://github.com/micromark/micromark-extension-gfm-tagfilter) | MIT | remark |
| [micromark-extension-gfm-task-list-item 2.0.1](https://github.com/micromark/micromark-extension-gfm-task-list-item) | MIT | remark |
| [micromark-factory-destination 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-factory-destination 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-factory-label 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-factory-label 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-factory-space 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-factory-space 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-factory-title 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-factory-title 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-factory-whitespace 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-factory-whitespace 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-character 1.2.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-character 2.1.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-chunked 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-chunked 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-classify-character 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-classify-character 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-combine-extensions 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-combine-extensions 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-decode-numeric-character-reference 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-decode-numeric-character-reference 2.0.1](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-decode-string 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-decode-string 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-encode 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-encode 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-html-tag-name 1.2.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-html-tag-name 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-normalize-identifier 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-normalize-identifier 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-resolve-all 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-resolve-all 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-sanitize-uri 1.2.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-sanitize-uri 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-subtokenize 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-subtokenize 2.0.1](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-symbol 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-symbol 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [micromark-util-types 1.1.0](https://github.com/micromark/micromark) | MIT | mermaid |
| [micromark-util-types 2.0.0](https://github.com/micromark/micromark) | MIT | remark |
| [mithril 1.1.7](https://github.com/MithrilJS/mithril.js) | MIT | mithril |
| [mri 1.2.0](https://github.com/lukeed/mri) | MIT | mermaid |
| [ms 2.1.2](https://github.com/zeit/ms) | MIT | mermaid, remark |
| [non-layered-tidy-tree-layout 2.0.2](https://github.com/stetrevor/non-layered-tidy-tree-layout) | MIT | mermaid |
| [parse5 7.1.2](https://github.com/inikulin/parse5) | MIT | remark |
| [prismjs 1.29.0](https://github.com/PrismJS/prism) | MIT | prism |
| [property-information 6.5.0](https://github.com/wooorm/property-information) | MIT | remark |
| [remark 15.0.1](https://github.com/remarkjs/remark) | MIT | remark |
| [remark-breaks 4.0.0](https://github.com/remarkjs/remark-breaks) | MIT | remark |
| [remark-gfm 4.0.0](https://github.com/remarkjs/remark-gfm) | MIT | remark |
| [remark-html 16.0.1](https://github.com/remarkjs/remark-html) | MIT | remark |
| [remark-parse 11.0.0](https://github.com/remarkjs/remark) | MIT | remark |
| [remark-slug 7.0.1](https://github.com/remarkjs/remark-slug) | MIT | remark |
| [remark-stringify 11.0.0](https://github.com/remarkjs/remark) | MIT | remark |
| [robust-predicates 3.0.2](https://github.com/mourner/robust-predicates) | Unlicense | mermaid |
| [rw 1.3.3](https://github.com/mbostock/rw) | BSD-3-Clause | mermaid |
| [sade 1.8.1](https://github.com/lukeed/sade) | MIT | mermaid |
| [safer-buffer 2.1.2](https://github.com/ChALkeR/safer-buffer) | MIT | mermaid |
| [smartypants 0.2.2](https://github.com/othree/smartypants.js) | BSD-3-Clause | marked |
| [source-map-js 1.2.0](https://github.com/7rulnik/source-map-js) | BSD-3-Clause | csso |
| [space-separated-tokens 2.0.2](https://github.com/wooorm/space-separated-tokens) | MIT | remark |
| [stringify-entities 4.0.4](https://github.com/wooorm/stringify-entities) | MIT | remark |
| [stylis 4.3.2](https://github.com/thysultan/stylis.js) | MIT | mermaid |
| [trim-lines 3.0.1](https://github.com/wooorm/trim-lines) | MIT | remark |
| [trough 2.2.0](https://github.com/wooorm/trough) | MIT | remark |
| [ts-dedent 2.2.0](https://github.com/tamino-martinius/node-ts-dedent) | MIT | mermaid |
| [uc.micro 1.0.6](https://github.com/markdown-it/uc.micro) | MIT | markdown-it |
| [uc.micro 2.1.0](https://github.com/markdown-it/uc.micro) | MIT | marked |
| [unified 10.1.2](https://github.com/unifiedjs/unified) | MIT | remark |
| [unified 11.0.4](https://github.com/unifiedjs/unified) | MIT | remark |
| [unist-util-is 5.2.1](https://github.com/syntax-tree/unist-util-is) | MIT | remark |
| [unist-util-is 6.0.0](https://github.com/syntax-tree/unist-util-is) | MIT | remark |
| [unist-util-position 5.0.0](https://github.com/syntax-tree/unist-util-position) | MIT | remark |
| [unist-util-stringify-position 3.0.3](https://github.com/syntax-tree/unist-util-stringify-position) | MIT | mermaid, remark |
| [unist-util-stringify-position 4.0.0](https://github.com/syntax-tree/unist-util-stringify-position) | MIT | remark |
| [unist-util-visit 4.1.2](https://github.com/syntax-tree/unist-util-visit) | MIT | remark |
| [unist-util-visit 5.0.0](https://github.com/syntax-tree/unist-util-visit) | MIT | remark |
| [unist-util-visit-parents 5.1.3](https://github.com/syntax-tree/unist-util-visit-parents) | MIT | remark |
| [unist-util-visit-parents 6.0.1](https://github.com/syntax-tree/unist-util-visit-parents) | MIT | remark |
| [uuid 9.0.1](https://github.com/uuidjs/uuid) | MIT | mermaid |
| [uvu 0.5.6](https://github.com/lukeed/uvu) | MIT | mermaid |
| [vfile 5.3.7](https://github.com/vfile/vfile) | MIT | remark |
| [vfile 6.0.1](https://github.com/vfile/vfile) | MIT | remark |
| [vfile-location 5.0.2](https://github.com/vfile/vfile-location) | MIT | remark |
| [vfile-message 3.1.4](https://github.com/vfile/vfile-message) | MIT | remark |
| [vfile-message 4.0.2](https://github.com/vfile/vfile-message) | MIT | remark |
| [web-namespaces 2.0.1](https://github.com/wooorm/web-namespaces) | MIT | remark |
| [web-worker 1.3.0](https://github.com/developit/web-worker) | Apache-2.0 | mermaid |
| [zwitch 2.0.4](https://github.com/wooorm/zwitch) | MIT | remark |
