// ==UserScript==
// @name         运维日报工作台 · 电商门户注入版
// @namespace    http://tampermonkey.net/
// @version      1.14.58
// @description  电商门户注入工作台：内嵌内容区页面，直读运行记录接口一次取全天全量数据并填入日报，自动识别租户与登录账号
// @author       WorkBuddy
// @match        https://dep.ai-indeed.com/*
// @match        https://dep-cloud-fe-ops.ii-ai.tech/*
// @match        http://127.0.0.1:8766/*
// @match        http://10.20.2.61:8766/*
// @match        https://owb-userscript.app.workbuddy.host/*
// @updateURL     https://owb-userscript.app.workbuddy.host/workbench.user.js?sharecode=AR2FXIOUJM
// @downloadURL   https://owb-userscript.app.workbuddy.host/workbench.user.js?sharecode=AR2FXIOUJM
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// 没有 @connect 时篡改猴会拦掉跨域请求 → 更新检查永远失败（这就是「不校验版本」的根因）
// @connect      owb-userscript.app.workbuddy.host
// @connect      gcore.jsdelivr.net
// @connect      fastly.jsdelivr.net
// @connect      cdn.jsdelivr.net
// @connect      raw.githubusercontent.com
// @connect      api.github.com
// @connect      127.0.0.1
// @connect      10.20.2.61
// @run-at       document-end
// ==/UserScript==

/* OWB_CHANGELOG_BEGIN
{
  "1.14.58": {
    "date": "2026-12-12",
    "summary": "工时/日报的文案重写：工作内容写「做了什么」，问题/风险只写具体报错明细，去掉「取数执行：运行失败；数据入库：失败；具体报错：连接器：…」这种重复堆叠。",
    "items": [
      {"tag":"优化","title":"工作内容改成一句人话","desc":"自动监测的记录不再只写「计划「X」· 店铺 取数执行 + 数据入库失败」，改成「日常运维：处理「X」（店铺）自动监测计划 取数执行、数据入库 失败报错，已定位原因并跟进重试」。"},
      {"tag":"修复","title":"问题/风险不再重复三遍","desc":"失败列合并成「取数执行失败、数据入库失败」，「1、」这类编号去掉，具体报错单独一段。"},
      {"tag":"修复","title":"报错明细统一格式","desc":"统一成「连接器【生意参谋-新版市场排行商品】；失败原因：平台页面出现风控滑块验证码-请您稍后重试」，括号不再一会儿方括号一会儿【】。"}
    ]
  },
  "1.14.57": {
    "date": "2026-12-12",
    "summary": "每次点开工作台都落在「今日登记」，不再接着上次停留的页签（以前会停在工时文本/日报成品）。",
    "items": [
      {"tag":"修复","title":"进来第一眼就是今日登记","desc":"以前会恢复上次看的那一页，停过「工时文本」的话，下次点开还是工时文本，看着像当天登记没进数据。现在每次打开都从今日登记开始。"},
      {"tag":"优化","title":"页签仍然随手可切","desc":"打开后照样能点工时文本/日报成品，只是下次重新打开会回到今日登记。"}
    ]
  },
  "1.14.56": {
    "date": "2026-12-12",
    "summary": "更新检查加一条「一推送就能看到」的直连通道：直接读 GitHub 仓库原文，不再被 CDN 的 12 小时缓存和托管页是否重新部署卡住。",
    "items": [
      {"tag":"修复","title":"为什么之前没弹出更新","desc":"脚本一直在查版本，但查的是托管页和两个 CDN 节点，它们都还答「1.14.54」，于是判定已是最新。不是没检查，是新版没上到任何一个能立刻答话的地址。"},
      {"tag":"新增","title":"直连 GitHub 仓库原文","desc":"新增一条 api.github.com 的原始文件通道，push 完立刻就是最新，不吃 CDN 分支缓存。以后发版不用再等我另外去重新部署托管页。"},
      {"tag":"修复","title":"「前往更新」不会被带到接口地址","desc":"命中的是 GitHub 通道时，按钮仍打开脚本安装页，不会把接口 JSON 甩给人。"}
    ]
  },
  "1.14.55": {
    "date": "2026-12-12",
    "summary": "打开工作台一律停在「今天」：以前会接着上次翻到的旧日期（比如停在 12-07），让人以为当天的登记没了；现在登录/刷新后日期就是当天，跨天还开着标签页也会自动跳回今天。",
    "items": [
      {"tag":"修复","title":"打开就是今天","desc":"以前会把上次翻到的旧日期记下来，下次登录直接停在 12-07 这种日子。现在打开工作台、刷新页面、重新登录都默认当天日期，日历里今天始终高亮。"},
      {"tag":"修复","title":"跨天自动跳到新的一天","desc":"标签页开着放到第二天，点开工作台会自动跟到新的当天，不会还停在昨天。"},
      {"tag":"优化","title":"自己点过的日期不会被抢走","desc":"只要你在本次使用里手动点过日期（比如回看昨天补登记），当天就算跨天也不会把你从那个日期弹走。"}
    ]
  },
  "1.14.54": {
    "date": "2026-12-10",
    "summary": "修「不校验版本、不弹更新」：补上篡改猴跨域授权（@connect）、检查改并发、全失败 60 秒重试，并把「忽略此版本」的旧记录一并作废。",
    "items": [
      {"tag":"修复","title":"补上跨域授权，更新检查不再被拦","desc":"脚本头的 @grant 里有 GM_xmlhttpRequest，却一直没有对应的 @connect。篡改猴会把这类跨域请求直接拦掉，表现出来就是「从来不检查版本」。现已为托管域名和两个 CDN 节点逐个声明授权。"},
      {"tag":"修复","title":"油猴请求失败时改走普通请求","desc":"以前只要油猴请求失败就当作「连不上」，整台电脑从此收不到更新。现在失败会再用页面请求重试一次，两条路都断才判定失败。"},
      {"tag":"优化","title":"三路改并发，谁有新版用谁","desc":"以前一路一路问，CDN 缓存滞后时容易拖慢甚至判错。现在三路同时问，任何一路拿到更高版本就弹提示，最多等 8 秒。"},
      {"tag":"修复","title":"「稍后更新」的记录不再把自己锁死","desc":"点过「稍后」的电脑，装上那版之后，忽略记录正好等于本地版本，会永久不再检查。现在这类记录会被自动作废。"},
      {"tag":"优化","title":"全部失败 60 秒后自动重试","desc":"网络抖动导致三路全断时，不再等 5 分钟才下一次，一分钟后再试。"}
    ]
  },
  "1.14.53": {
    "date": "2026-12-10",
    "summary": "侧栏入口改成直接克隆门户自己的菜单行，选中态借用门户自己的选中 class —— 灰底、橙字、左侧橙竖条全部由门户 CSS 画出来，和原生的「计划管理」完全一致。",
    "items": [
      {"tag":"修复","title":"选中态的左侧橙竖条出来了","desc":"以前是自己拼样式，门户的 !important 重置会把竖条吃掉。现在按取数宝后台助手的做法：克隆门户现成的一行当入口，选中时只切换门户自己的选中 class，竖条、灰底、橙字都由门户 CSS 画，样式天然一模一样。"},
      {"tag":"修复","title":"入口缩进与行高和原生对齐","desc":"克隆行继承了原生 class 与内联样式，图标列、文字列、行高、内边距都不再靠测量估算，和同级菜单项严格对齐。"},
      {"tag":"修复","title":"普通态 hover 用门户原生效果","desc":"克隆入口不再用内联背景覆盖 hover，交给门户自己的悬浮样式。"}
    ]
  },
  "1.14.52": {
    "date": "2026-12-10",
    "summary": "按取数宝后台助手的做法改了一批日常使用上的小毛病：切到别的页面自动退出、入口位置固定、记住上次页签和日期、抓取失败能重试。",
    "items": [
      {"tag":"修复","title":"切到别的模块时自动退出","desc":"以前点了左侧别的菜单，日报工作台还盖在新页面上。现在按地址路径判断：真换了模块就自动收起；翻页只改地址参数时不收起，不会影响抓取。"},
      {"tag":"修复","title":"入口不再上下跳","desc":"以前入口跟着「参数管理」那一层插，计划中心展开或收起时层级变了，入口就换位置。现在固定贴在侧栏菜单最末尾。"},
      {"tag":"优化","title":"记住上次的页签和日期","desc":"重新打开回到你上次停的地方（今日登记 / 工时文本 / 日报成品），日期也保留，不用每天重新点回昨天。"},
      {"tag":"优化","title":"抓取失败能看懂也能重试","desc":"失败时直接写清原因，并给一个「重试」按钮，同时显示上次成功的时间；不再是空白或停在旧数据上让人猜。"},
      {"tag":"优化","title":"选中态去掉多余的两道蓝边","desc":"对照原生的「运行记录」选中样式：只有灰底、橙字和左侧 3px 橙竖条，没有上下蓝边。这一版按原生对齐。"}
    ]
  },
  "1.14.51": {
    "date": "2026-12-10",
    "summary": "更新检查改为多路兜底：GitHub 仓库 CDN、备用 CDN、WorkBuddy 托管三路依次尝试，任一有新版就能收到。",
    "items": [
      {"tag":"优化","title":"更新检查三路兜底","desc":"以前只认一个地址，那条断了就再也收不到更新。现在依次尝试 jsDelivr 主站、备用节点和 WorkBuddy 托管地址：某一路确实有更高版本就用它，没有就继续问下一路，避免 CDN 缓存滞后把新版本误判成「已是最新」。"},
      {"tag":"新增","title":"脚本已同步到 GitHub 仓库","desc":"脚本同时发布到公开仓库 yyygod111/owb-userscripts，可通过 gcore.jsdelivr.net 直接下载，不再依赖单一托管。"}
    ]
  },
  "1.14.50": {
    "date": "2026-12-10",
    "summary": "更新检查自愈：以前手填过本机/局域网分发地址的电脑，不再因为那个服务关掉就永远收不到新版本。",
    "items": [
      {"tag":"修复","title":"失效的本机地址自动丢弃","desc":"早期版本用过 127.0.0.1 或 10.20.2.61 上临时开的 8766 分发服务。那台电脑关了之后，手填过这个地址的电脑会一直连不上、再也不弹更新。现在脚本会识别这类本机/局域网地址，自动清掉并改回公网地址。"},
      {"tag":"优化","title":"手填错了会当场提醒","desc":"在油猴菜单里设置更新检查地址时，如果填的是本机/局域网的临时地址，会直接提示「已忽略，仍用公网地址检查」，不用等到下次检查才发现没生效。"}
    ]
  },
  "1.14.49": {
    "date": "2026-12-10",
    "summary": "侧栏选中特效按门户原样复刻（浅灰底 + 左侧橙竖条 + 橙字），并让点「日报工作台」时自动收起已展开的折叠菜单。",
    "items": [
      {"tag":"修复","title":"选中底色和竖条终于出来了","desc":"以前选中态是一条条写内联样式，门户自己的 CSS 带 !important 会把它顶掉，结果只有文字变橙、底色和左侧橙竖条都不显示。现在改成专用样式表配 !important，门户再重置也顶不掉。"},
      {"tag":"修复","title":"左侧橙竖条按截图补上","desc":"竖条改为 3px 橙色、贴左边、占行高约七成，和「店铺管理」选中时一模一样；关闭工作台后竖条自动移除。"},
      {"tag":"修复","title":"没打开时不再显示成橙字","desc":"入口的普通态文字色会避开橙色（以前参照行正好是选中行时，入口一进来就是橙字，看着像被选中了）。"},
      {"tag":"修复","title":"点日报工作台会收起已展开的折叠","desc":"以前点入口只打开工作台，计划中心/数据中心这些已经展开的还开着。现在先让门户自己收起（兼容 aria-expanded、组件库 sub-menu、箭头旋转三种写法），收起后再盖工作台；门户延迟更新状态时 0.45 秒后会再补一次。"},
      {"tag":"新增","title":"侧栏诊断命令","desc":"油猴菜单新增「诊断侧栏结构」，会把侧栏的真实标签/class/尺寸/aria 状态列出来，方便进一步对齐样式。"}
    ]
  },
  "1.14.48": {
    "date": "2026-12-09",
    "summary": "更新推送改用公网地址，所有电脑都能自动收到新版本提醒，不再依赖某台电脑常开。",
    "items": [
      {"tag":"新增","title":"公网更新地址","desc":"脚本现在从固定的公网地址检查新版本并下载安装，任何能上网的电脑都能收到提醒，不用再开 127.0.0.1 或局域网那台电脑。"},
      {"tag":"优化","title":"新电脑零配置","desc":"从这个公网页面安装脚本后，更新检查地址自动就是公网地址，不用再手动在油猴菜单里设置。"},
      {"tag":"优化","title":"老电脑自动切换","desc":"已装的电脑升级到本版后，更新检查地址会自动从本机/局域网切到公网；只有你手动在菜单里设过地址才以你设的为准。"},
      {"tag":"注意","title":"升级方式","desc":"这是第一版公网分发，仍需在篡改猴里手动更新一次到 v1.14.48；从下一版起就能全自动收到推送并在装完后自动刷新。"}
    ]
  },
  "1.14.47": {
    "date": "2026-12-09",
    "summary": "把脚本的运行范围收窄到两个电商门户域名，和「取数宝后台助手」一样：别的网页（如豆包）不再出现入口、也不再跑更新检查。",
    "items": [
      {"tag":"优化","title":"只在门户页出现","desc":"以前是全站注入，豆包等无关网页都会冒出入口、也会跑更新检查；现在只在 dep.ai-indeed.com 和 dep-cloud-fe-ops.ii-ai.tech 两个门户域名运行，跟取数宝后台助手完全一致。"},
      {"tag":"优化","title":"更新地址照常可用","desc":"本机 127.0.0.1:8766 和局域网 10.20.2.61:8766 仅保留作「装完自动刷新」的版本标记通道，写完标记就退出，不会在这些页面显示任何界面。"},
      {"tag":"注意","title":"换公网地址需同步","desc":"以后若改用公网更新地址，需要把该地址也加进脚本匹配范围，否则新装的电脑收不到自动刷新提醒（更新检查本身不受影响）。"}
    ]
  },
  "1.14.46": {
    "date": "2026-12-09",
    "summary": "登记页两栏改成真正对称：左右等宽、卡片等高；窄窗口仍自动上下堆叠。",
    "items": [
      {"tag":"修复","title":"左右两栏等宽","desc":"以前是左 44% / 右 56%，看起来不对称；现在两栏各占一半（扣掉中间间距），实测同宽。"},
      {"tag":"修复","title":"两张卡片等高","desc":"左右卡片拉伸到同一高度，底部对齐，不再一边长一边短。"},
      {"tag":"优化","title":"窄窗仍是上下堆叠","desc":"窗口较窄时仍自动改成一栏铺满整页，超长文本继续断行，不会把模块挤没。"}
    ]
  },
  "1.14.45": {
    "date": "2026-12-09",
    "summary": "修复「装完新版还要手动刷新」：版本标记提前到本机安装页也写，旧页面一旦收到新版本号就自动刷新并弹出更新说明。",
    "items": [
      {"tag":"修复","title":"装完真的会自动刷新","desc":"以前版本标记写在「本机页跳过注入」之后，点「前往更新」打开的 127.0.0.1 安装页直接退出，新版装上了却没告诉旧页面；现在任何页面（含安装页、工具页）加载新版都会先写版本号，旧页面 1 秒内检测到就自动刷新。"},
      {"tag":"新增","title":"篡改猴面板更新也能自动刷新","desc":"不点「前往更新」、直接在篡改猴面板更新也可以：只要本页开着期间别的页面写入了更高版本，就会自动刷新，不必再回来点按钮。"},
      {"tag":"修复","title":"弹窗提示改成实情","desc":"提示语不再让你「回来点刷新本页」，而是说明装完会自动刷新；万一没刷新仍可手动点一下兜底。"}
    ]
  },
  "1.14.44": {
    "date": "2026-12-09",
    "summary": "菜单选中特效和门户原生做成完全同款：灰底+橙字+灰图标+浅蓝上下边+橙左竖条；修掉异常聚类图标被改成实心；点日报工作台会先收起已展开的折叠菜单。",
    "items": [
      {"tag":"修复","title":"选中样式跟原生一模一样","desc":"日报工作台选中时现在是浅灰底、橙字、2px 浅蓝上下边框、左侧 3px 橙竖条；图标保持普通灰色（原生选中时图标也不变色），不再只是橙字灰底。"},
      {"tag":"修复","title":"异常聚类图标不再变形","desc":"之前压暗原生菜单时把所有 SVG 的 fill/stroke 强制成文字色，把异常聚类的空心三角变成了实心三角；现在只处理原本就是橙色的图标，其它图标原样保留。"},
      {"tag":"新增","title":"点入口先收起折叠菜单","desc":"如果计划中心/数据中心/参数管理等正展开着，点日报工作台会先让门户把展开项收起来再打开工作台，和点击店铺管理这类无折叠项的原生行为一致。"},
      {"tag":"修复","title":"选中态不再掉样式","desc":"门户重渲染侧栏时不再清空已读到的原生样式，避免浅蓝边框和左竖条突然消失。"}
    ]
  },
  "1.14.43": {
    "date": "2026-12-09",
    "summary": "运行统计不再只报四类：门户的 9 种运行状态全部按原始名称汇总，已停止 / 停止中 / 已终止 / 加载中 / 丢失结果都能看到。",
    "items": [
      {"tag":"新增","title":"9 种状态全部列出","desc":"页面运行统计卡片现在按门户状态下拉的 9 种状态逐个显示条数：运行中、待运行、运行失败、已停止、已完成、停止中、已终止、加载中、丢失结果；0 条也显示灰色数字。"},
      {"tag":"修复","title":"已停止不再被算成运行中","desc":"接口 rpaStatus 4~9 按门户下拉顺序正确识别；已停止 / 停止中归到未运行，已终止 / 丢失结果算失败，加载中算运行中，避免四类汇总把这些任务吞掉。"},
      {"tag":"优化","title":"四类汇总保留","desc":"日报配置仍用原来的成功 / 运行中 / 待运行 / 失败四类，卡片下方同时给出四类汇总，不改变已有日报生成逻辑。"}
    ]
  },
  "1.14.42": {
    "date": "2026-12-09",
    "summary": "新版提醒更快：进页面 1 秒就查；点「前往更新」装完后自动刷新本页，不再需要手动点「刷新本页」。",
    "items": [
      {"tag":"优化","title":"提醒不再等半天","desc":"以前进页面 8 秒后才开始查新版、每 30 分钟查一次、请求超时 12 秒；现在 1 秒就查、每 5 分钟查一次、超时 5 秒，从别的标签页切回来也会立刻复查。"},
      {"tag":"新增","title":"装完自动刷新","desc":"点「前往更新」后会记住这次更新意图；新版在任意标签页安装成功后，当前页面自动刷新并弹出「更新说明」，不用再回来点「刷新本页」。"},
      {"tag":"优化","title":"更新说明本地也能看全","desc":"把最近几版的更新说明补进脚本内置列表，更新完即使访问不到更新地址，弹窗里也能看到每个版本改了什么。"}
    ]
  },
  "1.14.41": {
    "date": "2026-12-09",
    "summary": "左侧菜单选中态重做：日报工作台与门户原生选中完全一致，并且同一时间只高亮一个。",
    "items": [
      {"tag":"修复","title":"只有一处高亮","desc":"以前门户重渲染侧栏后，运行记录还会保持原生选中（橙字 + 灰底 + 蓝边 + 左竖条），和日报工作台变成两处高亮；现在打开工作台会把侧栏所有原生高亮统一压回普通态。"},
      {"tag":"修复","title":"选中样式跟着原生走","desc":"底色、文字色、图标色、上下蓝边、左侧竖条都从门户当前选中行读取并复制到日报工作台，和正常点菜单的效果一致。"},
      {"tag":"优化","title":"切页签/重渲染不再丢高亮","desc":"每秒同步一次选中态（同步完成不闪烁），门户 SPA 重建菜单或换页后，日报工作台仍然保持唯一选中；关闭工作台后原生菜单原样恢复。"}
    ]
  },
  "1.14.40": {
    "date": "2026-12-09",
    "summary": "状态统计改成真正能点的分类筛选：按已解决/未解决、工单/运维、日常/实时/回溯、处理状态筛列表，随时可回到全部。",
    "items": [
      {"tag":"新增","title":"分类可以真的筛了","desc":"统计行里的「已解决 / 未解决 / 工单 / 运维 / 日常 / 实时 / 回溯 / 待处理 / 处理中 / 待客户反馈」现在都是按钮，点一下列表只显示那类记录，每个按钮带条数。再点同一个就取消。"},
      {"tag":"新增","title":"查看全部","desc":"分类行最左边固定一个「全部 N」按钮；筛出空结果时也会给出「查看全部」按钮，不会卡在空列表。"},
      {"tag":"优化","title":"显示 X / 共 Y 条","desc":"分类行右侧显示当前筛出的条数和当天总条数；新增登记后自动回到全部，保证刚存的记录看得到。"}
    ]
  },
  "1.14.39": {
    "date": "2026-12-09",
    "summary": "修掉登记页右栏被挤出屏幕的问题；窗口不宽时改成上下堆叠，每块都给整页宽度。",
    "items": [
      {"tag":"修复","title":"右栏不再被挤成一条","desc":"1.14.38 里记录中的超长串会把左栏撑宽，把右侧的实时监测、工单中心挤出屏幕只剩一条边；现在超长串强制断行，左右栏按比例固定。"},
      {"tag":"优化","title":"窄窗口自动上下堆叠","desc":"窗口很窄时（约 1000px 以下），工作登记、实时监测、工单中心、页面运行统计改成从上往下一块一块排，每块都用整页宽度，配合整页下滑看得清。"},
      {"tag":"优化","title":"去掉日期条吸顶","desc":"吸顶需要卡片不裁剪内容，正是它导致上一版右栏被挤；现在恢复裁剪，日期条跟着整页一起下滑，不再吸顶。"}
    ]
  },
  "1.14.38": {
    "date": "2026-12-09",
    "summary": "登记页改成整页一起下滑：日期条吸在顶上，记录、监测、工单不再各自挤在一个小滚动框里。",
    "items": [
      {"tag":"优化","title":"整页一起滚动","desc":"登记页的内容现在跟着整页一起下滑，一次能看到更多记录；不再出现「列表里滚一段、监测里滚一段、工单里又滚一段」的小滚动区。"},
      {"tag":"优化","title":"日期条和近 12 天状态吸顶","desc":"往下翻记录时，日期条、日历按钮、近 12 天状态条固定在顶部，随时能换日期、看哪天还没闭环。"},
      {"tag":"优化","title":"切页回到顶部","desc":"在「今日登记 / 工时文本 / 日报成品」之间切换时自动回到顶部，不会停在上一页的半截位置。"}
    ]
  },
  "1.14.37": {
    "date": "2026-12-09",
    "summary": "不用点开日历就能看出之前哪天没闭环：日期条上直接显示近 12 天的闭环状态和未闭环角标。",
    "items": [
      {"tag":"新增","title":"日期条常显近 12 天状态","desc":"日期控件下面横排最近 12 天，每格标日期和状态：红数字＝那天还有几条没闭环，绿勾＝全部闭环，灰点＝那天没有登记；点格子就直接切到那天。"},
      {"tag":"新增","title":"日历按钮上的未闭环角标","desc":"过去还有任务没闭环时，日历按钮右上角出现红色数字（过去未闭环总条数），不打开日历也一眼看得到。"},
      {"tag":"优化","title":"前后箭头带红点","desc":"点 ‹ › 逐天翻看时，邻近那天若还有未闭环，箭头右上角会亮红点，鼠标停上去能看到剩几条。"}
    ]
  },
  "1.14.36": {
    "date": "2026-12-09",
    "summary": "新增日历：可按日期查看那天处理了哪些任务、闭环了没有；哪天有没闭环的任务会提醒。",
    "items": [
      {"tag":"新增","title":"日期日历","desc":"登记面板上方加了日期条和日历：点日历选某一天，列表、工时、日报都只算那天；日历上每天标出未闭环条数，绿勾表示全部闭环。"},
      {"tag":"新增","title":"未闭环提醒","desc":"有哪天的任务没全部处理完，面板顶部会列出日期和剩余条数，点一下就跳到那天；进工作台时也会提示一次（同一天不反复提示）。"},
      {"tag":"优化","title":"记录按真实日期归档","desc":"工单按创建日期、运维任务按运行日期归到对应那天，历史问题可以按天回看处理情况和完成情况。"}
    ]
  },
  "1.14.35": {
    "date": "2026-12-09",
    "summary": "新版本提醒真正可用了：发现新版弹窗并能一键跳转更新；接口增加了 XHR 兜底，不再因为油猴授权改坏 fetch 而抓不到数据。",
    "items": [
      {"tag":"新增","title":"发现新版本会弹窗并可跳转更新","desc":"每 30 分钟检查一次更新地址，发现比当前新就弹窗：显示当前版本→最新版本、本次改了什么，按钮「前往更新 / 暂不更新 / 刷新本页」。"},
      {"tag":"修复","title":"跨域检查改用油猴请求","desc":"门户是 https、更新地址常是本机端口，普通 fetch 会被混合内容和跨域拦掉，导致永远检测不到新版；改用油猴自身发请求。"},
      {"tag":"优化","title":"接口增加 XHR 兜底","desc":"运行记录、工单、失败明细的请求在 fetch 被沙箱改坏时自动改用 XMLHttpRequest 重发，取数链路不再受影响。"},
      {"tag":"注意","title":"第一次仍需手动安装一次","desc":"v1.14.28 及更早版本里没有版本检查代码，所以它不会自己弹窗；先把本版装上，之后的新版本才会自动提醒。"}
    ]
  },
  "1.14.34": {
    "date": "2026-12-09",
    "summary": "修复运行记录接口直读报错，恢复一次取全量任务；翻页兜底只在页面处于后台时才做。",
    "items": [
      {"tag":"修复","title":"接口直读不再报错","desc":"修掉 planType 取值写错变量名导致的 pm is not defined，运行记录接口恢复可用。"},
      {"tag":"优化","title":"一次取全量任务","desc":"接口每页条数提到 200，并按后端总页数自动取完；中间某页失败也保留已取到的记录，不再整次作废。"},
      {"tag":"优化","title":"翻页兜底不打扰你","desc":"页面在前台时只读当前页、绝不翻页；只有切到后台（你没在看）才用页面翻页补全全部任务。"}
    ]
  },
  "1.14.33": {
    "date": "2026-12-09",
    "summary": "同步工单时自动清理历史已解决记录：历史未解决保留，已解决只留一次。",
    "items": [
      {"tag":"优化","title":"历史记录清理规则","desc":"每次同步工单时：历史未解决继续保留；历史已解决先留一份让你看到，下次同步自动删除。"},
      {"tag":"注意","title":"只清理脚本自动生成的记录","desc":"手动新增、编辑过或改过状态的记录不会被自动删除，避免误删你的工作数据。"}
    ]
  },
  "1.14.32": {
    "date": "2026-12-08",
    "summary": "左侧「日报工作台」的选中效果改成和门户菜单一致，同一时间只高亮一个。",
    "items": [
      {"tag":"优化","title":"选中态与门户一致","desc":"打开工作台时直接沿用门户当前菜单的背景色、文字色和字重，看起来就是门户自己的菜单项。"},
      {"tag":"修复","title":"不再两个菜单同时高亮","desc":"工作台打开期间临时压掉原生菜单的选中底色，关闭后自动恢复；点原生菜单时仍只高亮它自己。"}
    ]
  },
  "1.14.31": {
    "date": "2026-12-08",
    "summary": "更新后会弹出更新说明，列出本次改了什么；同时修复上一版导致的抓取报错。",
    "items": [
      {"tag":"新增","title":"更新说明弹窗","desc":"脚本更新后自动弹出，展示版本号、日期和本次更新要点；发现新版本时也会一并显示改动内容。"},
      {"tag":"修复","title":"恢复运行记录抓取","desc":"移除会干扰 fetch 的油猴授权，运行记录、计划分类与失败明细继续走后端接口，不翻动你的页面。"}
    ]
  },
  "1.14.30": {
    "date": "2026-12-08",
    "summary": "修复 v1.14.29 引入的抓取报错，版本检查改用页面原生 fetch。",
    "items": [
      {"tag":"修复","title":"运行记录接口直读失败","desc":"撤掉 GM_xmlhttpRequest / GM_openInTab 授权，抓取恢复正常；顶层报错带上错误类型便于定位。"}
    ]
  },
  "1.14.29": {
    "date": "2026-12-08",
    "summary": "新增版本自动提醒。该版有抓取问题，已由 v1.14.30 修复。",
    "items": [
      {"tag":"新增","title":"新版本弹窗提醒","desc":"从安装来源读取最新版本号，发现新版弹出提示。"},
      {"tag":"注意","title":"该版存在抓取问题","desc":"请勿停留在 v1.14.29，请升级到 v1.14.30 及以上。"}
    ]
  },
  "1.14.28": {
    "date": "2026-12-08",
    "summary": "范围日期任务失败时，也能抓到具体失败天数与报错。",
    "items": [
      {"tag":"优化","title":"失败明细按天聚合","desc":"补抓 /job/record/detail/new 与 /work/result/new，按失败原因和日期段写入卡片、工时与日报。"}
    ]
  }
}
OWB_CHANGELOG_END */

/*
 * 使用说明：
 * 1. 把本文件拖进浏览器（已安装油猴/Tampermonkey）即可安装。
 * 2. 打开电商门户「计划中心」，左侧菜单「参数管理」下面出现「⚡ 日报工作台」文本入口。
 * 3. 点它打开面板：自动抓取表格的运行统计 → 填日报；登记今天的工作 → 出工时文本。
 * 4. 数据保存在油猴脚本存储（GM_setValue），换设备可用「导出/导入」。
 *
 * 如需限定只在某个域名运行，把上面的 @match 改成实际域名，例如：
 *   @match        https://your-domain.com/*
 */

(function(){
  'use strict';

  /* ===== 版本：优先读油猴里登记的真实版本，不再手写常量（以前忘了改，标题一直显示旧版本） ===== */
  var VER=(function(){
    try{
      var v=(typeof GM_info!=='undefined' && GM_info.script && GM_info.script.version)||'';
      return v?String(v):'1.14.58';   /* 没有油猴环境（如本地直接引脚本）时的回落值，需与 @version 保持一致 */
    }catch(e){ return '1.14.58'; }
  })();

  /* ===== 安装版本标记：必须早于任何「跳过注入」的提前 return =====
     以前写在本机页判断之后，点「前往更新」打开的 127.0.0.1 安装页会被直接 return，
     新版虽然装上了，却永远没机会把新版本号写进共享存储，旧页面自然等不到自动刷新。
     这里在任何页面（包括本机安装页、工具页）都先写一次，让所有开着的标签页都能收到。 */
  var KEY_LAST_VER='last_seen_ver_v1', KEY_POPUP_VER='last_popup_ver_v1';
  function markInstalledVer(){
    try{
      var s=JSON.stringify(String(VER));
      if(typeof GM_setValue==='function') GM_setValue(KEY_LAST_VER,s);
      else try{ localStorage.setItem('owb_'+KEY_LAST_VER,s); }catch(e){}
    }catch(e){}
  }
  var BASE_INSTALLED_VER=(function(){
    try{
      var v=(typeof GM_getValue==='function')?GM_getValue(KEY_LAST_VER,null):localStorage.getItem('owb_'+KEY_LAST_VER);
      if(v==null) return '';
      return typeof v==='string'?JSON.parse(v):String(v);
    }catch(e){ return ''; }
  })();
  markInstalledVer();

  /* ===== 只挂在业务站上：本地文件、本机端口是用户自己的工具页（数据核对/监控台），不注入 ===== */
  /* 可信业务站（其余站点只允许走「门户左侧菜单」这条路，插不进就不出现，避免在你的工具页乱贴入口） */
  var OWB_FORCE_FLAG=/(^|[?&])owb=1(&|$)/.test(String(location.search||''));
  var OWB_HOST=(function(){ try{ return String(location.hostname||'').toLowerCase(); }catch(e){ return ''; } })();
  var OWB_TRUST_HOST=OWB_FORCE_FLAG || /(^|\.)(ii-ai\.tech|indeed\.[a-z.]+|qsbao[a-z]*\.[a-z.]+|qushubao[a-z]*\.[a-z.]+)$/i.test(OWB_HOST);

  /* ===== 入口白名单：工单站（ii-ai.tech）和「取数宝运维系统」的业务页一律不注入入口 =====
     ii-ai.tech 是工单中心/运维系统自己的站：/tickets 只用来抓工单数据，/delivery 等页面
     完全不该出现「日报工作台」。以前把整个域当可信站，导致数据交付页被贴了入口。 */
  var OWB_OPS_HOST=/(^|\.)ii-ai\.tech$/i.test(OWB_HOST);
  function owbOpsConsolePage(){
    try{
      if(OWB_FORCE_FLAG) return false;
      var t=String((document.body&&document.body.innerText)||'').slice(0,4000);
      return /数据交付概览|取数宝运维系统/.test(t);
    }catch(e){ return false; }
  }
  /* 这个页面是不是「运维系统的业务页」：是的话既不开面板、也不插菜单入口 */
  function owbNoEntryPage(){
    if(OWB_FORCE_FLAG) return false;
    return OWB_OPS_HOST || owbOpsConsolePage();
  }

  function owbSkipHost(){
    try{
      if(OWB_FORCE_FLAG) return false;   /* 调试页可强制开启 */
      if(location.protocol==='file:') return true;
      var h=String(location.hostname||'').toLowerCase();
      if(!h || h==='localhost' || h==='::1' || h==='0.0.0.0' || /^127\./.test(h)) return true;
    }catch(e){}
    return false;
  }
  function owbDupBanner(cur,old){
    try{
      var d=document.createElement('div');
      d.textContent='⚠ 油猴里装了两个「运维日报工作台」：正在跑的是 '+(old||'旧版')+', 这次更新的是 '+cur+'。请到 Tampermonkey 管理面板删掉旧的那个再刷新。';
      d.style.cssText='position:fixed;left:12px;bottom:12px;z-index:2147483647;max-width:520px;background:#fee2e2;color:#991b1b;'+
        'font:600 12px/1.7 -apple-system,"Microsoft YaHei",sans-serif;padding:10px 14px;border-radius:8px;border:1px solid #fecaca;box-shadow:0 6px 20px rgba(0,0,0,.12)';
      document.body.appendChild(d);
    }catch(e){}
  }

  /* 本机页面上还冒出入口 = 跑的是旧版脚本（新版根本不会在这儿注入），直接红条说清楚 */
  function owbOldCopyNotice(){
    var t0=Date.now();
    var iv=setInterval(function(){
      try{
        var old=document.getElementById('owb-side-entry')||document.querySelector('[data-owb-pinned]')||document.getElementById('owb-root');
        if(old){
          clearInterval(iv);
          if(document.getElementById('owb-oldcopy-tip')) return;
          var d=document.createElement('div');
          d.id='owb-oldcopy-tip';
          d.textContent='⚠ 这一页还在跑【旧版】日报工作台（新版已经不会在本机页面注入了）。请在 Tampermonkey 管理面板里删掉旧的「运维日报工作台」，只留一个，然后按 Ctrl+F5 刷新本页。';
          d.style.cssText='position:fixed;left:12px;bottom:12px;z-index:2147483647;max-width:540px;background:#fee2e2;color:#991b1b;'+
            'font:600 12px/1.7 -apple-system,"Microsoft YaHei",sans-serif;padding:10px 14px;border-radius:8px;border:1px solid #fecaca;box-shadow:0 6px 20px rgba(0,0,0,.12)';
          document.body.appendChild(d);
        }
      }catch(e){}
      if(Date.now()-t0>9000) clearInterval(iv);
    },600);
  }

  if(owbSkipHost()){ owbOldCopyNotice(); return; }
  /* 工单站下的业务页（数据交付/计划监控/操作日志…）整页跳过，只留 /tickets 抓工单 */
  if(owbNoEntryPage() && !isTicketPage()){
    /* 站内 SPA 点「工单中心」跳到 /tickets 时补一次刷新，让工单抓取正常跑起来 */
    try{
      var __owbHref=location.href;
      setInterval(function(){
        if(location.href===__owbHref) return;
        __owbHref=location.href;
        if(isTicketPage()) location.reload();
      }, 1200);
    }catch(e){}
    return;
  }
  if(window.__OWB_LOADED){ owbDupBanner(VER, window.__OWB_VER); return; }
  window.__OWB_LOADED=1; window.__OWB_VER=VER;

  /* ============ 存储（优先 GM，降级 localStorage） ============ */
  var HAS_GM = (typeof GM_setValue !== 'undefined' && typeof GM_getValue !== 'undefined');
  function storeGet(k, def){
    try{
      var v = HAS_GM ? GM_getValue(k, null) : localStorage.getItem('owb_'+k);
      if(v==null) return def;
      return typeof v==='string' ? JSON.parse(v) : v;
    }catch(e){ return def; }
  }
  function storeSet(k, v){
    var s = JSON.stringify(v);
    try{ HAS_GM ? GM_setValue(k, s) : localStorage.setItem('owb_'+k, s); }catch(e){}
  }

  /* ============ 统一请求：fetch 优先，环境异常自动退回 XHR ============
     历史坑：油猴一旦授予某些网络类 API，沙箱里的 fetch 可能被改写，
     调用时抛「open is not defined / Illegal invocation」，导致运行记录、
     工单、失败明细整条链路一起挂掉。
     这里加一层兜底：fetch 抛这类「运行环境层面」的错误时，自动改用
     XMLHttpRequest 重发；调用方拿到的仍是 {ok,status,json(),text()}，
     业务判断逻辑完全不用改。HTTP 错误码仍照常抛给调用方，不被吞掉。 */
  function pageFetch(url, opt){
    opt=opt||{};
    var envErr=/open is not defined|fetch is not defined|Illegal invocation|is not a function|Failed to fetch|NetworkError/i;
    function viaXhr(){
      return new Promise(function(resolve,reject){
        try{
          var xhr=new XMLHttpRequest();
          xhr.open(String(opt.method||'GET').toUpperCase(), url, true);
          try{ if(opt.credentials!=='omit') xhr.withCredentials=true; }catch(e){}
          var H=opt.headers||{};
          for(var k in H){ if(Object.prototype.hasOwnProperty.call(H,k)){ try{ xhr.setRequestHeader(k,H[k]); }catch(e){} } }
          xhr.onload=function(){
            resolve({ ok:xhr.status>=200&&xhr.status<300, status:xhr.status,
              text:function(){ return Promise.resolve(String(xhr.responseText||'')); },
              json:function(){
                try{ return Promise.resolve(JSON.parse(String(xhr.responseText||'null'))); }
                catch(e){ return Promise.reject(new Error('返回不是 JSON')); }
              } });
          };
          xhr.onerror=function(){ reject(new Error('网络请求失败')); };
          xhr.ontimeout=function(){ reject(new Error('请求超时')); };
          xhr.send((opt.body===undefined||opt.body===null)?null:opt.body);
        }catch(e){ reject(e); }
      });
    }
    var p;
    try{ p=fetch(url,opt); }
    catch(e){ return viaXhr(); }                       /* fetch 被改坏：同步抛错 */
    return p.catch(function(e){
      var m=String((e&&(e.message||e.name))||'');
      if(envErr.test(m) && !/^HTTP \d+/.test(m)) return viaXhr();
      throw e;
    });
  }

  /* ============ 新版本提示：从「装脚本的那个链接」自动比对 @version ============
     别人从哪个网址装的脚本，就去那个网址拉最新版头部比对；发现新版弹窗提醒。
     全程只读脚本文件头部，不翻页、不点你的表格、不改业务数据。 */
  var KEY_UPDATE_URL='update_check_url_v1', KEY_UPDATE_IGNORE='update_ignore_v1', KEY_UPDATE_PENDING='update_pending_v1';
  var UPDATE_TTL=5*60*1000, LAST_UPDATE_CHECK=0;
  var INSTALL_WATCH_T=0, INSTALL_WATCH_UNTIL=0;
  /* 本地更新说明：脚本装好后直接展示，不依赖网络；与头部 OWB_CHANGELOG 注释保持一致 */
  var CHANGELOGS={
    '1.14.58':{"date": "2026-12-12", "summary": "工时/日报文案重写：工作内容写做了什么，问题/风险只留具体报错。", "items": [{"tag": "优化", "title": "工作内容改成一句人话", "desc": "改成「日常运维：处理「X」（店铺）自动监测计划 取数执行、数据入库 失败报错，已定位原因并跟进重试」。"}, {"tag": "修复", "title": "问题/风险去重", "desc": "失败列合并，编号去掉，具体报错统一成「连接器【X】；失败原因：Y」。"}]},
    '1.14.57':{"date": "2026-12-12", "summary": "每次打开都落在「今日登记」，不再恢复上次停留的页签。", "items": [{"tag": "修复", "title": "默认今日登记", "desc": "停过工时文本的话，下次点开也回到今日登记。"}]},
    '1.14.56':{"date": "2026-12-12", "summary": "更新检查加 GitHub 仓库直连通道，push 完立刻能查到新版。", "items": [{"tag": "新增", "title": "直连仓库原文", "desc": "不吃 CDN 的 12 小时缓存，发版即生效。"}, {"tag": "修复", "title": "安装按钮指向安装页", "desc": "命中接口通道时仍打开脚本安装页。"}]},
    '1.14.55':{"date": "2026-12-12", "summary": "打开工作台一律停在「今天」，不再接着上次翻到的旧日期。", "items": [{"tag": "修复", "title": "打开就是今天", "desc": "以前会停在 12-07 这类旧日期，让人以为当天登记丢了。"}, {"tag": "修复", "title": "跨天自动跟到新的一天", "desc": "标签页开着过夜，点开工作台自动跳到当天。"}, {"tag": "优化", "title": "手动点过的日期不被抢走", "desc": "本次使用里自己点过日期，跨天也不弹走。"}]},
    '1.14.54':{"date": "2026-12-10", "summary": "修「不校验版本、不弹更新」：补上篡改猴跨域授权（@connect）、检查改并发、全失败 60 秒重试，并把「忽略此版本」的旧记录一并作废。", "items": [{"tag": "修复", "title": "补上跨域授权，更新检查不再被拦", "desc": "补 @connect：篡改猴不会再拦更新请求，这是「从来不检查版本」的根因。"}, {"tag": "修复", "title": "油猴请求失败时改走普通请求", "desc": "两条路都断才判定失败。"}, {"tag": "优化", "title": "三路改并发，谁有新版用谁", "desc": "任何一路拿到更高版本就弹提示，最多等 8 秒。"}, {"tag": "修复", "title": "「稍后更新」的记录不再把自己锁死", "desc": "忽略记录低于等于本地版本时自动作废。"}, {"tag": "优化", "title": "全部失败 60 秒后自动重试", "desc": "不再死等 5 分钟。"}]},
    '1.14.53':{"date": "2026-12-10", "summary": "侧栏入口改成直接克隆门户自己的菜单行，选中态借用门户自己的选中 class —— 灰底、橙字、左侧橙竖条全部由门户 CSS 画出来，和原生的「计划管理」完全一致。", "items": [{"tag": "修复", "title": "选中态的左侧橙竖条出来了", "desc": "按取数宝后台助手的做法：克隆门户现成的一行当入口，选中时只切换门户自己的选中 class，竖条、灰底、橙字都由门户 CSS 画。"}, {"tag": "修复", "title": "入口缩进与行高和原生对齐", "desc": "克隆行继承原生 class 与内联样式，图标列、文字列、行高、内边距不再靠测量估算。"}, {"tag": "修复", "title": "普通态 hover 用门户原生效果", "desc": "克隆入口不再用内联背景覆盖 hover。"}]},
    '1.14.52':{"date": "2026-12-10", "summary": "按取数宝后台助手的做法改了一批日常使用上的小毛病：切到别的页面自动退出、入口位置固定、记住上次页签和日期、抓取失败能重试。", "items": [{"tag": "修复", "title": "切到别的模块时自动退出", "desc": "以前点了左侧别的菜单，日报工作台还盖在新页面上。现在按地址路径判断：真换了模块就自动收起；翻页只改地址参数时不收起，不会影响抓取。"}, {"tag": "修复", "title": "入口不再上下跳", "desc": "以前入口跟着「参数管理」那一层插，计划中心展开或收起时层级变了，入口就换位置。现在固定贴在侧栏菜单最末尾。"}, {"tag": "优化", "title": "记住上次的页签和日期", "desc": "重新打开回到你上次停的地方，日期也保留，不用每天重新点回昨天。"}, {"tag": "优化", "title": "抓取失败能看懂也能重试", "desc": "失败时直接写清原因，并给一个「重试」按钮，同时显示上次成功的时间；不再是空白或停在旧数据上让人猜。"}, {"tag": "优化", "title": "选中态去掉多余的两道蓝边", "desc": "对照原生的「运行记录」选中样式：只有灰底、橙字和左侧 3px 橙竖条，没有上下蓝边。这一版按原生对齐。"}]},
    '1.14.51':{"date": "2026-12-10", "summary": "更新检查改为多路兜底：GitHub 仓库 CDN、备用 CDN、WorkBuddy 托管三路依次尝试，任一有新版就能收到。", "items": [{"tag": "优化", "title": "更新检查三路兜底", "desc": "以前只认一个地址，那条断了就再也收不到更新。现在依次尝试 jsDelivr 主站、备用节点和 WorkBuddy 托管地址：某一路确实有更高版本就用它，没有就继续问下一路，避免 CDN 缓存滞后把新版本误判成「已是最新」。"}, {"tag": "新增", "title": "脚本已同步到 GitHub 仓库", "desc": "脚本同时发布到公开仓库 yyygod111/owb-userscripts，可通过 gcore.jsdelivr.net 直接下载，不再依赖单一托管。"}]},
    '1.14.50':{"date": "2026-12-10", "summary": "更新检查自愈：以前手填过本机/局域网分发地址的电脑，不再因为那个服务关掉就永远收不到新版本。", "items": [{"tag": "修复", "title": "失效的本机地址自动丢弃", "desc": "早期版本用过 127.0.0.1 或 10.20.2.61 上临时开的 8766 分发服务。那台电脑关了之后，手填过这个地址的电脑会一直连不上、再也不弹更新。现在脚本会识别这类本机/局域网地址，自动清掉并改回公网地址。"}, {"tag": "优化", "title": "手填错了会当场提醒", "desc": "在油猴菜单里设置更新检查地址时，如果填的是本机/局域网的临时地址，会直接提示「已忽略，仍用公网地址检查」，不用等到下次检查才发现没生效。"}]},
    '1.14.49':{"date": "2026-12-10", "summary": "侧栏选中特效按门户原样复刻（浅灰底 + 左侧橙竖条 + 橙字），并让点「日报工作台」时自动收起已展开的折叠菜单。", "items": [{"tag": "修复", "title": "选中底色和竖条终于出来了", "desc": "以前选中态是一条条写内联样式，门户自己的 CSS 带 !important 会把它顶掉，结果只有文字变橙、底色和左侧橙竖条都不显示。现在改成专用样式表配 !important，门户再重置也顶不掉。"}, {"tag": "修复", "title": "左侧橙竖条按截图补上", "desc": "竖条改为 3px 橙色、贴左边、占行高约七成，和「店铺管理」选中时一模一样；关闭工作台后竖条自动移除。"}, {"tag": "修复", "title": "没打开时不再显示成橙字", "desc": "入口的普通态文字色会避开橙色（以前参照行正好是选中行时，入口一进来就是橙字，看着像被选中了）。"}, {"tag": "修复", "title": "点日报工作台会收起已展开的折叠", "desc": "以前点入口只打开工作台，计划中心/数据中心这些已经展开的还开着。现在先让门户自己收起（兼容 aria-expanded、组件库 sub-menu、箭头旋转三种写法），收起后再盖工作台；门户延迟更新状态时 0.45 秒后会再补一次。"}, {"tag": "新增", "title": "侧栏诊断命令", "desc": "油猴菜单新增「诊断侧栏结构」，会把侧栏的真实标签/class/尺寸/aria 状态列出来，方便进一步对齐样式。"}]},
    '1.14.48':{"date": "2026-12-09", "summary": "更新推送改用公网地址，所有电脑都能自动收到新版本提醒，不再依赖某台电脑常开。", "items": [{"tag": "新增", "title": "公网更新地址", "desc": "脚本现在从固定的公网地址检查新版本并下载安装，任何能上网的电脑都能收到提醒，不用再开 127.0.0.1 或局域网那台电脑。"}, {"tag": "优化", "title": "新电脑零配置", "desc": "从这个公网页面安装脚本后，更新检查地址自动就是公网地址，不用再手动在油猴菜单里设置。"}, {"tag": "优化", "title": "老电脑自动切换", "desc": "已装的电脑升级到本版后，更新检查地址会自动从本机/局域网切到公网；只有你手动在菜单里设过地址才以你设的为准。"}, {"tag": "注意", "title": "升级方式", "desc": "这是第一版公网分发，仍需在篡改猴里手动更新一次到 v1.14.48；从下一版起就能全自动收到推送并在装完后自动刷新。"}]},
    '1.14.47':{"date": "2026-12-09", "summary": "把脚本的运行范围收窄到两个电商门户域名，和「取数宝后台助手」一样：别的网页（如豆包）不再出现入口、也不再跑更新检查。", "items": [{"tag": "优化", "title": "只在门户页出现", "desc": "以前是全站注入，豆包等无关网页都会冒出入口、也会跑更新检查；现在只在 dep.ai-indeed.com 和 dep-cloud-fe-ops.ii-ai.tech 两个门户域名运行，跟取数宝后台助手完全一致。"}, {"tag": "优化", "title": "更新地址照常可用", "desc": "本机 127.0.0.1:8766 和局域网 10.20.2.61:8766 仅保留作「装完自动刷新」的版本标记通道，写完标记就退出，不会在这些页面显示任何界面。"}, {"tag": "注意", "title": "换公网地址需同步", "desc": "以后若改用公网更新地址，需要把该地址也加进脚本匹配范围，否则新装的电脑收不到自动刷新提醒（更新检查本身不受影响）。"}]},
    '1.14.46':{"date": "2026-12-09", "summary": "登记页两栏改成真正对称：左右等宽、卡片等高；窄窗口仍自动上下堆叠。", "items": [{"tag": "修复", "title": "左右两栏等宽", "desc": "以前是左 44% / 右 56%，看起来不对称；现在两栏各占一半（扣掉中间间距），实测同宽。"}, {"tag": "修复", "title": "两张卡片等高", "desc": "左右卡片拉伸到同一高度，底部对齐，不再一边长一边短。"}, {"tag": "优化", "title": "窄窗仍是上下堆叠", "desc": "窗口较窄时仍自动改成一栏铺满整页，超长文本继续断行，不会把模块挤没。"}]},
    '1.14.45':{"date": "2026-12-09", "summary": "修复「装完新版还要手动刷新」：版本标记提前到本机安装页也写，旧页面一旦收到新版本号就自动刷新并弹出更新说明。", "items": [{"tag": "修复", "title": "装完真的会自动刷新", "desc": "以前版本标记写在「本机页跳过注入」之后，点「前往更新」打开的 127.0.0.1 安装页直接退出，新版装上了却没告诉旧页面；现在任何页面（含安装页、工具页）加载新版都会先写版本号，旧页面 1 秒内检测到就自动刷新。"}, {"tag": "新增", "title": "篡改猴面板更新也能自动刷新", "desc": "不点「前往更新」、直接在篡改猴面板更新也可以：只要本页开着期间别的页面写入了更高版本，就会自动刷新，不必再回来点按钮。"}, {"tag": "修复", "title": "弹窗提示改成实情", "desc": "提示语不再让你「回来点刷新本页」，而是说明装完会自动刷新；万一没刷新仍可手动点一下兜底。"}]},
    '1.14.44':{"date": "2026-12-09", "summary": "菜单选中特效和门户原生做成完全同款：灰底+橙字+灰图标+浅蓝上下边+橙左竖条；修掉异常聚类图标被改成实心；点日报工作台会先收起已展开的折叠菜单。", "items": [{"tag": "修复", "title": "选中样式跟原生一模一样", "desc": "日报工作台选中时现在是浅灰底、橙字、2px 浅蓝上下边框、左侧 3px 橙竖条；图标保持普通灰色（原生选中时图标也不变色），不再只是橙字灰底。"}, {"tag": "修复", "title": "异常聚类图标不再变形", "desc": "之前压暗原生菜单时把所有 SVG 的 fill/stroke 强制成文字色，把异常聚类的空心三角变成了实心三角；现在只处理原本就是橙色的图标，其它图标原样保留。"}, {"tag": "新增", "title": "点入口先收起折叠菜单", "desc": "如果计划中心/数据中心/参数管理等正展开着，点日报工作台会先让门户把展开项收起来再打开工作台，和点击店铺管理这类无折叠项的原生行为一致。"}, {"tag": "修复", "title": "选中态不再掉样式", "desc": "门户重渲染侧栏时不再清空已读到的原生样式，避免浅蓝边框和左竖条突然消失。"}]},
    '1.14.43':{"date": "2026-12-09", "summary": "运行统计不再只报四类：门户的 9 种运行状态全部按原始名称汇总，已停止 / 停止中 / 已终止 / 加载中 / 丢失结果都能看到。", "items": [{"tag": "新增", "title": "9 种状态全部列出", "desc": "页面运行统计卡片现在按门户状态下拉的 9 种状态逐个显示条数：运行中、待运行、运行失败、已停止、已完成、停止中、已终止、加载中、丢失结果；0 条也显示灰色数字。"}, {"tag": "修复", "title": "已停止不再被算成运行中", "desc": "接口 rpaStatus 4~9 按门户下拉顺序正确识别；已停止 / 停止中归到未运行，已终止 / 丢失结果算失败，加载中算运行中，避免四类汇总把这些任务吞掉。"}, {"tag": "优化", "title": "四类汇总保留", "desc": "日报配置仍用原来的成功 / 运行中 / 待运行 / 失败四类，卡片下方同时给出四类汇总，不改变已有日报生成逻辑。"}]},
    '1.14.42':{"date": "2026-12-09", "summary": "新版提醒更快：进页面 1 秒就查；点「前往更新」装完后自动刷新本页，不再需要手动点「刷新本页」。", "items": [{"tag": "优化", "title": "提醒不再等半天", "desc": "以前进页面 8 秒后才开始查新版、每 30 分钟查一次、请求超时 12 秒；现在 1 秒就查、每 5 分钟查一次、超时 5 秒，从别的标签页切回来也会立刻复查。"}, {"tag": "新增", "title": "装完自动刷新", "desc": "点「前往更新」后会记住这次更新意图；新版在任意标签页安装成功后，当前页面自动刷新并弹出「更新说明」，不用再回来点「刷新本页」。"}, {"tag": "优化", "title": "更新说明本地也能看全", "desc": "把最近几版的更新说明补进脚本内置列表，更新完即使访问不到更新地址，弹窗里也能看到每个版本改了什么。"}]},
    '1.14.41':{"date": "2026-12-09", "summary": "左侧菜单选中态重做：日报工作台与门户原生选中完全一致，并且同一时间只高亮一个。", "items": [{"tag": "修复", "title": "只有一处高亮", "desc": "以前门户重渲染侧栏后，运行记录还会保持原生选中（橙字 + 灰底 + 蓝边 + 左竖条），和日报工作台变成两处高亮；现在打开工作台会把侧栏所有原生高亮统一压回普通态。"}, {"tag": "修复", "title": "选中样式跟着原生走", "desc": "底色、文字色、图标色、上下蓝边、左侧竖条都从门户当前选中行读取并复制到日报工作台，和正常点菜单的效果一致。"}, {"tag": "优化", "title": "切页签/重渲染不再丢高亮", "desc": "每秒同步一次选中态（同步完成不闪烁），门户 SPA 重建菜单或换页后，日报工作台仍然保持唯一选中；关闭工作台后原生菜单原样恢复。"}]},
    '1.14.40':{"date": "2026-12-09", "summary": "状态统计改成真正能点的分类筛选：按已解决/未解决、工单/运维、日常/实时/回溯、处理状态筛列表，随时可回到全部。", "items": [{"tag": "新增", "title": "分类可以真的筛了", "desc": "统计行里的「已解决 / 未解决 / 工单 / 运维 / 日常 / 实时 / 回溯 / 待处理 / 处理中 / 待客户反馈」现在都是按钮，点一下列表只显示那类记录，每个按钮带条数。再点同一个就取消。"}, {"tag": "新增", "title": "查看全部", "desc": "分类行最左边固定一个「全部 N」按钮；筛出空结果时也会给出「查看全部」按钮，不会卡在空列表。"}, {"tag": "优化", "title": "显示 X / 共 Y 条", "desc": "分类行右侧显示当前筛出的条数和当天总条数；新增登记后自动回到全部，保证刚存的记录看得到。"}]},
    '1.14.39':{"date": "2026-12-09", "summary": "修掉登记页右栏被挤出屏幕的问题；窗口不宽时改成上下堆叠，每块都给整页宽度。", "items": [{"tag": "修复", "title": "右栏不再被挤成一条", "desc": "1.14.38 里记录中的超长串会把左栏撑宽，把右侧的实时监测、工单中心挤出屏幕只剩一条边；现在超长串强制断行，左右栏按比例固定。"}, {"tag": "优化", "title": "窄窗口自动上下堆叠", "desc": "窗口很窄时（约 1000px 以下），工作登记、实时监测、工单中心、页面运行统计改成从上往下一块一块排，每块都用整页宽度，配合整页下滑看得清。"}, {"tag": "优化", "title": "去掉日期条吸顶", "desc": "吸顶需要卡片不裁剪内容，正是它导致上一版右栏被挤；现在恢复裁剪，日期条跟着整页一起下滑，不再吸顶。"}]},
    '1.14.38':{"date": "2026-12-09", "summary": "登记页改成整页一起下滑：日期条吸在顶上，记录、监测、工单不再各自挤在一个小滚动框里。", "items": [{"tag": "优化", "title": "整页一起滚动", "desc": "登记页的内容现在跟着整页一起下滑，一次能看到更多记录；不再出现「列表里滚一段、监测里滚一段、工单里又滚一段」的小滚动区。"}, {"tag": "优化", "title": "日期条和近 12 天状态吸顶", "desc": "往下翻记录时，日期条、日历按钮、近 12 天状态条固定在顶部，随时能换日期、看哪天还没闭环。"}, {"tag": "优化", "title": "切页回到顶部", "desc": "在「今日登记 / 工时文本 / 日报成品」之间切换时自动回到顶部，不会停在上一页的半截位置。"}]},
    '1.14.37':{"date": "2026-12-09", "summary": "不用点开日历就能看出之前哪天没闭环：日期条上直接显示近 12 天的闭环状态和未闭环角标。", "items": [{"tag": "新增", "title": "日期条常显近 12 天状态", "desc": "日期控件下面横排最近 12 天，每格标日期和状态：红数字＝那天还有几条没闭环，绿勾＝全部闭环，灰点＝那天没有登记；点格子就直接切到那天。"}, {"tag": "新增", "title": "日历按钮上的未闭环角标", "desc": "过去还有任务没闭环时，日历按钮右上角出现红色数字（过去未闭环总条数），不打开日历也一眼看得到。"}, {"tag": "优化", "title": "前后箭头带红点", "desc": "点 ‹ › 逐天翻看时，邻近那天若还有未闭环，箭头右上角会亮红点，鼠标停上去能看到剩几条。"}]},
    '1.14.36':{ date:'2026-12-09', summary:'新增日历：可按日期查看那天处理了哪些任务、闭环了没有；哪天有没闭环的任务会提醒。', items:[
      {tag:'新增',title:'日期日历',desc:'登记面板上方加了日期条和日历：点日历选某一天，列表、工时、日报都只算那天；日历上每天标出未闭环条数，绿勾表示全部闭环。'},
      {tag:'新增',title:'未闭环提醒',desc:'有哪天的任务没全部处理完，面板顶部会列出日期和剩余条数，点一下就跳到那天；进工作台时也会提示一次（同一天不反复提示）。'},
      {tag:'优化',title:'记录按真实日期归档',desc:'工单按创建日期、运维任务按运行日期归到对应那天，历史问题可以按天回看处理情况和完成情况。'}
    ]},
    '1.14.35':{ date:'2026-12-09', summary:'新版本提醒真正可用了：发现新版弹窗并能一键跳转更新；接口增加了 XHR 兜底，不再因为油猴授权改坏 fetch 而抓不到数据。', items:[
      {tag:'新增',title:'发现新版本会弹窗并可跳转更新',desc:'每 30 分钟检查一次更新地址，发现比当前新就弹窗：显示当前版本→最新版本、本次改了什么，按钮「前往更新 / 暂不更新 / 刷新本页」。'},
      {tag:'修复',title:'跨域检查改用油猴请求',desc:'门户是 https、更新地址常是本机端口，普通 fetch 会被混合内容和跨域拦掉，导致永远检测不到新版；改用油猴自身发请求。'},
      {tag:'优化',title:'接口增加 XHR 兜底',desc:'运行记录、工单、失败明细的请求在 fetch 被沙箱改坏时自动改用 XMLHttpRequest 重发，取数链路不再受影响。'},
      {tag:'注意',title:'第一次仍需手动安装一次',desc:'v1.14.28 及更早版本里没有版本检查代码，所以它不会自己弹窗；先把本版装上，之后的新版本才会自动提醒。'}
    ]},
    '1.14.34':{ date:'2026-12-09', summary:'修复运行记录接口直读报错，恢复一次取全量任务；翻页兜底只在页面处于后台时才做。', items:[
      {tag:'修复',title:'接口直读不再报错',desc:'修掉 planType 取值写错变量名导致的 pm is not defined，运行记录接口恢复可用。'},
      {tag:'优化',title:'一次取全量任务',desc:'接口每页条数提到 200，并按后端总页数自动取完；中间某页失败也保留已取到的记录，不再整次作废。'},
      {tag:'优化',title:'翻页兜底不打扰你',desc:'页面在前台时只读当前页、绝不翻页；只有切到后台（你没在看）才用页面翻页补全全部任务。'}
    ]},
    '1.14.33':{ date:'2026-12-09', summary:'同步工单时自动清理历史已解决记录：历史未解决保留，已解决只留一次。', items:[
      {tag:'优化',title:'历史记录清理规则',desc:'每次同步工单时：历史未解决继续保留；历史已解决先留一份让你看到，下次同步自动删除。'},
      {tag:'注意',title:'只清理脚本自动生成的记录',desc:'手动新增、编辑过或改过状态的记录不会被自动删除，避免误删你的工作数据。'}
    ]},
    '1.14.32':{ date:'2026-12-08', summary:'左侧「日报工作台」的选中效果改成和门户菜单一致，同一时间只高亮一个。', items:[
      {tag:'优化',title:'选中态与门户一致',desc:'打开工作台时直接沿用门户当前菜单的背景色、文字色和字重，看起来就是门户自己的菜单项。'},
      {tag:'修复',title:'不再两个菜单同时高亮',desc:'工作台打开期间临时压掉原生菜单的选中底色，关闭后自动恢复；点原生菜单时仍只高亮它自己。'}
    ]},
    '1.14.31':{ date:'2026-12-08', summary:'更新后会弹出更新说明，列出本次改了什么；同时修复上一版导致的抓取报错。', items:[
      {tag:'新增',title:'更新说明弹窗',desc:'脚本更新后自动弹出，展示版本号、日期和本次更新要点；发现新版本时也会一并显示改动内容。'},
      {tag:'修复',title:'恢复运行记录抓取',desc:'移除会干扰 fetch 的油猴授权，运行记录、计划分类与失败明细继续走后端接口，不翻动你的页面。'}
    ]},
    '1.14.30':{ date:'2026-12-08', summary:'修复 v1.14.29 引入的抓取报错，版本检查改用页面原生 fetch。', items:[
      {tag:'修复',title:'运行记录接口直读失败',desc:'撤掉 GM_xmlhttpRequest / GM_openInTab 授权，抓取恢复正常；顶层报错带上错误类型便于定位。'}
    ]},
    '1.14.29':{ date:'2026-12-08', summary:'新增版本自动提醒。该版有抓取问题，已由 v1.14.30 修复。', items:[
      {tag:'新增',title:'新版本弹窗提醒',desc:'从安装来源读取最新版本号，发现新版弹出提示。'},
      {tag:'注意',title:'该版存在抓取问题',desc:'请勿停留在 v1.14.29，请升级到 v1.14.30 及以上。'}
    ]},
    '1.14.28':{ date:'2026-12-08', summary:'范围日期任务失败时，也能抓到具体失败天数与报错。', items:[
      {tag:'优化',title:'失败明细按天聚合',desc:'补抓 /job/record/detail/new 与 /work/result/new，按失败原因和日期段写入卡片、工时与日报。'}
    ]}
  };
  /* KEY_LAST_VER 已在文件开头定义并提前写入（含本机安装页），这里不再重复声明 */
  function parseRemoteChangelog(text){
    try{
      var m=String(text||'').match(/OWB_CHANGELOG_BEGIN([\s\S]*?)OWB_CHANGELOG_END/);
      if(!m) return {};
      var o=JSON.parse(m[1]);
      return (o&&typeof o==='object')?o:{};
    }catch(e){ return {}; }
  }
  function changelogEntry(map, ver){ return (map&&map[String(ver)])||null; }
  function versionListBetween(from, to){
    var out=[];
    for(var v in CHANGELOGS){ if(!Object.prototype.hasOwnProperty.call(CHANGELOGS,v)) continue;
      if(verGreater(v,from) && !verGreater(v,to)) out.push(v);
    }
    out.sort(function(a,b){ return verGreater(a,b)?1:(verGreater(b,a)?-1:0); });
    if(!out.length && changelogEntry(CHANGELOGS,to)) out.push(String(to));
    return out;
  }

  /* 内置更新检查地址：拖文件安装时油猴记不到安装来源，这里给一个默认地址兜底。
     多路兜底（任一可达即可）：GitHub 仓库走 jsDelivr、备用节点、WorkBuddy 托管。
     也可用油猴菜单「设置更新检查地址」单独覆盖（优先级最高）。 */
  var UPDATE_MIRRORS=[
    /* GitHub API 直读仓库原文放第一位：只要仓库 push 完，这条立刻就是最新，没有 CDN 分支缓存，
       也不依赖我另外去重新部署托管页。原理上是「我发版 → 所有电脑下一次检查就能看到」。 */
    'https://api.github.com/repos/yyygod111/owb-userscripts/contents/workbench.user.js?ref=main',
    /* WorkBuddy 托管：每次发布时同步更新，没有 CDN 分支缓存。
       jsDelivr 对 @main 有最长 12 小时的缓存，常把新版误判成「已是最新」。 */
    'https://owb-userscript.app.workbuddy.host/workbench.user.js?sharecode=AR2FXIOUJM',
    'https://gcore.jsdelivr.net/gh/yyygod111/owb-userscripts@main/workbench.user.js',
    'https://fastly.jsdelivr.net/gh/yyygod111/owb-userscripts@main/workbench.user.js'
  ];
  var UPDATE_HOME='https://owb-userscript.app.workbuddy.host/workbench.user.js?sharecode=AR2FXIOUJM';
  /* 历史失效地址自愈：早期版本用过本机/局域网的临时分发服务（127.0.0.1:8766、10.20.2.61:8766 等），
     服务停掉后，手填过这些地址的电脑会一直连不上、永远收不到推送。这里直接判定为失效并清掉，回落公网地址。
     只有用户手填的「公网地址」或其他外部地址才继续保留。 */
  function isDeadLocalSource(u){
    var s=String(u||'').trim(); if(!s) return false;
    if(/owb-userscript\.app\.workbuddy\.host/i.test(s)) return false;
    if(/jsdelivr\.net\//i.test(s)) return false;
    if(/^https?:\/\/(127\.0\.0\.1|localhost|0\.0\.0\.0)(:\d+)?([\/?#]|$)/i.test(s)) return true;
    if(/^https?:\/\/(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)\d+\.\d+(:\d+)?([\/?#]|$)/i.test(s)) return true;
    if(/^https?:\/\/[^\/]+:8766([\/?#]|$)/i.test(s)) return true;
    return false;
  }
  function updateSourceUrl(){
    try{
      var u=storeGet(KEY_UPDATE_URL,'');
      if(u){
        if(isDeadLocalSource(u)){ try{ storeSet(KEY_UPDATE_URL,''); }catch(e2){} }
        else return String(u).trim();
      }
    }catch(e){}
    try{
      if(typeof GM_info!=='undefined' && GM_info.script){
        var s=GM_info.script;
        /* 公网地址优先：老电脑以前从 127.0.0.1 装，GM_info 里记的是本机地址，
           若继续优先用它就永远收不到公网推送。只有用户手动在菜单里设过地址才以手动值为准（上面已处理）。 */
        if(s.updateURL && /owb-userscript\.app\.workbuddy\.host|jsdelivr\.net/.test(s.updateURL)) return String(s.updateURL);
        if(s.downloadURL && /owb-userscript\.app\.workbuddy\.host|jsdelivr\.net/.test(s.downloadURL)) return String(s.downloadURL);
      }
    }catch(e){}
    return UPDATE_HOME;
  }
  /* 候选地址列表：用户手填的优先，其后依次是内置多路镜像（去重） */
  function updateSourceCandidates(){
    var out=[], seen={};
    function push(u){
      u=String(u||'').trim(); if(!u) return;
      if(seen[u]) return; seen[u]=1; out.push(u);
    }
    try{ var u0=storeGet(KEY_UPDATE_URL,''); if(u0 && !isDeadLocalSource(u0)) push(u0); }catch(e){}
    try{
      if(typeof GM_info!=='undefined' && GM_info.script){
        var s=GM_info.script;
        if(s.updateURL && !isDeadLocalSource(s.updateURL)) push(s.updateURL);
      }
    }catch(e){}
    for(var i=0;i<UPDATE_MIRRORS.length;i++) push(UPDATE_MIRRORS[i]);
    return out;
  }
  function verNums(v){
    return String(v==null?'':v).replace(/^v/i,'').split(/[.\-_]/).map(function(x){ var n=parseInt(x,10); return isNaN(n)?0:n; });
  }
  function verGreater(a,b){
    var x=verNums(a), y=verNums(b), n=Math.max(x.length,y.length);
    for(var i=0;i<n;i++){ var p=x[i]||0,q=y[i]||0; if(p>q) return true; if(p<q) return false; }
    return false;
  }
  /* 不带 CDN 缓存、能直接拿到仓库原文的那条通道 */
  function isApiSource(u){ return /api\.github\.com\/repos\//i.test(String(u||'')); }
  function readRemoteVersion(url, cb){
    /* 门户是 https，更新地址常常是本机端口或 http，普通 fetch 会被
       「混合内容 + 跨域」两道一起拦掉，所以优先用油猴自己的跨域请求；
       拿不到再退回 pageFetch（同源地址时仍可用）。 */
    var isApi=isApiSource(url);
    /* GitHub API 不接受乱加参数，而且它本身不吃浏览器缓存，所以这条不加时间戳 */
    var u=isApi?url:(url+(url.indexOf('?')>=0?'&':'?')+'_v='+Date.now());
    var hdrs=isApi?{'Cache-Control':'no-cache','Accept':'application/vnd.github.raw'}:{'Cache-Control':'no-cache'};
    var called=false;
    function once(v){ if(called) return; called=true; cb(v||{version:'',logs:{}}); }
    function done(text){
      var m=String(text||'').match(/@version\s+([0-9][0-9.]*)/i);
      once({ version:m?m[1]:'', logs:parseRemoteChangelog(text) });
    }
    function viaFetch(){
      try{
        pageFetch(u,{cache:'no-store'}).then(function(r){ return r.text(); })
          .then(done).catch(function(){ once({version:'',logs:{}}); });
      }catch(e){ once({version:'',logs:{}}); }
    }
    try{
      if(typeof GM_xmlhttpRequest==='function'){
        GM_xmlhttpRequest({
          method:'GET', url:u, timeout:6000,
          headers:hdrs,
          onload:function(r){ done(r&&r.responseText); },
          /* 油猴没给 @connect 授权、或对方跨域头缺失时都会走到这里 —— 再试一次普通请求，
             别把它当成「连不上」，否则一台电脑会永远收不到更新 */
          onerror:function(){ viaFetch(); },
          ontimeout:function(){ viaFetch(); }
        });
        return;
      }
    }catch(e){}
    viaFetch();
  }
  function openUpdatePage(url){
    if(!/^https?:/i.test(url)) return false;
    try{
      var w=window.open(url,'_blank');
      if(w){ try{ w.blur(); }catch(e){} try{ window.focus&&window.focus(); }catch(e){} return true; }
    }catch(e){}
    return false;
  }
  function closeUpdatePopup(){
    try{ var b=document.getElementById('owb-upd-box'); if(b&&b.parentNode) b.parentNode.removeChild(b); }catch(e){}
  }
  /* 更新说明弹窗：仿「取数宝后台助手 · 更新说明」样式，版本号 / 日期 / 概要 / 版本页签 / 变更条目 */
  function showChangelogModal(versions, logs, opt){
    if(document.getElementById('owb-upd-box')) return;
    opt=opt||{};
    versions=(versions&&versions.length)?versions.slice():[VER];
    var active=versions[versions.length-1];
    var box=document.createElement('div');
    box.id='owb-upd-box';
    box.style.cssText='position:fixed;left:50%;top:8%;transform:translateX(-50%);z-index:2147483647;'+
      'width:min(560px,94vw);max-height:84vh;overflow:auto;background:#fff;border-radius:14px;'+
      'box-shadow:0 18px 60px rgba(0,0,0,.24);border:1px solid #e5e7eb;'+
      'font:13px/1.7 -apple-system,BlinkMacSystemFont,"Microsoft YaHei",sans-serif;color:#374151';
    function tagStyle(t){
      if(t==='新增') return 'background:#dbeafe;color:#1d4ed8';
      if(t==='修复') return 'background:#fee2e2;color:#b91c1c';
      if(t==='优化') return 'background:#dcfce7;color:#15803d';
      if(t==='注意') return 'background:#fef3c7;color:#b45309';
      return 'background:#f3f4f6;color:#4b5563';
    }
    function render(){
      var e=changelogEntry(logs,active)||{date:'',summary:'（该版本暂无详细说明）',items:[]};
      var tabs=versions.map(function(v){
        var on=(v===active);
        return '<button type="button" class="owb-upd-tab" data-v="'+esc(v)+'" style="flex:0 0 auto;border:0;'+
          'border-bottom:2px solid '+(on?'#2563eb':'transparent')+';background:none;padding:6px 2px 9px;'+
          'color:'+(on?'#2563eb':'#6b7280')+';font-weight:'+(on?'700':'400')+';cursor:pointer;font-size:13px">'+
          'v'+esc(v)+(v===opt.remote?' 最新':'')+(v===VER?' 当前':'')+'</button>';
      }).join('');
      var items=(e.items||[]).map(function(it){
        return '<div style="border:1px solid #e5e7eb;border-radius:9px;padding:12px 14px;margin-top:10px">'+
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'+
            '<span style="'+tagStyle(it.tag)+';font-size:11px;font-weight:700;border-radius:4px;padding:1px 7px">'+esc(it.tag||'更新')+'</span>'+
            '<span style="font-weight:700;color:#111827;font-size:13px">'+esc(it.title||'')+'</span>'+
            (opt.installUrl?'<a href="javascript:;" class="owb-upd-doc" style="margin-left:auto;color:#2563eb;text-decoration:none;font-size:12px">查看说明 ↗</a>':'')+
          '</div>'+
          '<div style="color:#6b7280;margin-top:5px">'+esc(it.desc||'')+'</div>'+
        '</div>';
      }).join('');
      var foot=opt.remote
        ? '<button id="owb-upd-later" style="border:1px solid #d1d5db;background:#fff;color:#374151;border-radius:7px;padding:8px 14px;cursor:pointer;font-size:13px">暂不更新</button>'+
          '<button id="owb-upd-go" style="border:0;background:#2563eb;color:#fff;border-radius:7px;padding:8px 14px;cursor:pointer;font-size:13px">前往更新</button>'+
          '<button id="owb-upd-reload" style="border:1px solid #d1d5db;background:#fff;color:#374151;border-radius:7px;padding:8px 14px;cursor:pointer;font-size:13px">刷新本页</button>'
        : '<button id="owb-upd-doc" style="border:0;background:none;color:#2563eb;cursor:pointer;font-size:13px;padding:8px 0">查看完整使用手册 ↗</button>'+
          '<button id="owb-upd-ok" style="border:0;background:#2563eb;color:#fff;border-radius:7px;padding:8px 22px;cursor:pointer;font-size:13px;font-weight:600">我知道了</button>';
      box.innerHTML=
        '<div style="padding:18px 20px 8px;position:relative">'+
          '<div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding-right:22px">'+
            '<span style="font-weight:700;font-size:16px;color:#111827">运维日报工作台 · '+(opt.remote?'发现新版本':'更新说明')+'</span>'+
            '<span style="background:#e0e7ff;color:#4338ca;border-radius:10px;padding:1px 9px;font-size:11px;font-weight:700">v'+esc(active)+(opt.remote?' 最新':' 已安装')+'</span>'+
            (e.date?'<span style="color:#9ca3af;font-size:12px">'+esc(e.date)+'</span>':'')+
          '</div>'+
          '<div style="color:#6b7280;margin-top:7px;padding-right:18px">'+esc(e.summary||'')+'</div>'+
          (opt.remote?'<div style="margin-top:7px;font-size:12px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:7px;padding:7px 10px">'+
            '当前 v'+esc(VER)+' → 最新 v'+esc(opt.remote)+'。点「前往更新」在篡改猴打开安装页，点「更新 / 重新安装」后本页会自动刷新；若没刷新再点「刷新本页」。'+
            '</div>':'')+
          '<button id="owb-upd-x" title="关闭" style="position:absolute;right:12px;top:14px;border:0;background:none;font-size:20px;color:#9ca3af;cursor:pointer;line-height:1">×</button>'+
        '</div>'+
        '<div style="display:flex;gap:20px;padding:0 20px;border-bottom:1px solid #f3f4f6;overflow-x:auto">'+tabs+'</div>'+
        '<div style="padding:4px 20px 12px">'+items+'</div>'+
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 20px 18px;border-top:1px solid #f3f4f6">'+foot+'</div>';
      bindBox();
    }
    function bindBox(){
      var ts=box.querySelectorAll('.owb-upd-tab');
      for(var i=0;i<ts.length;i++){
        ts[i].onclick=function(){ active=this.getAttribute('data-v'); render(); };
      }
      var ds=box.querySelectorAll('.owb-upd-doc');
      for(var j=0;j<ds.length;j++){ ds[j].onclick=function(){ openUpdatePage(opt.installUrl); }; }
      var x=document.getElementById('owb-upd-x');
      if(x) x.onclick=function(){ if(opt.remote) storeSet(KEY_UPDATE_IGNORE,opt.remote); closeUpdatePopup(); };
      var later=document.getElementById('owb-upd-later');
      if(later) later.onclick=function(){ storeSet(KEY_UPDATE_IGNORE,opt.remote); storeSet(KEY_UPDATE_PENDING,0); closeUpdatePopup(); };
      var go=document.getElementById('owb-upd-go');
      if(go) go.onclick=function(){ storeSet(KEY_UPDATE_PENDING,Date.now()); startInstallWatch(); if(!openUpdatePage(opt.installUrl)) toast('请到篡改猴管理页手动更新本脚本'); };
      var reload=document.getElementById('owb-upd-reload');
      if(reload) reload.onclick=function(){ try{ location.reload(); }catch(e){} };
      var ok=document.getElementById('owb-upd-ok');
      if(ok) ok.onclick=function(){ closeUpdatePopup(); };
      var doc=document.getElementById('owb-upd-doc');
      if(doc) doc.onclick=function(){ openUpdatePage(opt.installUrl); };
    }
    document.body.appendChild(box);
    render();
  }
  function showUpdatePopup(remote, url, logs){
    var v=String(remote||'');
    var vs=[];
    if(logs){
      for(var k in logs){ if(!Object.prototype.hasOwnProperty.call(logs,k)) continue;
        if(verGreater(k,VER) && !verGreater(k,v)) vs.push(k);
      }
      vs.sort(function(a,b){ return verGreater(a,b)?1:(verGreater(b,a)?-1:0); });
    }
    if(!vs.length) vs=[v];
    if(vs[vs.length-1]!==v) vs.push(v);
    showChangelogModal(vs, logs||{}, {remote:v, installUrl:url||updateSourceUrl()});
  }
  /* 点过「前往更新」后，盯住共享的「已安装版本」：新版在任意标签页加载后都会写 KEY_LAST_VER，
     这里一旦发现本机装的版本比当前页新，就自动刷新本页，不用再手动点「刷新本页」。 */
  function startInstallWatch(){
    if(INSTALL_WATCH_T) clearInterval(INSTALL_WATCH_T);
    INSTALL_WATCH_UNTIL=Date.now()+30*60*1000;
    INSTALL_WATCH_T=setInterval(function(){
      if(Date.now()>INSTALL_WATCH_UNTIL){ clearInterval(INSTALL_WATCH_T); INSTALL_WATCH_T=0; return; }
      var installed=storeGet(KEY_LAST_VER,'');
      if(!installed || !verGreater(installed,VER)) return;
      /* 两种情况都自动刷新：
         1) 点过「前往更新」——等安装页/新版任意页面写入新版本号；
         2) 直接在篡改猴面板更新——本页开着期间共享版本号被别的页面改写。 */
      var pending=storeGet(KEY_UPDATE_PENDING,0);
      var changedHere=BASE_INSTALLED_VER && verGreater(installed,BASE_INSTALLED_VER);
      if(!pending && !changedHere) return;
      storeSet(KEY_UPDATE_PENDING,0);
      clearInterval(INSTALL_WATCH_T); INSTALL_WATCH_T=0;
      toast('已检测到新版 v'+installed+'，正在刷新本页…');
      setTimeout(function(){ try{ location.reload(); }catch(e){} }, 400);
    },1000);
  }
  function checkUpdate(force){
    var list=updateSourceCandidates();
    if(!list.length){ if(force) toast('没有可用的更新来源地址，请用油猴菜单「设置更新检查地址」填一个'); return; }
    if(!force){
      if(Date.now()-LAST_UPDATE_CHECK<UPDATE_TTL) return;
      /* 「忽略此版本」的记录一旦不高于当前版本就作废：
         以前点了「稍后」的电脑，装上新版后记录正好等于本地版本，会把自己永久锁死。 */
      try{
        var ig0=storeGet(KEY_UPDATE_IGNORE,'');
        if(ig0 && !verGreater(ig0,VER)) storeSet(KEY_UPDATE_IGNORE,'');
      }catch(e){}
    }
    LAST_UPDATE_CHECK=Date.now();
    /* 多路并发：任何一路拿到更高版本就弹窗；谁最高用谁的。
       CDN 分支缓存可能还是旧版本，所以不能「第一个能连上就当结论」。 */
    var best={version:'',logs:null,url:''}, done=0, finished=false, n=list.length;
    function settle(){
      if(finished) return; finished=true;
      var ig=''; try{ ig=storeGet(KEY_UPDATE_IGNORE,''); }catch(e){}
      if(best.version && verGreater(best.version,VER) && ig!==best.version){
        /* 「前往更新」要打开脚本安装页：如果命中的是 GitHub API 通道，
           就换成托管安装地址，别把人带到接口 JSON 上去 */
        var iu=isApiSource(best.url)?updateSourceUrl():best.url;
        showUpdatePopup(best.version,iu,best.logs);
        return;
      }
      if(force){
        toast(best.version?('已是最新版本 v'+VER):('更新检查失败：'+n+' 个地址都连不上，请稍后再试'));
        return;
      }
      if(!best.version){
        /* 全部失败：60 秒后再试一次，不用等下一个 5 分钟 */
        setTimeout(function(){ LAST_UPDATE_CHECK=0; try{ checkUpdate(false); }catch(e){} }, 60000);
      }
    }
    for(var i=0;i<n;i++){
      (function(u){
        readRemoteVersion(u,function(info){
          done++;
          if(info && info.version && (!best.version || verGreater(info.version,best.version))){
            best.version=info.version; best.logs=info.logs; best.url=u;
          }
          if(best.version && verGreater(best.version,VER)){ settle(); return; }
          if(done>=n) settle();
        });
      })(list[i]);
    }
    /* 兜底：最慢的请求也不让检查悬着 */
    setTimeout(settle, 8000);
  }
  /* 脚本刚更新完：本地版本号变了就弹「更新说明」，不走网络，装完马上能看到改了什么 */
  function checkInstalledUpdate(){
    try{
      /* 弹窗凭据单独存：KEY_LAST_VER 在任何页面（含本机安装页）都会被写，
         若用它判断「是否弹更新说明」，刷新后会因为已是同一版本而不再弹。 */
      var last=storeGet(KEY_POPUP_VER,'');
      storeSet(KEY_POPUP_VER,VER);
      if(!last || !verGreater(VER,last)) return;
      var vs=versionListBetween(last,VER);
      if(vs.length) showChangelogModal(vs, CHANGELOGS, {installUrl:updateSourceUrl()});
    }catch(e){}
  }

  /* ============ 工具 ============ */
  function $(id, root){ return (root||document).getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  }); }
  function todayStr(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function nowTime(){ var d=new Date(); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
  function num(v){ var n=parseFloat(v); return isNaN(n)?0:n; }
  function fmtHours(h){ h=num(h); return (Math.round(h*10)/10).toFixed(1); }
  function uid(){ return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }

  /* ============ 门户完整运行状态 ============
     门户「运行记录」的状态下拉有 9 种；以前只归成成功/运行中/待运行/失败四类，
     已停止、停止中、已终止、加载中、丢失结果都被吞掉了。这里保留原始状态分布。 */
  var RUN_STATUSES=['运行中','待运行','运行失败','已停止','已完成','停止中','已终止','加载中','丢失结果'];
  /* 接口 rpaStatus 与门户下拉顺序一致：1 运行中 / 2 待运行 / 3 运行失败 / 4 已停止 /
     5 已完成 / 6 停止中 / 7 已终止 / 8 加载中 / 9 丢失结果 */
  var RPA_STATUS={1:'运行中',2:'待运行',3:'运行失败',4:'已停止',5:'已完成',6:'停止中',7:'已终止',8:'加载中',9:'丢失结果'};
  function matchRunStatus(t){
    var x=String(t==null?'':t);
    for(var i=0;i<RUN_STATUSES.length;i++) if(x.indexOf(RUN_STATUSES[i])>=0) return RUN_STATUSES[i];
    if(/已结束|完成|成功/.test(x)) return '已完成';
    if(/失败|异常|错误|超时/.test(x)) return '运行失败';
    if(/排队|等待|未运行/.test(x)) return '待运行';
    if(/执行中|取数中|入库中|同步中/.test(x)) return '运行中';
    return '';
  }
  /* 从接口记录里取门户原始状态：优先字符串字段，其次 rpaStatus 数值 */
  function rawRunStatus(r){
    if(!r) return '';
    var keys=Object.keys(r);
    for(var i=0;i<keys.length;i++){
      var k=keys[i], v=r[k];
      if(typeof v!=='string' || !v) continue;
      if(!/status|state|name|desc|text/i.test(k)) continue;
      var m=matchRunStatus(v);
      if(m) return m;
    }
    return RPA_STATUS[Number(r.rpaStatus)]||'';
  }
  function statusColor(st){
    if(st==='已完成'||st==='成功') return '#10b981';
    if(st==='运行中'||st==='加载中') return st==='加载中'?'#8b5cf6':'#3b82f6';
    if(st==='运行失败'||st==='已终止'||st==='丢失结果') return '#f43f5e';
    if(st==='已停止'||st==='停止中') return '#f59e0b';
    return '#64748b';
  }

  /* ============ 状态判定（按列，不按整行） ============ */
  /* 单列状态：失败优先于成功（“失败后重试成功”“部分成功”都按失败算），避免把故障当成功漏掉 */
  function colKind(t){
    t=String(t==null?'':t).trim();
    if(!t) return 'empty';
    if(/失败|异常|超时|中断|报错|错误|终止|拒绝|部分成功|部分失败|丢失结果/.test(t)) return 'fail';
    /* 先排「未完成/未成功」，否则会被下面的「完成」误判成成功 */
    if(/未完成|未成功|未入库|未执行|待运行|等待|未开始|排队|未运行|待入库|已停止|停止中/.test(t)) return 'pend';
    if(/成功|已完成|完成|已入库|已同步|已更新|已结束/.test(t)) return 'ok';
    if(/运行中|取数中|执行中|进行中|入库中|同步中|排队中|处理中|加载中/.test(t)) return 'run';
    return 'other';
  }
  /* 两列合判：任一列失败=失败；两列都成功才算成功；一列成功一列未出结果=运行中 */
  function judgeCols(ftxt, stxt){
    /* 门户新增的几个终态不能因为「入库成功」就被算成运行中 */
    var raw=matchRunStatus(ftxt);
    if(raw==='丢失结果'||raw==='已终止') return {st:'failed', f:'fail', s:colKind(stxt), failCols:['运行状态']};
    if(raw==='已停止'||raw==='停止中') return {st:'pending', f:'pend', s:colKind(stxt), failCols:[]};
    if(raw==='加载中') return {st:'running', f:'run', s:colKind(stxt), failCols:[]};
    var f=colKind(ftxt), s=colKind(stxt), fc=[];
    if(f==='fail') fc.push('取数执行');
    if(s==='fail') fc.push('数据入库');
    if(fc.length) return { st:'failed', f:f, s:s, failCols:fc };
    if(f==='run'||s==='run') return { st:'running', f:f, s:s, failCols:[] };
    if(f==='ok'&&s==='ok') return { st:'success', f:f, s:s, failCols:[] };
    if(f==='ok'||s==='ok') return { st:'running', f:f, s:s, failCols:[] };
    if(f==='pend'||s==='pend') return { st:'pending', f:f, s:s, failCols:[] };
    if(f==='empty'&&s==='empty') return { st:'pending', f:f, s:s, failCols:[] };
    return { st:'other', f:f, s:s, failCols:[] };
  }

  /* 登记记录的状态语义：已处理/已完成=已解决；待处理/处理中/待客户反馈=未解决 */
  function stResolved(s){ return s==='已处理'||s==='已完成'; }
  function statusOptions(cur){
    return ['处理中','待处理','待客户反馈','已处理','已完成','未开始','阻塞暂停'].map(function(v){
      return '<option'+(v===cur?' selected':'')+'>'+v+'</option>';
    }).join('');
  }
  /* 运维任务三类：以「计划管理」里的页签为准（jobType 1=日常 2=回溯 3=实时），计划名只做兜底 */
  var TASK_TYPES=['日常任务','实时任务','回溯任务'];
  function jobTypeToTaskType(jt){
    jt=Number(jt);
    return jt===1?'日常任务':(jt===2?'回溯任务':(jt===3?'实时任务':''));
  }
  function detectTaskType(r){
    if(!r) return '日常任务';
    if(r.planType && TASK_TYPES.indexOf(r.planType)>=0) return r.planType;
    var jt=jobTypeToTaskType(r.jobType); if(jt) return jt;
    /* 没拿到计划分类时的兜底：仍按计划名猜，接口恢复后会被覆盖 */
    var s=[r.taskName||'', r.name||'', r.content||''].join(' ');
    if(/回溯|补数/.test(s)) return '回溯任务';
    if(/实时|即时/.test(s)) return '实时任务';
    return '日常任务';
  }
  function taskTypeOf(r){
    if(!r) return '日常任务';
    if(TASK_TYPES.indexOf(r.taskType)>=0) return r.taskType;
    return detectTaskType(r);
  }
  function taskTypeShort(t){ return t?String(t).replace('任务',''):'日常'; }
  function taskTypeBadge(t){
    t=taskTypeOf({taskType:t});
    return '<span class="owb-badge owb-tt owb-tt-'+t+'">'+esc(taskTypeShort(t))+'</span>';
  }
  function taskTypeBreak(st){
    if(!st||!st.tt) return '';
    return TASK_TYPES.map(function(t){return taskTypeShort(t)+' '+st.tt[t];}).join(' · ');
  }
  /* 登记列表的「真实分类」：按条件过滤列表（不改动原始记录；工时/日报仍按所选日期全量统计） */
  function filterRecords(list){
    var f=state.recFilter||'';
    if(!f) return list;
    return (list||[]).filter(function(r){
      var st=r.status||'处理中';
      if(f==='done') return stResolved(st);
      if(f==='open') return !stResolved(st);
      if(f==='ticket') return r.kind==='ticket';
      if(f==='ops') return r.kind!=='ticket';
      if(f.indexOf('tt:')===0) return r.kind!=='ticket' && taskTypeOf(r)===f.slice(3);
      if(f.indexOf('st:')===0) return f.slice(3)==='其他' ? !/^(待处理|处理中|待客户反馈)$/.test(st) && !stResolved(st) : st===f.slice(3);
      return true;
    });
  }
  /* 分类按钮：数量为 0 的类别不显示（「全部」永远显示） */
  function filterChip(key,label,n,cls){
    if(!n && key!=='') return '';
    var on=(state.recFilter||'')===key;
    return '<button class="owb-fchip '+(cls||'')+(on?' on':'')+'" data-filter="'+esc(key)+'" title="'+esc(label+' '+n+' 条')+'">'+label+' <b>'+n+'</b></button>';
  }

  /* 记录统计：已解决 / 未解决（含待处理、处理中、待客户反馈），只算当前门户；
     传 list 时按传入的记录算（日历切到某天时只统计那天） */
  function recStats(list){
    var s={total:0,done:0,open:0,wait:0,doing:0,client:0,other:0,tk:0,tkDone:0,ops:0,opsDone:0,
           tt:{'日常任务':0,'实时任务':0,'回溯任务':0}};
    (list||scopedRecords()).forEach(function(r){
      s.total++;
      var isTk=(r.kind==='ticket');
      if(isTk) s.tk++; else { s.ops++; s.tt[taskTypeOf(r)]++; }
      var st=r.status||'处理中';
      if(stResolved(st)){ s.done++; if(isTk) s.tkDone++; else s.opsDone++; return; }
      s.open++;
      if(st==='待处理') s.wait++;
      else if(st==='处理中') s.doing++;
      else if(st==='待客户反馈') s.client++;
      else s.other++;
    });
    return s;
  }
  function openBreakTxt(s){
    var a=[];
    if(s.wait) a.push('待处理 '+s.wait);
    if(s.doing) a.push('处理中 '+s.doing);
    if(s.client) a.push('待客户反馈 '+s.client);
    if(s.other) a.push('其他 '+s.other);
    return a.join(' · ');
  }

  /* ============ 具体报错（连接器 / 失败原因） ============ */
  /* 把门户浮层里那段「连接器：xxx  失败原因：xxx」整理成一行 */
  function parseErrTxt(t){
    t=String(t==null?'':t).replace(/\u00a0/g,' ').replace(/[\t ]+/g,' ').replace(/\s*\n\s*/g,' ').trim();
    if(!t) return '';
    var conn='', why='';
    /* 连接器只取「失败原因 / 错误原因」之前那段，避免把原因也吞进连接器 */
    var cut=t.search(/失败原因|错误原因|异常原因/);
    var head=cut>=0?t.slice(0,cut):t;
    var m1=/连接器[：:]\s*([^；;\n]+)/.exec(head);
    if(m1) conn=m1[1].trim();
    var m2=/失败原因[：:]\s*([\s\S]+)$/.exec(t) || /错误原因[：:]\s*([\s\S]+)$/.exec(t) || /异常原因[：:]\s*([\s\S]+)$/.exec(t);
    if(m2) why=m2[1].trim();
    if(why) why=why.replace(/^[-—·\s]+/,'').slice(0,200);
    var out=[];
    if(conn) out.push('连接器：'+conn);
    if(why) out.push('失败原因：'+why);
    if(out.length) return out.join('；');
    if(/失败原因|错误原因|异常原因/.test(t)) return t.slice(0,200);
    return '';
  }

  /* 行内就能拿到的报错：title / data-original-title / aria-label / 隐藏小字 */
  function rowErrFromDom(rowEl){
    if(!rowEl || !rowEl.querySelectorAll) return '';
    var els=rowEl.querySelectorAll('[title],[data-original-title],[aria-label]');
    for(var i=0;i<els.length && i<80;i++){
      var a=els[i];
      var cands=[a.getAttribute('title'), a.getAttribute('data-original-title'), a.getAttribute('aria-label')];
      for(var c=0;c<cands.length;c++){
        if(cands[c] && /失败原因|错误原因|异常原因/.test(cands[c])){
          var p=parseErrTxt(cands[c]); if(p) return p;
        }
      }
    }
    var all=rowEl.querySelectorAll('span,div,p,em,i');
    for(var j=0;j<all.length && j<120;j++){
      var el=all[j];
      if(el.children.length) continue;
      var txt=(el.textContent||'').trim();
      if(txt.length>8 && /失败原因|错误原因|异常原因/.test(txt)){ var q=parseErrTxt(txt); if(q) return q; }
    }
    return '';
  }

  /* 页面上所有可访问的文档（主文档 + 同源 iframe） */
  function allDocs(){
    var docs=[document];
    try{
      var ifs=document.querySelectorAll('iframe');
      for(var i=0;i<ifs.length;i++){
        try{ var dd=ifs[i].contentDocument; if(dd && dd.querySelectorAll) docs.push(dd); }catch(e){}
      }
    }catch(e){}
    return docs;
  }

  /* 全页静态扫描：含「连接器 / 失败原因」的文本（**包括 display:none 的预渲染 popper**） */
  function collectErrTexts(){
    var docs=allDocs(), out=[], seen={};
    function push(txt, raw, el){
      var p=parseErrTxt(txt);
      if(!p) return;
      var k=p.slice(0,80);
      if(seen[k]) return;
      seen[k]=1;
      out.push({txt:p, raw:String(raw||''), el:el});
    }
    /* 1) 先扫浮层/报错类容器（含隐藏的预渲染 popper），命中率高、开销小 */
    for(var di=0; di<docs.length; di++){
      var d=docs[di];
      try{
        var quick='[class*="popper"],[class*="tooltip"],[class*="popover"],[role="tooltip"],'+
                  '[class*="error"],[class*="fail"],[class*="reason"],[class*="message"],[class*="alert"]';
        var qels=d.querySelectorAll(quick);
        for(var qi=0; qi<qels.length && qi<600; qi++){
          var qt=(qels[qi].textContent||'').trim();
          if(qt && qt.length<=800 && /失败原因|错误原因|异常原因|连接器/.test(qt)) push(qt, qt, qels[qi]);
        }
      }catch(e){}
    }
    /* 2) 上面没命中才全量兜底扫（门户用了自己的 class 名时才会走到） */
    if(!out.length){
      for(var dj=0; dj<docs.length; dj++){
        var d1=docs[dj];
        try{
          var all=d1.querySelectorAll('body *');
          for(var i=0;i<all.length && i<6000;i++){
            var el=all[i];
            if(el.id==='owb-root') continue;
            var t='';
            try{ t=(el.textContent||'').trim(); }catch(e){ continue; }
            if(!t || t.length<6 || t.length>800) continue;
            if(!/失败原因|错误原因|异常原因|连接器/.test(t)) continue;
            /* 只取最内层，外层容器会重复 */
            var fc=el.firstElementChild;
            if(fc && (fc.textContent||'').trim().length===t.length) continue;
            push(t, t, el);
          }
        }catch(e){}
      }
    }
    /* 3) 属性上的报错（title / aria-label / data-*），很便宜，始终扫 */
    for(var dk=0; dk<docs.length; dk++){
      var d2=docs[dk];
      try{
        var attrs=d2.querySelectorAll('[title],[aria-label],[data-original-title],[data-content]');
        for(var j=0;j<attrs.length && j<1200;j++){
          var a=attrs[j];
          var vs=[a.getAttribute('title'),a.getAttribute('aria-label'),a.getAttribute('data-original-title'),a.getAttribute('data-content')];
          for(var v=0;v<vs.length;v++){
            if(!vs[v] || !/失败原因|错误原因|异常原因|连接器/.test(vs[v])) continue;
            push(vs[v], vs[v], a);
          }
        }
      }catch(e){}
    }
    return out;
  }

  /* 页面上可见的浮层（Element/Ant 的 tooltip、popper、popover）；includeHidden 时连隐藏的也返回 */
  function popperList(doc, includeHidden){
    var out=[];
    if(!doc || !doc.querySelectorAll) return out;
    var sels=['.el-popper','.el-tooltip__popper','.ant-tooltip','.ant-popover','[role="tooltip"]','[class*="popper"]','[class*="tooltip"]','[class*="popover"]'];
    var seen=[];
    for(var s=0;s<sels.length;s++){
      var els;
      try{ els=doc.querySelectorAll(sels[s]); }catch(e){ continue; }
      for(var i=0;i<els.length;i++){
        var el=els[i];
        if(seen.indexOf(el)>=0) continue;
        seen.push(el);
        var t=(el.innerText||el.textContent||'').trim();
        if(!t || !/失败原因|错误原因|异常原因|连接器/.test(t)) continue;
        var r; try{ r=el.getBoundingClientRect(); }catch(e){ r=null; }
        if(!includeHidden && (!r || r.width<20 || r.height<12)) continue;
        out.push({el:el, rect:r, text:t});
      }
    }
    return out;
  }

  function fireHover(el, doc, types){
    var win=(doc&&doc.defaultView)||window;
    for(var i=0;i<types.length;i++){
      try{ el.dispatchEvent(new win.MouseEvent(types[i],{bubbles:true,cancelable:true,view:win,clientX:1,clientY:1})); }catch(e){}
    }
  }

  /* 翻页后旧 <tr> 已脱离文档：按任务名回当前页再找一次 */
  function findRowEl(row){
    var docs=[document];
    try{
      var ifs=document.querySelectorAll('iframe');
      for(var i=0;i<ifs.length;i++){ try{ var dd=ifs[i].contentDocument; if(dd) docs.push(dd); }catch(e){} }
    }catch(e){}
    var nm=row.name||'', sp=row.shop||'';
    for(var di=0;di<docs.length;di++){
      var trs; try{ trs=docs[di].querySelectorAll('tr'); }catch(e){ continue; }
      for(var t=0;t<trs.length;t++){
        var txt=(trs[t].innerText||'').trim();
        if(nm && txt.indexOf(nm)>=0 && (!sp || txt.indexOf(sp)>=0)) return trs[t];
      }
    }
    return null;
  }

  /* 从全页文本池里给某行找一条（先按计划名、再按店铺） */
  function pickErrFromPool(row, pool, used){
    var nm=String(row.name||''), sp=String(row.shop||'');
    var i;
    if(nm.length>3){
      for(i=0;i<pool.length;i++){ if(!used[i] && pool[i].raw.indexOf(nm)>=0) return i; }
    }
    if(sp.length>2 && sp!==nm){
      for(i=0;i<pool.length;i++){ if(!used[i] && pool[i].raw.indexOf(sp)>=0) return i; }
    }
    return -1;
  }

  /* 悬停抓：逐个 hover 行内可疑元素（状态文字/数字角标），每次等 260ms 看浮层 */
  function hoverGrab(row, el, done){
    var doc=el.ownerDocument||document;
    /* 记住悬停前已有的浮层，优先认「这次悬停新冒出来的」，避免拿到上一行的报错 */
    var before=[];
    try{
      var docs0=allDocs();
      for(var d0=0;d0<docs0.length;d0++){
        var ps0=popperList(docs0[d0], true);
        for(var p0=0;p0<ps0.length;p0++) before.push(ps0[p0].el);
      }
    }catch(e){}
    var targets=[el];
    try{
      var inner=el.querySelectorAll('td,span,button,i,a,em');
      for(var k=0;k<inner.length && targets.length<10;k++){
        var t0=(inner[k].innerText||inner[k].textContent||'').trim();
        if(!t0) continue;
        if(/失败|异常|错误|详情|重试|^\d{1,3}$|^[（(]\d+[)）]$/.test(t0)) targets.push(inner[k]);
      }
    }catch(e){}
    var hit='';
    function grab(){
      var fresh=[], vis=[], docs=allDocs();
      for(var d=0; d<docs.length; d++){
        var ps=popperList(docs[d], true);
        for(var p=0;p<ps.length;p++){
          if(before.indexOf(ps[p].el)<0) fresh.push(ps[p]);
          else if(ps[p].rect && ps[p].rect.width) vis.push(ps[p]);
        }
      }
      var list=fresh.length?fresh:vis;
      if(!list.length) return;
      var rr=null; try{ rr=el.getBoundingClientRect(); }catch(e){ rr=null; }
      if(rr && rr.width){
        list.sort(function(a,b){
          function dist(x){
            var pr=x.rect; if(!pr || !pr.width) return 1e9;
            var dx=(pr.left+pr.width/2)-(rr.left+rr.width/2);
            var dy=(pr.top+pr.height/2)-(rr.top+rr.height/2);
            return dx*dx+dy*dy;
          }
          return dist(a)-dist(b);
        });
      }
      for(var q=0;q<list.length;q++){
        var t=parseErrTxt(list[q].text);
        if(t){ hit=t; return; }
      }
    }
    var tries=0, t0=Date.now();
    (function poke(){
      var idx=Math.min(tries, targets.length-1);
      fireHover(targets[idx], doc, ['pointerover','mouseover','mouseenter','mousemove']);
      tries++;
      setTimeout(function(){
        grab();
        if(hit || tries>=targets.length || Date.now()-t0>3200){
          for(var b=0;b<targets.length;b++) fireHover(targets[b], doc, ['pointerout','mouseout','mouseleave']);
          done(hit);
          return;
        }
        poke();
      }, 260);
    })();
  }

  /* 点击抓：悬停也拿不到时，点一下「失败 / 数字角标」看弹出的抽屉或浮层，读完立即关掉 */
  function clickGrab(row, el, done){
    var doc=el.ownerDocument||document;
    var cands=[];
    try{
      var all=el.querySelectorAll('span,em,i,a,td');
      for(var i=0;i<all.length && cands.length<4;i++){
        var tag=(all[i].tagName||'').toLowerCase();
        if(tag==='a' && !/失败|详情/.test(all[i].innerText||'')) continue;
        var t=(all[i].innerText||all[i].textContent||'').trim();
        if(!t || t.length>12) continue;
        if(/运行失败|失败|详情|^\d{1,3}$|^[（(]\d+[)）]$/.test(t)) cands.push(all[i]);
      }
    }catch(e){}
    if(!cands.length){ done(''); return; }
    var hit='', k=0;
    function closeAll(){
      var docs=allDocs();
      for(var d=0;d<docs.length;d++){
        try{
          var x=docs[d].querySelector('.el-dialog__headerbtn,.el-drawer__close-btn,.ant-modal-close,.ant-drawer-close,[aria-label="关闭"],[aria-label="Close"]');
          if(x){ x.click(); continue; }
        }catch(e){}
      }
      try{ document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',keyCode:27,bubbles:true})); }catch(e){}
    }
    function finish(){
      closeAll();
      setTimeout(function(){ done(hit); }, 120);
    }
    function tryNext(){
      if(k>=cands.length){ finish(); return; }
      var c=cands[k++];
      try{ c.click(); }catch(e){}
      setTimeout(function(){
        var docs=allDocs(), d;
        for(d=0; d<docs.length && !hit; d++){
          var box=null;
          try{ box=docs[d].querySelector('.el-dialog,.el-drawer,.ant-modal,.ant-drawer,[role="dialog"],[class*="dialog"],[class*="drawer"],[class*="modal"]'); }catch(e){}
          if(box){
            var t=parseErrTxt(box.textContent||'');
            if(t){ hit=t; }
          }
        }
        if(!hit){
          for(d=0; d<docs.length && !hit; d++){
            var ps=popperList(docs[d], true);
            for(var p=0;p<ps.length;p++){ var t2=parseErrTxt(ps[p].text); if(t2){ hit=t2; break; } }
          }
        }
        if(hit){ finish(); return; }
        tryNext();
      }, 520);
    }
    tryNext();
  }

  /* 给失败行补「具体报错」：
     ① 行内属性/隐藏文案 ② 全页文本池（含隐藏的预渲染 tooltip）
     ③ 悬停浮层 ④ 点击抽屉/弹层（读完自动关闭） */
  var ERR_TRY={};
  function enrichErrors(rows, cb, maxN){
    var need=[];
    (rows||[]).forEach(function(r){
      if(!r || !(r.tk||r.key) || r.err) return;
      if(!rowFailCols(r).length) return;
      var t=ERR_TRY[r.tk||r.key]||0;
      if(Date.now()-t<5*60*1000) return;
      need.push(r);
    });
    need=need.slice(0, maxN||8);
    if(!need.length){ if(cb) cb(); return; }

    var pool=[], used={};
    try{ pool=collectErrTexts(); }catch(e){ pool=[]; }

    /* 第一轮：完全不动页面，能拿到就先拿 */
    need.forEach(function(row){
      var el=row.el;
      if(el && el.isConnected){
        var t0=rowErrFromDom(el);
        if(t0){ row.err=t0; return; }
      }
      var idx=pickErrFromPool(row, pool, used);
      if(idx>=0){ row.err=pool[idx].txt; used[idx]=1; }
    });

    /* 池子里条数和失败行数正好相等、且文本里都没带计划名 → 按顺序配对（预渲染 popper 通常与行同序） */
    if(pool.length===need.length && need.length){
      var named=false;
      for(var z=0;z<pool.length && !named;z++){
        for(var z2=0;z2<need.length;z2++){
          if(need[z2].name && pool[z].raw.indexOf(need[z2].name)>=0){ named=true; break; }
        }
      }
      if(!named){
        need.forEach(function(r,i2){ if(!r.err){ r.err=pool[i2].txt; used[i2]=1; } });
      }
    }

    /* 接口直读的行没有页面 DOM，也不该去 hover/点击你的表格——
       改走门户自己的「运行详情 → 运行结果」接口，按天把失败原因读出来 */
    var apiRows=need.filter(function(r){ return !r.err && r.api && r.jobUuid; });
    var todo=need.filter(function(r){ return !r.err && !r.api; });
    function afterApi(){
      if(!apiRows.length){ wrap(); return; }
      var chain=Promise.resolve();
      apiRows.forEach(function(row){
        chain=chain.then(function(){
          return jobErrDetail(row).then(function(txt){ if(txt) row.err=txt; });
        });
      });
      chain.then(function(){ wrap(); },function(){ wrap(); });
    }
    function wrap(){
      /* 还有没抓到的：把池子里没用过的按顺序补（数量对得上时基本能配上） */
      var left=todo.filter(function(r){ return !r.err; });
      var rest=[];
      for(var k=0;k<pool.length;k++){ if(!used[k]) rest.push(pool[k]); }
      if(left.length && rest.length===left.length){
        for(var q=0;q<left.length;q++) left[q].err=rest[q].txt;
      }
      if(cb) cb();
    }
    if(!todo.length){ afterApi(); return; }

    var i=0;
    function step(){
      if(i>=todo.length){ afterApi(); return; }
      var row=todo[i++];
      var el=row.el;
      if(!el || !el.isConnected) el=findRowEl(row);
      if(!el || !el.isConnected){ setTimeout(step, 0); return; }
      row.el=el;
      ERR_TRY[row.tk||row.key]=Date.now();
      hoverGrab(row, el, function(txt){
        if(txt){ row.err=txt; setTimeout(step, 60); return; }
        clickGrab(row, el, function(txt2){
          if(txt2) row.err=txt2;
          setTimeout(step, 60);
        });
      });
    }
    step();
  }

  /* 老登记没存 jobUuid：按计划名去过去几天的运行记录里找回来 */
  function findJobUuidByName(name, days){
    name=String(name||'').trim();
    if(!name || !days.length) return Promise.resolve('');
    var tok=jobCtx().tok;
    if(!tok) return Promise.resolve('');
    var org=(location.origin && location.origin!=='null')?location.origin:'https://dep.ai-indeed.com';
    var H={'Content-Type':'application/json','auth_token':'Bearer '+tok};
    var chain=Promise.reject(new Error(''));
    days.forEach(function(day){
      chain=chain.catch(function(){
        return pageFetch(org+'/frameWorkPortal/opt/qymall/1.0.0/job/record/new',{method:'POST',credentials:'include',headers:H,
          body:JSON.stringify({pageNo:1,pageSize:100,industryProducts:'1',dateTime:day})})
          .then(function(r){ return r.json(); })
          .then(function(j){
            var rs=((j&&j.bizData)||{}).records||[], hit=null;
            for(var i=0;i<rs.length;i++){ if(rs[i].jobName===name){ hit=rs[i]; break; } }
            if(!hit){ for(var k=0;k<rs.length;k++){ if(String(rs[k].jobName||'').indexOf(name)>=0 || name.indexOf(String(rs[k].jobName||''))>=0){ hit=rs[k]; break; } } }
            if(!hit || !hit.jobUuid) throw new Error('not found');
            return hit.jobUuid;
          });
      });
    });
    return chain.catch(function(){ return ''; });
  }
  function backDays(n, from){
    var out=[], base=from?new Date(from):new Date();
    for(var i=0;i<n;i++){ out.push(dayOf(base.getTime()-i*86400000)); }
    return out;
  }

  /* 给历史登记（当时没抓到报错、今天已不在运行记录列表里的）按 jobUuid 补一次报错 */
  var LAST_ERR_BACKFILL=0, ERR_BACKFILL_TTL=10*60*1000;
  function dayOf(ts){
    if(!ts) return '';
    try{ var d=new Date(ts); if(isNaN(d.getTime())) return ''; return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }catch(e){ return ''; }
  }
  function backfillErrDetails(cb){
    try{
      if(Date.now()-LAST_ERR_BACKFILL<ERR_BACKFILL_TTL){ if(cb) cb(); return; }
      LAST_ERR_BACKFILL=Date.now();
      var todo=(state.records||[]).filter(function(r){
        return r && r.auto && !r.err && inScope(r) && (r.jobUuid || r.taskName);
      }).slice(0,5);
      if(!todo.length){ if(cb) cb(); return; }
      var chain=Promise.resolve(), changed=false;
      todo.forEach(function(r){
        chain=chain.then(function(){
          var days=[];
          function add(d){ d=String(d||'').slice(0,10); if(d && days.indexOf(d)<0) days.push(d); }
          add(r.runDay); add(dayOf(r.createdAt)); add(dayOf(r.firstFailAt)); add(dayOf(r.lastFailAt)); add(todayStr());
          backDays(30).forEach(add);
          var start=String(r.lastFailAt||r.createdAt||'');
          function fetchErr(jid){
            if(!jid) return Promise.resolve('');
            return jobErrDetail({jobUuid:jid,start:start,days:days});
          }
          var p=r.jobUuid?fetchErr(r.jobUuid)
                 :findJobUuidByName(r.taskName,days).then(function(jid){ if(jid) r.jobUuid=jid; return fetchErr(jid); });
          return p.then(function(txt){ if(txt && r.err!==txt){ r.err=txt; changed=true; } });
        });
      });
      chain.then(function(){
        if(changed){ try{ storeSet(KEY_R,state.records); }catch(e){} try{ renderRecords(); renderWorklog(); }catch(e){} }
        if(cb) cb();
      },function(){ if(cb) cb(); });
      return;
    }catch(e){ if(cb) cb(); }
  }

  /* ============ 页面数据抓取 ============ */
  /* 兜底：页面没有明确「取数执行 / 数据入库」列名时，按每行后半段的状态文字识别 */
  function scrapeByRowText(docs){
    var res={ ok:false, total:0, success:0, running:0, pending:0, failed:0, rows:0,
              msg:'', diag:'', tenant:'', operator:'', mode:'rowtext', rowList:[], pageTotal:0, incomplete:false,
              statusBreak:{} };
    function tx2(el){ return (el && (el.innerText||el.textContent)||'').trim(); }

    var best=null, bestRows=0;
    for(var di=0; di<docs.length; di++){
      var trs=docs[di].querySelectorAll('tr');
      var picked=[];
      for(var i=0;i<trs.length;i++){
        var cells=trs[i].querySelectorAll('td');
        if(cells.length<3) continue;
        /* 只取第 4 列之后的内容，避开「计划名称 / 店铺」里的词（如“处理失败任务”） */
        var tail=[];
        for(var c=Math.min(3,cells.length-1); c<cells.length; c++) tail.push(tx2(cells[c]));
        var tailTxt=tail.join(' ');
        if(!/待运行|运行中|取数中|执行中|已完成|成功|失败|阻塞|暂停|待客户反馈|排队|等待/.test(tailTxt)) continue;
        picked.push({cells:cells, tail:tailTxt});
      }
      if(picked.length>bestRows){ bestRows=picked.length; best=picked; }
    }
    if(!best || !best.length) return res;

    var sc=0, rc=0, pc=0, fc=0, arr=[], br={};
    for(var k=0;k<best.length;k++){
      var t=best[k].tail, jd=judgeCols(t,t), st='other';
      var lb=matchRunStatus(t); if(lb) br[lb]=(br[lb]||0)+1;
      if(jd.st==='success'){ sc++; st='success'; }
      else if(jd.st==='running'){ rc++; st='running'; }
      else if(jd.st==='pending'){ pc++; st='pending'; }
      else if(jd.st==='failed'){ fc++; st='failed'; }
        var key='';
        for(var c2=0;c2<best[k].cells.length && c2<8;c2++) key+=tx2(best[k].cells[c2])+'|';
      var nm2=tx2(best[k].cells[0])||('第'+(k+1)+'行');
      var sp2=best[k].cells.length>1?tx2(best[k].cells[1]):'';
      /* 无列名时只有整行状态，两列填同一段文字并标 merged，监测按整体判断 */
      arr.push({key:key, st:st, name:nm2, shop:sp2, ftxt:t, stxt:t, label:lb, tk:nm2+'|'+sp2, merged:true});
    }

    var pt=pageTotalText();
    res.pageTotal=pt;
    res.rows=best.length;
    res.success=sc; res.running=rc; res.pending=pc;
    res.total=Math.max(pt||0, best.length);
    res.incomplete=(res.total>res.rows) || (!pt && res.rows>0 && !!findPageBtn('next'));
    res.failed=res.incomplete?fc:Math.max(0,res.total-sc-rc-pc);
    res.rowList=arr;
    res.statusBreak=br;
    res.ok=best.length>0;
    res.msg='按行状态识别到 '+best.length+' 条';
    var id=detectIdentity(docs);
    res.tenant=portalFromDom(docs) || id.tenant; res.operator=id.operator;
    return res;
  }

  // 从计划中心表格抓取运行统计：取数执行 / 数据入库 两列
  function scrapePage(){
    var out={ ok:false, total:0, success:0, running:0, pending:0, failed:0, rows:0, msg:'', diag:'', tenant:'', operator:'', statusBreak:{} };
    function tx(el){ return (el && (el.innerText||el.textContent)||'').trim(); }

    /* 1) 收集文档：主文档 + 所有可访问的 iframe 文档 */
    var docs=[document];
    try{
      var ifs=document.querySelectorAll('iframe');
      for(var i=0;i<ifs.length;i++){
        try{ var id=ifs[i].contentDocument; if(id && id.querySelectorAll) docs.push(id); }catch(e){}
      }
    }catch(e){}

    var target=null, iFetch=-1, iStore=-1, iName=-1, iShop=-1, doc=null, mode='';
    var seenHeads=[];

    /* 2) 优先：原生 <table> */
    for(var di=0; di<docs.length && !target; di++){
      var d=docs[di];
      var tables=d.querySelectorAll('table');
      for(var t=0;t<tables.length;t++){
        var tbl=tables[t];
        /* 优先 thead 里的表头；没有 thead 才用表格第一行（避免把 tbody 首行当表头，列错位） */
        var heads=tbl.querySelectorAll('thead th, thead td');
        if(!heads.length){
          try{
            if(tbl.tHead && tbl.tHead.rows.length) heads=tbl.tHead.rows[0].cells;
            else if(tbl.rows && tbl.rows.length) heads=tbl.rows[0].cells;
          }catch(e){}
        }
        var hs=[];
        for(var h=0;h<heads.length;h++) hs.push(tx(heads[h]));
        if(hs.length>2) seenHeads.push(hs.join('|'));
        var f=-1,s=-1,nmI=-1,shI=-1;
        for(var k=0;k<hs.length;k++){
          if(/取数执行|执行状态|取数状态/.test(hs[k])) f=k;
          if(/数据入库|入库状态|数据状态/.test(hs[k])) s=k;
          /* 计划名/店铺按表头定位：有的表格前面多一个展开/勾选列，写死第 0/1 列会取到空值 */
          if(nmI<0 && /计划名称|计划名|任务名称|流程名称|作业名称|采集计划/.test(hs[k])) nmI=k;
          if(shI<0 && /店铺|门店/.test(hs[k])) shI=k;
        }
        if(f>=0 && s>=0){ target=tbl; iFetch=f; iStore=s; iName=nmI; iShop=shI; doc=d; mode='table'; break; }
      }
    }

    /* 3) 兜底：div 表格（按表头文字定位列，再找同行与数据行） */
    if(!target){
      for(var di2=0; di2<docs.length && !target; di2++){
        var d2=docs[di2];
        var nodes=d2.querySelectorAll('div,span,th,td,li');
        var hf=null, hs2=null;
        for(var n=0;n<nodes.length;n++){
          var el=nodes[n];
          var s=tx(el);
          if(s.length>8) continue;
          if(!hf && /^取数执行$|^执行状态$|^取数状态$/.test(s)) hf=el;
          if(!hs2 && /^数据入库$|^入库状态$|^数据状态$/.test(s)) hs2=el;
        }
        if(hf && hs2){
          // 找到共同的行容器
          function rowOf(el){
            var cur=el;
            for(var up=0; up<5 && cur.parentElement; up++){
              if(cur.parentElement.children.length>=3) return cur;
              cur=cur.parentElement;
            }
            return cur;
          }
          var rf=rowOf(hf), rs=rowOf(hs2);
          if(rf && rs && rf.parentElement===rs.parentElement){
            var rowKids=Array.prototype.slice.call(rf.children);
            iFetch=rowKids.indexOf(hf)>=0?rowKids.indexOf(hf):indexOfDeep(rf,hf);
            iStore=rowKids.indexOf(hs2)>=0?rowKids.indexOf(hs2):indexOfDeep(rs,hs2);
            // 若因嵌套导致 index=-1，则按"含该文字的子元素"定位
            if(iFetch<0) iFetch=childIndexContaining(rf,'取数执行');
            if(iStore<0) iStore=childIndexContaining(rs,'数据入库');
            /* 表头行里顺便定位「计划/任务/流程」和「店铺」列（div 表格前面常有展开列） */
            try{
              var hdrKids=Array.prototype.slice.call(rf.children);
              for(var hk=0;hk<hdrKids.length;hk++){
                var ht=tx(hdrKids[hk]);
                if(!ht || ht.length>12) continue;
                if(iName<0 && /计划|任务|流程|作业|采集/.test(ht) && !/店铺|门店/.test(ht)) iName=hk;
                if(iShop<0 && /店铺|门店/.test(ht)) iShop=hk;
              }
            }catch(e){}
            target=rf.parentElement; doc=d2; mode='div';
          }
        }
      }
    }

    function indexOfDeep(parent, child){
      var kids=Array.prototype.slice.call(parent.children);
      for(var i=0;i<kids.length;i++){ if(kids[i]===child || kids[i].contains(child)) return i; }
      return -1;
    }
    function childIndexContaining(parent, kw){
      var kids=Array.prototype.slice.call(parent.children);
      for(var i=0;i<kids.length;i++){ if(tx(kids[i]).indexOf(kw)>=0) return i; }
      return -1;
    }

    if(!target){
      /* 兜底：不确定列位置时，按每行文字里出现的状态词识别 */
      var g=scrapeByRowText(docs);
      if(g.ok){ return g; }
      out.msg='未找到「取数执行 / 数据入库」列';
      /* 详细诊断：列出页面所有表格的表头，便于定位 */
      var diagLines=[];
      for(var di=0; di<docs.length && diagLines.length<4; di++){
        var dd0=docs[di];
        var tabs=dd0.querySelectorAll('table');
        for(var tt=0; tt<tabs.length && diagLines.length<4; tt++){
          var hs0=[];
          var hh=tabs[tt].querySelectorAll('thead th, thead td, tr:first-child th, tr:first-child td');
          for(var h2=0; h2<hh.length && h2<12; h2++) hs0.push(tx(hh[h2]));
          if(hs0.length) diagLines.push('表'+(tt+1)+'：'+hs0.join(' | '));
        }
      }
      /* 再找页面上是否有这两个词（可能在 div 里但结构特殊） */
      var hasFetch=false, hasStore=false;
      for(var di9=0; di9<docs.length; di9++){
        try{
          if(docs[di9].body && docs[di9].body.innerText.indexOf('取数执行')>=0) hasFetch=true;
          if(docs[di9].body && docs[di9].body.innerText.indexOf('数据入库')>=0) hasStore=true;
        }catch(e){}
      }
      out.diag=(hasFetch?'有「取数执行」':'无「取数执行」')+' / '+(hasStore?'有「数据入库」':'无「数据入库」')
        +'　iframe数：'+(docs.length-1)
        +(diagLines.length?('\n'+diagLines.join('\n')):'\n页面无 table 表头');
      return out;
    }

    /* 4) 遍历数据行 */
    var rowsEls, bodyHost=null;
    function readRows(list, host){
      var cnt=0, sc=0, rc=0, pc=0, fc=0, rowArr=[], br={};
      for(var r=0;r<list.length;r++){
        var tr=list[r];
        var cells;
        if(mode==='table'){ cells=tr.querySelectorAll('td'); if(!cells.length) cells=tr.querySelectorAll('th'); }
        else { cells=tr.children; }
        if(!cells || cells.length<=Math.max(iFetch,iStore)) continue;
        var fetchTxt=tx(cells[iFetch]);
        var storeTxt=tx(cells[iStore]);
        if(!fetchTxt && !storeTxt) continue;
        if(/取数执行|数据入库/.test(fetchTxt+storeTxt)) continue;
        cnt++;
        /* 门户完整运行状态：优先读「运行状态」列，没有就从整行里找状态词 */
        var lb='';
        for(var q2=0;q2<cells.length && !lb;q2++) lb=matchRunStatus(tx(cells[q2]));
        if(!lb) lb=matchRunStatus(fetchTxt+' '+storeTxt);
        if(lb) br[lb]=(br[lb]||0)+1;
        /* 按列判定：取数执行、数据入库分别看，任一项失败即算失败；两项都成功才算成功 */
        var jd=judgeCols(fetchTxt, storeTxt), st=jd.st;
        if(st==='success') sc++;
        else if(st==='running') rc++;
        else if(st==='pending') pc++;
        else if(st==='failed') fc++;
        /* 行指纹：整行文字，用于跨页去重（取前 8 列，避免同名计划被误合并） */
        var key='';
        for(var c0=0;c0<cells.length && c0<8;c0++) key+=tx(cells[c0])+'|';
        /* 监测用：任务名 / 店铺按表头定位，表头缺失时退回前几列里第一个非空的 */
        var nm='', sp='';
        if(iName>=0) nm=tx(cells[iName]);
        if(!nm){
          for(var q0=0;q0<cells.length && q0<4;q0++){ if(tx(cells[q0])){ nm=tx(cells[q0]); break; } }
        }
        if(!nm) nm='第'+cnt+'行';
        if(iShop>=0) sp=tx(cells[iShop]);
        if(!sp){
          for(var q1=(iName>=0?iName+1:1);q1<cells.length && q1<5;q1++){
            var cand=tx(cells[q1]);
            if(cand && cand!==nm && !/^\d{4}-\d{2}-\d{2}/.test(cand)){ sp=cand; break; }
          }
        }
        rowArr.push({key:key, st:st, name:nm, shop:sp, ftxt:fetchTxt, stxt:storeTxt, label:lb, tk:nm+'|'+sp,
                     fk:jd.f, sk:jd.s, fcols:jd.failCols, el:tr,
                     err:(st==='failed'?rowErrFromDom(tr):'')});
      }
      return {cnt:cnt,sc:sc,rc:rc,pc:pc,fc:fc,rows:rowArr,statusBreak:br};
    }

    if(mode==='table'){
      rowsEls=target.querySelectorAll('tbody tr');
      if(!rowsEls.length) rowsEls=target.querySelectorAll('tr');
      var res=readRows(rowsEls, target);
      /* Element UI / Ant Design：表头与表体是两个 table，tbody 在兄弟表里 */
      if(res.cnt===0){
        var box=target.parentElement;
        for(var up=0; up<4 && box && res.cnt===0; up++){
          var cand=box.querySelectorAll('table');
          for(var c=0;c<cand.length;c++){
            if(cand[c]===target) continue;
            var tb=cand[c].querySelectorAll('tbody tr');
            if(!tb.length) continue;
            var r2=readRows(tb, cand[c]);
            if(r2.cnt>0){ res=r2; bodyHost=cand[c]; break; }
          }
          box=box.parentElement;
        }
      }
      out.rows=res.cnt; out.success=res.sc; out.running=res.rc; out.pending=res.pc; out.rowList=res.rows; out.statusBreak=res.statusBreak; out.explicitFailed=res.fc;
    }else{
      var res2=readRows(Array.prototype.slice.call(target.children), target);
      out.rows=res2.cnt; out.success=res2.sc; out.running=res2.rc; out.pending=res2.pc; out.rowList=res2.rows; out.statusBreak=res2.statusBreak; out.explicitFailed=res2.fc;
    }
    /* 页面自己标注的全量条数（如「共计 79 条运行记录」） */
    var pt=pageTotalText();
    out.pageTotal=pt;
    out.total=Math.max(pt||0, out.rows);
    /* 没有总数文字时，靠「有没有下一页」判断是否分页 */
    out.incomplete=(out.total>out.rows) || (!pt && out.rows>0 && !!findPageBtn('next'));
    out.failed=out.incomplete?(out.explicitFailed||0):Math.max(0, out.total-out.success-out.running-out.pending);
    out.ok=out.rows>0;
    out.msg=out.rows>0
      ? ('抓到 '+out.rows+' 条运行记录（'+(mode==='table'?'表格':'列表')+'）'+(out.incomplete?('，页面共 '+out.total+' 条，需翻页汇总'):''))
      : '找到列但数据行为空';

    /* 5) 顺带识别租户与当前登录运维人员；页面明写的「当前客户/门户」最可信 */
    var id=detectIdentity(docs);
    out.tenant=portalFromDom(docs) || id.tenant || '';
    out.operator=id.operator;
    if(out.tenant){ try{ portalApply(out.tenant, out.operator); }catch(e){} }
    return out;
  }

  /* 读取页面标注的全量条数：「共 80 条」「共计 79 条运行记录」 */
  function pageTotalText(){
    function pick(txt){
      if(!txt) return 0;
      var m=/共计\s*(\d+)\s*条/.exec(txt) || /共\s*(\d+)\s*条/.exec(txt) || /总计\s*(\d+)\s*条/.exec(txt)
             || /(\d+)\s*条/.exec(txt);
      return m?parseInt(m[1],10):0;
    }
    /* 1) 优先读分页器自带的总数（最准，不受页面其它文字干扰） */
    var sels=['.el-pagination__total','.ant-pagination-total-text','[class*="pagination"] [class*="total"]'];
    for(var i=0;i<sels.length;i++){
      var els=document.querySelectorAll(sels[i]);
      for(var j=0;j<els.length;j++){
        var n0=pick((els[j].textContent||'').trim());
        if(n0>0) return n0;
      }
    }
    /* 2) 兜底：页面正文里的「共 N 条」 */
    var n=0;
    try{ n=pick(document.body&&document.body.innerText); }catch(e){}
    if(n) return n;
    try{
      var ifs=document.querySelectorAll('iframe');
      for(var i2=0;i2<ifs.length;i2++){
        try{ var b=ifs[i2].contentDocument.body; var v=pick(b&&b.innerText); if(v) return v; }catch(e){}
      }
    }catch(e){}
    return 0;
  }

  /* 分页器上显示的最大页码（用于判断是不是已经在最后一页） */
  function pagerMaxNo(){
    var best=0;
    var sels=['.el-pager li','.ant-pagination-item','[class*="pager"] li','[class*="pagination"] li','[class*="pager"] .pg','[class*="pager"] span','[class*="pagination"] span'];
    for(var i=0;i<sels.length;i++){
      var list=document.querySelectorAll(sels[i]);
      for(var j=0;j<list.length;j++){
        var t=(list[j].textContent||'').trim();
        if(!/^\d{1,4}$/.test(t)) continue;
        var n=parseInt(t,10);
        if(n>best) best=n;
      }
    }
    return best;
  }

  /* 找分页「下一页 / 上一页」按钮 */
  function findPageBtn(dir){
    var sels = dir==='next'
      ? ['.btn-next','button.btn-next','.ant-pagination-next','.el-pagination .btn-next','[class*="pagination"] [class*="next"]','[aria-label="下一页"]','[aria-label="Next Page"]','[title="下一页"]']
      : ['.btn-prev','button.btn-prev','.ant-pagination-prev','.el-pagination .btn-prev','[class*="pagination"] [class*="prev"]','[aria-label="上一页"]','[aria-label="Previous Page"]','[title="上一页"]'];
    for(var i=0;i<sels.length;i++){
      var list=document.querySelectorAll(sels[i]);
      for(var j=0;j<list.length;j++){
        var e=list[j];
        if(e.disabled) continue;
        if(/disabled|is-disabled/.test(String(e.className||''))) continue;
        if(e.getAttribute && e.getAttribute('aria-disabled')==='true') continue;
        return e;
      }
    }
    var want = dir==='next' ? /^(下一页|下页|Next|›|»|>)$/ : /^(上一页|上页|Prev|‹|«|<)$/;
    var cands=document.querySelectorAll('button,a,li,span');
    for(var k=0;k<cands.length;k++){
      var t=(cands[k].innerText||cands[k].textContent||'').trim();
      if(!want.test(t)) continue;
      if(cands[k].disabled) continue;
      if(/disabled|is-disabled/.test(String(cands[k].className||''))) continue;
      return cands[k];
    }
    return null;
  }

  /* 回到第 1 页 */
  function goFirstPage(){
    var sels=['.btn-first','.ant-pagination-item-1','[aria-label="首页"]','[aria-label="First Page"]','[title="首页"]'];
    for(var i=0;i<sels.length;i++){
      var e=document.querySelector(sels[i]);
      if(e && !e.disabled && !/disabled/.test(String(e.className||''))) return e;
    }
    var cands=document.querySelectorAll('button,a,li,span');
    for(var k=0;k<cands.length;k++){
      var t=(cands[k].innerText||cands[k].textContent||'').trim();
      if(t!=='首页' && t!=='1') continue;
      var cls=String(cands[k].className||'')+' '+(cands[k].parentElement?String(cands[k].parentElement.className||''):'');
      if(!/pag|page|num/i.test(cls)) continue;
      if(/disabled/.test(cls)) continue;
      return cands[k];
    }
    return null;
  }

  /* 点回指定页码（巡检结束后不把用户视角丢在第 1 页） */
  function goPageNo(n){
    n=parseInt(n,10);
    if(!(n>0)) return null;
    if(currentPageNo()===n) return null;
    var sels=['.el-pagination .el-pager li','.el-pager li','.ant-pagination-item','[class*="pager"] li','[class*="pag"] li'];
    for(var i=0;i<sels.length;i++){
      var items=document.querySelectorAll(sels[i]);
      for(var k=0;k<items.length;k++){
        var t=(items[k].innerText||items[k].textContent||'').trim();
        if(t!==String(n)) continue;
        var cls=String(items[k].className||'');
        if(/disabled|is-active|active/.test(cls)) continue;
        return items[k];
      }
    }
    return null;
  }

  /* 当前页码（Element UI / AntD 分页器高亮项） */
  function currentPageNo(){
    var sels=['.el-pagination .el-pager li.is-active','.el-pagination .el-pager li.active',
              '.el-pager li.is-active','.el-pager li.active','.ant-pagination-item-active',
              '[class*="pagination"] [class*="pager"] [class*="active"]','[class*="pager"] li[class*="active"]',
              '[class*="pag"] .active','[class*="pag"] [class*="active"]'];
    for(var i=0;i<sels.length;i++){
      var e=document.querySelector(sels[i]);
      if(!e) continue;
      var n=parseInt((e.textContent||'').trim(),10);
      if(n>0) return n;
    }
    return 0;
  }

  /* 尝试把「每页条数」调大：一页取全就不用翻页，最稳 */
  function tryBoostPageSize(){
    try{
      if(!findPageBtn('next')) return false;
      var box=document.querySelector('.el-pagination__sizes') || document.querySelector('.el-pagination .el-select');
      if(!box) return false;
      var trigger=box.querySelector('.el-input__inner') || box.querySelector('input') || box;
      try{ trigger.click(); }catch(e){ return false; }
      /* 下拉由组件异步渲染，稍后再选最大档 */
      setTimeout(function(){
        try{
          var items=document.querySelectorAll('.el-select-dropdown__item, .ant-select-dropdown-menu-item, .ant-dropdown-menu-item');
          var best=null, bestN=0;
          for(var i=0;i<items.length;i++){
            var t=(items[i].textContent||'').trim();
            var m=/\d+/.exec(t); if(!m) continue;
            var n=parseInt(m[0],10);
            if(n>=50 && n>bestN){ bestN=n; best=items[i]; }
          }
          if(best) best.click();
          else document.body.click();
        }catch(e){}
      }, 400);
      return true;
    }catch(e){ return false; }
  }

  /* ===== 运行记录接口直读：不点分页、不动你的页面 =====
     门户自己的列表接口，带页面正在用的 auth_token / menuCode，一次可拿全天的行。
     扫描/生成日报都优先走这里；只有接口不可用时才退化成读当前页（绝不翻页）。 */
  var KEY_JOB_CODE='job_menu_code_v1';
  function jobCtx(){
    var tok='', code='', ip='1';
    try{
      tok=String(sessionStorage.getItem('SHIZAI_DIGITAL_EMPLOYEE_PORTAL_TAB_TOKEN')||'');
      if(!tok){
        var m=/(?:^|;\s*)SHIZAI_DIGITAL_EMPLOYEE_PORTAL_USER_TOKEN=([^;]+)/.exec(document.cookie||'');
        if(m) tok=decodeURIComponent(m[1]||'');
      }
    }catch(e){}
    var qcode='';
    try{
      var q=new URLSearchParams(location.search);
      qcode=String(q.get('code')||''); ip=String(q.get('industryProducts')||'1');
    }catch(e){}
    /* 正在运行记录页时，URL 的 code 就是它自己的；别的页面只能取菜单项上的 code，
       注意必须「整项文字恰好等于运行记录」——父级「计划中心」的文字里也包含这四个字，
       拿它当 menuCode 会被接口判成无效令牌。 */
    if(/taskExecute|runRecord/i.test(location.pathname)) code=qcode;
    if(!code){
      try{
        var ms=[].slice.call(document.querySelectorAll('[code]'));
        for(var i=0;i<ms.length;i++){
          if((ms[i].innerText||'').trim()==='运行记录'){ code=String(ms[i].getAttribute('code')||''); if(code) break; }
        }
      }catch(e){}
    }
    if(!code){ try{ code=String(storeGet(KEY_JOB_CODE,'')||''); }catch(e){} }
    return {tok:tok, code:code, ip:ip||'1'};
  }
  function jobApiReady(){
    var c=jobCtx();
    /* 只看令牌和菜单号在不在：油猴沙箱里的 location.hostname 不一定等于页面地址 */
    return !!(c.tok && c.code);
  }
  /* ===== 计划管理分类：1=日常计划 2=回溯计划 3=实时计划 =====
     运行记录接口只给 jobUuid / jobName，分类要去计划管理接口取；缓存 30 分钟，避免每分钟巡检都拉全量。 */
  var KEY_PLAN_MAP='plan_type_map_v1', PLAN_MAP_TTL=30*60*1000;
  function planMapGet(){
    try{ var m=storeGet(KEY_PLAN_MAP,null); if(m && m.map && m.at) return m; }catch(e){}
    return null;
  }
  function planMapSave(m){ try{ storeSet(KEY_PLAN_MAP,m); }catch(e){} }
  function planTypeLookup(m,r){
    if(!m || !m.map || !r) return '';
    var jt=m.map[String(r.jobUuid||'')]
          || m.map['p'+String(r.planId||'')]
          || m.map['n'+String(r.jobName||r.taskName||'')];
    return jobTypeToTaskType(jt);
  }
  function reclassifyFromPlanMap(m){
    var changed=false;
    try{
      (state.records||[]).forEach(function(r){
        if(!r || r.kind==='ticket' || r.taskTypeManual || !r.auto) return;
        var t=planTypeLookup(m,{jobUuid:r.jobUuid||'',jobName:r.taskName||''});
        if(!t) return;
        if(r.planType!==t){ r.planType=t; changed=true; }
        if(r.taskType!==t){ r.taskType=t; changed=true; }
      });
      if(changed) storeSet(KEY_R,state.records);
    }catch(e){}
    return changed;
  }
  function loadPlanMap(cb,force){
    var old=planMapGet();
    if(!force && old && Date.now()-(old.at||0)<PLAN_MAP_TTL){ if(cb) cb(old); return; }
    var tok=jobCtx().tok;
    if(!tok){ if(cb) cb(old); return; }
    var org=(location.origin && location.origin!=='null')?location.origin:'https://dep.ai-indeed.com';
    var url=org+'/frameWorkPortal/opt/qymall/1.0.0/schedule/page';
    var H={'Content-Type':'application/json','auth_token':'Bearer '+tok};
    function req(jt,pg){
      return pageFetch(url,{method:'POST',credentials:'include',headers:H,
        body:JSON.stringify({pageSize:100,pageNo:pg,jobName:'',connectorName:'',jobType:String(jt),industryProducts:['1']})})
        .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
        .then(function(j){ if(!j||String(j.code)!=='10000'||!j.bizData) throw new Error('计划分类接口异常'); return j.bizData; });
    }
    var acc={map:{}}, chain=Promise.resolve(acc);
    [1,2,3].forEach(function(jt){
      chain=chain.then(function(a){
        return req(jt,1).then(function(b){
          var pages=Math.min(parseInt(b.pages||1,10)||1,20);
          var p=Promise.resolve((b.records||[]).slice());
          for(var i=2;i<=pages;i++){
            (function(pg){ p=p.then(function(arr){ return req(jt,pg).then(function(bb){ return arr.concat((bb.records||[])); }); }); })(i);
          }
          return p.then(function(recs){
            recs.forEach(function(x){
              if(x.jobUuid) a.map[String(x.jobUuid)]=jt;
              if(x.id) a.map['p'+String(x.id)]=jt;
              if(x.jobName) a.map['n'+String(x.jobName)]=jt;
            });
            return a;
          });
        });
      });
    });
    var timer=new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('计划分类接口超时')); },25000); });
    Promise.race([chain,timer]).then(function(a){
      var m={at:Date.now(),map:a.map}; planMapSave(m); if(cb) cb(m);
    }).catch(function(){ if(cb) cb(old||{at:Date.now(),map:{}}); });
  }
  /* 接口状态码 → 页面上的文字，继续沿用原来的按列判定规则 */
  function jobStatusText(r){
    var f=r.fileCollectionStatus, rpa=r.rpaStatus, db=r.dbStatus, ec=Number(r.fileCollectionErrorCount)||0;
    var label=rawRunStatus(r), ftxt;
    if(label==='已停止'||label==='停止中'||label==='已终止'||label==='加载中'||label==='丢失结果') ftxt=label;
    else if(rpa===5) ftxt='已完成';
    else if(rpa===3) ftxt='运行失败'+(ec?(' '+ec):'');
    else if(rpa===2) ftxt='待运行';
    else if(rpa===1||rpa===4) ftxt='运行中';
    else ftxt=(f===4?'已完成':(f===3?('运行失败'+(ec?(' '+ec):'')):(f===2?'运行中':(f===1?'待运行':''))));
    var stxt=(db===0?'待运行':(db===1?'成功':(db===3?'失败':(db===4?'成功(部分无数据)':(db===2?'入库中':'')))));
    if(!label) label=matchRunStatus(ftxt)||'运行中';
    return {ftxt:ftxt, stxt:stxt, label:label};
  }
  function jobApiScan(cb){
    var c=jobCtx();
    if(!c.tok || !c.code){ if(cb) cb(null); return; }
    try{ storeSet(KEY_JOB_CODE,c.code); }catch(e){}
    var day=todayStr();
    var org=(location.origin && location.origin!=='null')?location.origin:'https://dep.ai-indeed.com';
    var url=org+'/frameWorkPortal/opt/qymall/1.0.0/job/record/new';
    var H={'Content-Type':'application/json','auth_token':'Bearer '+c.tok,'menuCode':c.code};
    function req(page, lenient){
      return pageFetch(url,{method:'POST',credentials:'include',headers:H,
        body:JSON.stringify({pageNo:page,pageSize:200,industryProducts:c.ip,dateTime:day})})
        .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
        .then(function(j){
          if(!j || String(j.code)!=='10000' || !j.bizData){
            throw new Error('code='+((j&&j.code)||'-')+' msg='+((j&&j.msg)||'-')+' menu='+c.code+' ip='+c.ip+' day='+day);
          }
          /* 第 2 页以后拿到空列表 = 已经到底，不能当成错误把整次接口读取废掉 */
          if(!(j.bizData.records||[]).length && !lenient){
            throw new Error('接口返回 0 条 menu='+c.code+' day='+day);
          }
          return j.bizData;
        });
    }
    var timer=new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('运行记录接口超时')); },30000); });
    var mapP=new Promise(function(res){ loadPlanMap(function(m){ res(m||{at:0,map:{}}); }); });
    var work=mapP.then(function(pm){
      return req(1).then(function(b){
        var pages=Math.min(parseInt(b.pages||1,10)||1,60), total=parseInt(b.total||0,10)||0;
        var all=(b.records||[]).slice(), chain=Promise.resolve(all);
        for(var p=2;p<=pages;p++){
          (function(pg){ chain=chain.then(function(arr){
            if(total>0 && arr.length>=total) return arr;            /* 已取全量，剩下的页不再请求 */
            return req(pg,true).then(function(bb){ return arr.concat((bb.records)||[]); })
              .catch(function(){ return arr; });                    /* 单页失败保留已取到的，不拖垮整体 */
          }); })(p);
        }
        return chain.then(function(rows){ return {rows:rows,total:total,pages:pages,pm:pm}; });
      });
    });
    Promise.race([work,timer]).then(function(res){
      var recs=res.rows||[], cnt=0,sc=0,rc=0,pc=0,fc=0, rowList=[], br={};
      recs.forEach(function(r){
        var s=jobStatusText(r), jd=judgeCols(s.ftxt,s.stxt);
        if(s.label) br[s.label]=(br[s.label]||0)+1;
        if(jd.st==='success') sc++; else if(jd.st==='running') rc++; else if(jd.st==='pending') pc++; else if(jd.st==='failed') fc++;
        var nm=String(r.jobName||''), sp=String(r.storeName||'');
        var key=nm+'|'+sp+'|'+String(r.lastStartTime||'')+'|'+String(r.jobUuid||'');
        cnt++;
        rowList.push({ key:key, tk:nm+'|'+sp, st:jd.st, name:nm, shop:sp,
          ftxt:s.ftxt, stxt:s.stxt, label:s.label, fk:jd.f, sk:jd.s, fcols:jd.failCols, err:'',
          api:true, jobUuid:r.jobUuid||'', planType:planTypeLookup(res.pm,r),
          start:r.lastStartTime||'', end:r.lastEndTime||'' });
      });
      try{ if(reclassifyFromPlanMap(res.pm)){ renderRecords(); renderWorklog(); } }catch(e){}
      var pt=res.total||cnt, incomplete=(cnt<pt);
      var out={ ok:cnt>0, total:pt, pageTotal:pt, rows:cnt, success:sc, running:rc, pending:pc,
        failed:incomplete?fc:Math.max(fc,pt-sc-rc-pc-fc), incomplete:incomplete,
        rowList:rowList, statusBreak:br, explicitFailed:fc, via:'api', diag:'',
        msg:'接口直读 '+cnt+(pt?('/'+pt):'')+' 条运行记录（未翻动页面）' };
      try{
        var docs=[document], id=detectIdentity(docs);
        out.tenant=portalFromDom(docs)||id.tenant||scopeTenant()||'';
        out.operator=id.operator||(state.portal&&state.portal.operator)||'';
        if(out.tenant) portalApply(out.tenant,out.operator);
      }catch(e){}
      if(cb) cb(out);
    }).catch(function(e){
      var em=(e&&e.name?e.name+': ':'')+((e&&e.message)||'未知错误');
      if(cb) cb({ ok:false, apiErr:true, msg:'运行记录接口直读失败：'+em });
    });
  }

  /* ===== 运行详情 → 运行结果：拿按天/按连接器的具体报错 =====
     范围日期任务（例如业务日期 09-21~09-30）主表里只给失败数，
     真正的原因在 work/result/new 的逐条明细里：前面几天成功、后面几天失败也能取到。 */
  var ERR_API_CACHE={}, ERR_API_TTL=5*60*1000;
  function buildErrFromDetails(list){
    var groups=[], idx={};
    (list||[]).forEach(function(x){
      var ec=String(x.errCode==null?'':x.errCode).trim();
      var msg=String(x.errMessage==null?'':x.errMessage).trim();
      var dmsg=String(x.fileCollectionErrorMessage==null?'':x.fileCollectionErrorMessage).trim();
      var dbm=String(x.dbMsg==null?'':x.dbMsg).trim();
      var fc=x.fileCollectionStatus, db=x.dbStatus;
      var bad=(ec && ec!=='0000' && ec!=='0') || !!msg || fc===3 || db===3;
      if(!bad) return;
      var why=msg||dmsg||(ec&&ec!=='0000'?('错误码 '+ec):'');
      if(!why && String(db)==='3') why=(dbm && dbm!=='#无文件')?dbm:'数据入库失败';
      if(!why) why='运行失败';
      var app=String(x.appName||x.blockName||'').trim()||'连接器';
      var d1=String(x.bsdateSt||'').slice(0,10), d2=String(x.bsdateEt||'').slice(0,10);
      var k=why.slice(0,80);
      if(!idx[k]){ idx[k]={why:why,apps:[],dates:[]}; groups.push(idx[k]); }
      if(idx[k].apps.indexOf(app)<0) idx[k].apps.push(app);
      if(d1 && idx[k].dates.indexOf(d1)<0) idx[k].dates.push(d1);
      if(d2 && idx[k].dates.indexOf(d2)<0) idx[k].dates.push(d2);
    });
    if(!groups.length) return '';
    groups.sort(function(a,b){ return b.apps.length-a.apps.length; });
    var parts=[];
    groups.slice(0,4).forEach(function(g){
      var apps=g.apps.slice(0,3).join('、')+(g.apps.length>3?' 等'+g.apps.length+'个':'');
      var dates=g.dates.slice().sort();
      var dt=dates.length?('（'+(dates.length===1?dates[0]:(dates[0]+'~'+dates[dates.length-1]))+'）'):'';
      parts.push('连接器：['+apps+']；失败原因：'+g.why.slice(0,120)+dt);
    });
    if(groups.length>4) parts.push('另有 '+(groups.length-4)+' 类报错');
    var out=parts.join('；');
    return out.length>420?out.slice(0,420)+'…':out;
  }
  function jobErrDetail(row){
    var key=String(row.jobUuid||'')+'|'+String(row.start||'');
    if(!row.jobUuid) return Promise.resolve('');
    var c=ERR_API_CACHE[key];
    if(c && Date.now()-c.at<ERR_API_TTL) return Promise.resolve(c.txt||'');
    var tok=jobCtx().tok;
    if(!tok) return Promise.resolve('');
    var org=(location.origin && location.origin!=='null')?location.origin:'https://dep.ai-indeed.com';
    var H={'Content-Type':'application/json','auth_token':'Bearer '+tok};
    function post(path,body){
      return pageFetch(org+path,{method:'POST',credentials:'include',headers:H,body:JSON.stringify(body)})
        .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
        .then(function(j){ if(!j || String(j.code)!=='10000') throw new Error((j&&j.msg)||'接口异常'); return j.bizData; });
    }
    /* 范围任务可能几天前跑的、今天已不在列表里：依次试记录日期，直到拿到 workUuid */
    var days=[];
    (row.days||[todayStr()]).forEach(function(d){ d=String(d||'').slice(0,10); if(d && days.indexOf(d)<0) days.push(d); });
    if(!days.length) days=[todayStr()];
    var chain=Promise.reject(new Error('没有可用日期'));
    days.forEach(function(day){
      chain=chain.catch(function(){
        return post('/frameWorkPortal/opt/qymall/1.0.0/job/record/detail/new',
          {pageNo:1,pageSize:20,jobUuid:row.jobUuid,dateTime:day})
          .then(function(b){
            var rs=b.records||[], wu='';
            for(var i=0;i<rs.length;i++){ if(rs[i].workUuid){ wu=rs[i].workUuid; break; } }
            if(!wu) throw new Error('这天没有 workUuid');
            return wu;
          });
      });
    });
    var workP=chain
      .then(function(wu){ return post('/frameWorkPortal/opt/qymall/1.0.0/work/result/new',{pageNo:1,pageSize:500,workUuid:wu}); })
      .then(function(b){ return buildErrFromDetails(((b&&b.output)||{}).result||[]); });
    var timer=new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('报错明细超时')); },12000); });
    return Promise.race([workP,timer]).then(function(txt){
      ERR_API_CACHE[key]={at:Date.now(),txt:txt||''};
      return txt||'';
    }).catch(function(){
      ERR_API_CACHE[key]={at:Date.now(),txt:''};
      return '';
    });
  }

  /* 跨页抓取：页面分页时自动翻页，按行指纹去重汇总全量 */
  function scrapeAll(cb){
    /* 首选：接口直读全天数据，分页也在后端完成，完全不碰你的页面 */
    if(jobApiReady()){
      jobApiScan(function(d){
        if(d && d.ok){ if(cb) cb(d); return; }
        /* 接口异常兜底：
           - 页面在前台（你可能正在操作）→ 只读当前页，绝不翻页打扰
           - 页面在后台（你没在看）      → 允许 DOM 翻页补全，保证拿到全部任务 */
        if(!document.hidden){
          var s=scrapePage();
          if(d && d.apiErr && s) s.apiErr=d.msg;
          if(cb) cb(s);
          return;
        }
        domScrapeAll(cb, d);
      });
      return;
    }
    /* 接口未就绪（没登录/不在门户页）：同样只在后台才允许 DOM 翻页 */
    if(!document.hidden){
      var s0=scrapePage();
      if(s0) s0.apiErr='运行记录接口未就绪（未拿到登录态或菜单码）';
      if(cb) cb(s0);
      return;
    }
    domScrapeAll(cb, { apiErr:'运行记录接口未就绪（未拿到登录态或菜单码）' });
  }

  function domScrapeAll(cb, failInfo){
    var _cb=cb;
    cb=function(o){ if(failInfo && failInfo.apiErr && o){ try{ o.apiErr=failInfo.apiErr; }catch(e){} } _cb(o); };
    var boosted=false;
    try{
      /* 只在本次页面会话里试一次调大「每页条数」，避免每分钟巡检都去点一次下拉 */
      if(!scrapeAll.boostTried && pageTotalText()>40){ scrapeAll.boostTried=true; boosted=tryBoostPageSize(); }
    }catch(e){}
    setTimeout(start, boosted?1800:0);

    function start(){
      if(scrapeAbort){ scraping=false; return; }
      /* 记下用户原本停在哪一页，抓完还回去，免得一轮巡检把视角切到第 1 页 */
      var startNo=0;
      try{ startNo=currentPageNo(); }catch(e){}
      var first=scrapePage();
      /* 调大每页条数后已一次取全，直接返回 */
      if(first.ok && first.pageTotal>0 && first.rows>=first.pageTotal){ if(cb) cb(first); return; }
      if(!first.ok || !first.incomplete){ if(cb) cb(first); return; }

      /* 先回第 1 页，避免从中间页开始漏掉前面的页；本来就在第 1 页就别点（点了会触发重新加载，反而卡住翻页） */
      var pno=currentPageNo();
      if(pno>1){
        var fbtn=goFirstPage();
        if(fbtn){
          try{ fbtn.click(); }catch(e){ run(first); return; }
          setTimeout(function(){
            var s=scrapePage();
            run(s.ok&&s.rows?s:first);
          }, 2000);
          return;
        }
      }
      run(first);

      function run(base){
        var seen={}, acc={cnt:0,sc:0,rc:0,pc:0,fc:0}, all=[];
        var t0=Date.now();
        function take(list){
          var added=0;
          (list||[]).forEach(function(r){
            if(seen[r.key]) return;
            seen[r.key]=1; acc.cnt++; added++; all.push(r);
            if(r.st==='success') acc.sc++;
            else if(r.st==='running') acc.rc++;
            else if(r.st==='pending') acc.pc++;
            else if(r.st==='failed') acc.fc++;
          });
          return added;
        }
        take(base.rowList);

        var pages=0, maxPages=20, retries=0;

        function apply(){
          var pt=base.pageTotal||0;
          var incomplete = pt>acc.cnt;
          var total = incomplete ? acc.cnt : Math.max(pt, acc.cnt);
          var out={
            ok:true, total:total, success:acc.sc, running:acc.rc, pending:acc.pc,
            failed: incomplete ? acc.fc : Math.max(0,total-acc.sc-acc.rc-acc.pc),
            rows:acc.cnt, pageTotal:pt, incomplete:incomplete,
            tenant:base.tenant, operator:base.operator, diag:'', msg:'', rowList:all
          };
          out.msg='已汇总 '+acc.cnt+(pt?('/'+pt):'')+' 条'+(pages?('（翻 '+pages+' 页）'):'')
            +(incomplete?('，还有 '+(pt-acc.cnt)+' 条没取到，请手动补充'):'');
          if(cb) cb(out);
        }
        function finish(){
          if(scrapeAbort){ scraping=false; return; }
          /* 优先回到巡检前那一页；没有该页码按钮（第 1 页已含全部）再回首页 */
          var back=(startNo>1)?goPageNo(startNo):null;
          if(back){ try{ back.click(); }catch(e){} }
          else { var fp=goFirstPage(); if(fp){ try{ fp.click(); }catch(e){} } }
          setTimeout(apply, back?800:400);
        }
        function goNext(){
          if(scrapeAbort){ scraping=false; return; }
          if(pages>=maxPages) return finish();
          if(Date.now()-t0>90000) return finish();
          /* 已经取到页面标注的全量条数，立即收工 */
          var pt0=base.pageTotal||0;
          if(pt0>0 && acc.cnt>=pt0) return finish();
          var btn=findPageBtn('next');
          if(!btn) return finish();
          var beforeNo=currentPageNo();
          /* 已经在最后一页：别再点「下一页」空等 */
          var maxNo=pagerMaxNo();
          if(beforeNo>0 && maxNo>0 && beforeNo>=maxNo) return finish();
          /* 用当前实际可见的首行做基准，别用开头的 base（可能已过期） */
          var cur=scrapePage();
          var beforeKey=(cur.ok&&cur.rowList&&cur.rowList[0])?cur.rowList[0].key:'';
          try{ btn.click(); }catch(e){ return finish(); }
          pages++;
          waitChange(0, beforeNo, beforeKey);
        }
        function waitChange(waited, beforeNo, beforeKey){
          setTimeout(function(){
            if(scrapeAbort){ scraping=false; return; }
            waited+=300;
            var s=scrapePage();
            var nowNo=currentPageNo();
            var nowKey=(s.ok&&s.rowList&&s.rowList[0])?s.rowList[0].key:'';
            var changed;
            if(beforeNo&&nowNo) changed=(nowNo!==beforeNo);
            else changed=!!nowKey && nowKey!==beforeKey;
            if(!changed){
              /* 已经取全 → 收工 */
              var pt1=base.pageTotal||0;
              if(pt1>0 && acc.cnt>=pt1) return finish();
              /* 表格还在加载：一直等到翻页真的发生（最多 15 秒） */
              if(waited<15000){
                /* 8 秒后若「下一页」已到末页不可点，说明确实没有更多了 */
                if(waited>=8000 && !findPageBtn('next')) return finish();
                return waitChange(waited,beforeNo,beforeKey);
              }
              /* 点击被页面吞掉（加载中点了没反应）→ 补点，最多 2 次 */
              if(retries<2){ retries++; return goNext(); }
              return finish();
            }
            retries=0;
            /* 页码已变，等行渲染完整再统计 */
            setTimeout(function(){
              var s2=scrapePage();
              if(take(s2.rowList)>0) return goNext();
              setTimeout(function(){
                var s3=scrapePage();
                if(take(s3.rowList)===0){
                  if(retries<2){ retries++; return goNext(); }
                  return finish();
                }
                goNext();
              }, 1000);
            }, 650);
          }, 300);
        }
        setTimeout(goNext, 400);
      }
    }
  }


  /* 从页面存储 / 顶部用户区识别租户与登录人 */
  function detectIdentity(docs){
    var res={tenant:'',operator:''};
    var TEN=['tenantName','tenant','orgName','companyName','corpName','enterpriseName','deptName','customerName','shopName'];
    var USR=['realName','userName','username','nickName','nickname','displayName','loginName','account','staffName','employeeName','name'];
    function pick(obj, keys){
      for(var i=0;i<keys.length;i++){
        var v=obj[keys[i]];
        if(typeof v==='string' && v.trim() && v.length<30) return v.trim();
      }
      return '';
    }
    function scanStorage(store){
      if(!store) return;
      try{
        for(var i=0;i<store.length;i++){
          var k=store.key(i); var v=store.getItem(k); if(!v) continue;
          if(v.length>20000) continue;
          if(/[\{\[]/.test(v)){
            try{
              var o=JSON.parse(v);
              var queue=[o]; var guard=0;
              while(queue.length && guard++<60){
                var cur=queue.shift(); if(!cur||typeof cur!=='object') continue;
                if(!res.tenant){ var t=pick(cur,TEN); if(t) res.tenant=t; }
                if(!res.operator){ var u=pick(cur,USR); if(u) res.operator=u; }
                for(var kk in cur){ if(cur[kk] && typeof cur[kk]==='object') queue.push(cur[kk]); }
              }
            }catch(e){}
          }
          if(res.tenant && res.operator) return;
        }
      }catch(e){}
    }
    try{ scanStorage(window.localStorage); }catch(e){}
    try{ scanStorage(window.sessionStorage); }catch(e){}
    // iframe 里的存储
    for(var di=0; di<docs.length; di++){
      try{
        var w=docs[di].defaultView;
        if(w && w!==window){ scanStorage(w.localStorage); scanStorage(w.sessionStorage); }
      }catch(e){}
    }

    /* DOM 兜底：右上角用户区常见文本 */
    if(!res.operator || !res.tenant){
      for(var di3=0; di3<docs.length; di3++){
        var dd=docs[di3];
        var sel=['[class*=user]','[class*=avatar]','[class*=account]','[class*=nick]','[class*=profile]','[class*=tenant]','[class*=corp]'];
        for(var s=0;s<sel.length;s++){
          var els;
          try{ els=dd.querySelectorAll(sel[s]); }catch(e){ continue; }
          for(var e2=0;e2<els.length && e2<6;e2++){
            var t2=tx(els[e2]);
            if(!t2 || t2.length<2 || t2.length>20) continue;
            if(/退出|登录|设置|消息|通知/.test(t2)) continue;
            if(/tenant|corp/.test(sel[s]) && !res.tenant) res.tenant=t2;
            else if(!res.operator) res.operator=t2;
          }
        }
      }
    }
    return res;
  }

  /* ============ 门户作用域：记录/报错/工时/工单都按「当前登录客户」隔离 ============ */
  /* 一个浏览器里来回切门户时，A 门户的失败行会被 B 门户的同名计划复用、报错互相覆盖，
     看起来就是「新门户和切换前的报错混在一起」。每条记录都打上门户标签，渲染只认当前门户。 */
  var KEY_P='portal_v1';

  /* 门户名归一化：去空格/括号后缀/公司后缀，便于「浙江众安智能科技有限公司」与「众安」互相认同 */
  function tnNorm(s){
    return String(s==null?'':s).replace(/[\s\u00a0]+/g,'')
      .replace(/[（(][^）)]{0,24}[）)]/g,'')
      .replace(/(集团股份有限公司|股份有限公司|有限责任公司|有限公司|集团|公司)$/,'')
      .replace(/[·・.\-—_]+$/,'')
      .toLowerCase();
  }
  function tnSame(a,b){
    var x=tnNorm(a), y=tnNorm(b);
    if(!x || !y) return false;
    if(x===y) return true;
    if(x.length>=3 && y.length>=3 && (x.indexOf(y)>=0 || y.indexOf(x)>=0)) return true;
    return false;
  }
  function scopeTenant(){ return (state.portal && state.portal.tenant) || ''; }
  function recTenant(r){ return r ? (r.tenant || r.customer || '') : ''; }

  /* 当前作用域：默认只看当前门户；打开「看全部」时才汇总所有门户 */
  function inScope(r){
    if(state.scopeAll) return true;
    var t=scopeTenant();
    if(!t) return true;
    var rt=recTenant(r);
    if(!rt) return true;
    return tnSame(rt, t);
  }
  function scopedRecords(){ return (state.records||[]).filter(inScope); }
  function otherScopeCount(){
    var n=0;
    (state.records||[]).forEach(function(r){ if(r && !inScope(r)) n++; });
    return n;
  }

  /* ============ 按日期查看（日历 / 那天处理与完成情况） ============ */
  var CAL_Y=0, CAL_M=0;          /* 日历当前显示的年 / 月（月从 0 开始） */
  var KEY_REMIND='unclosed_remind_v1';

  /* 一条记录算哪一天的：工单按创建日期，运维按运行日期 */
  function recDayOf(r){
    if(!r) return '';
    if(r.kind==='ticket') return dayOf(r.createdAt)||tkDayOf(r.ctime||'');
    return String(r.runDay||'').slice(0,10)||dayOf(r.createdAt);
  }
  function dayScoped(){
    var d=viewDay(), rs=scopedRecords();
    if(!d) return rs;
    return rs.filter(function(r){ return recDayOf(r)===d; });
  }
  /* 每天：共几条 / 已闭环 / 未闭环 */
  function dayMap(){
    var m={};
    scopedRecords().forEach(function(r){
      var d=recDayOf(r); if(!d) return;
      if(!m[d]) m[d]={total:0,done:0,open:0};
      m[d].total++;
      if(stResolved(r.status)) m[d].done++; else m[d].open++;
    });
    return m;
  }
  /* 还有未闭环任务的日期，按日期升序 */
  function openDays(){
    var m=dayMap(), out=[];
    Object.keys(m).sort().forEach(function(d){
      if(m[d].open>0) out.push({day:d, open:m[d].open, total:m[d].total});
    });
    return out;
  }
  function ymdOf(y,m,d){ return y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+d).slice(-2); }
  function dayLabel(d){
    if(!d) return '全部日期';
    if(d===todayStr()) return '今天 '+d.slice(5);
    if(d===dayOf(Date.now()-86400000)) return '昨天 '+d.slice(5);
    var wd=['日','一','二','三','四','五','六'][new Date(d.replace(/-/g,'/')+' 00:00:00').getDay()];
    return d+' 周'+wd;
  }
  function addDay(d, n){
    var base=d?new Date(d.replace(/-/g,'/')+' 00:00:00'):new Date();
    base.setDate(base.getDate()+n);
    return dayOf(base.getTime());
  }
  function setViewDay(d, auto){
    state.viewDay=String(d||'').slice(0,10);
    /* auto=脚本自己在「跟到今天」时调的，不算用户手动选过；用户点日历/预约/今天 才算选过 */
    if(!auto) state.dayPicked=true;
    try{ storeSet('owb_day_v1', state.viewDay); }catch(e){}
    try{ renderRecords(); renderWorklog(); }catch(e){}
    scrollRegTop();
  }
  /* 整页滚动后，换日期 / 新登记都要把视线带回列表顶部，否则会停在一片空白 */
  function scrollRegTop(){
    try{ var bd=sr.querySelector('.owb-body'); if(bd && bd.scrollTop) bd.scrollTop=0; }catch(e){}
  }

  /* 顶部日期条 + 近 12 天状态条 + 未闭环提醒 */
  function renderDayBar(){
    var d=viewDay(), map=dayMap(), t=todayStr();
    var lb=S('owb-day-label');
    if(lb) lb.textContent=dayLabel(d).replace(/^\d{4}-/,'');
    var btn=S('owb-day-open');
    if(btn) btn.classList.toggle('cur', !!d && d===t);
    var hint=S('owb-day-hint');
    if(hint){
      if(!d) hint.textContent='共 '+Object.keys(map).length+' 天有记录';
      else{
        var v=map[d]||{total:0,done:0,open:0};
        hint.textContent=v.total?('这天 '+v.total+' 条 · 已闭环 '+v.done+'/'+v.total+(v.open?('，剩 '+v.open+' 条未完成'):'')):'这天没有记录';
        if(v.total && !v.open) hint.style.color='#0f9d6e'; else hint.style.color='';
      }
    }

    /* 未闭环提醒：以前遗留的 + 今天的 */
    var ods=openDays(), past=[], td=null;
    ods.forEach(function(x){ if(x.day<t) past.push(x); else if(x.day===t) td=x; });
    var pastSum=past.reduce(function(s,x){ return s+x.open; },0);

    /* 日历按钮角标：过去还有多少条没闭环（不点开日历也看得见） */
    var bd=S('owb-day-badge');
    if(bd){
      bd.textContent=pastSum>99?'99+':String(pastSum);
      bd.style.display=pastSum?'block':'none';
      bd.title=pastSum?('过去 '+past.length+' 天共 '+pastSum+' 条未闭环'):'';
    }
    if(btn) btn.title=pastSum
      ? ('按日期查看 · 过去 '+past.length+' 天还有 '+pastSum+' 条未闭环，点开看是哪几天')
      : '按日期查看那天的处理与完成情况';

    /* 前后箭头红点：邻近那天还有未闭环 */
    [[S('owb-day-prev'),-1],[S('owb-day-next'),1]].forEach(function(p){
      var b=p[0]; if(!b) return;
      var nd=addDay(d||t,p[1]), nv=map[nd], has=!!(nv&&nv.open>0);
      b.classList.toggle('hasopen',has);
      b.title=(p[1]<0?'前一天 ':'后一天 ')+nd+(has?(' · 还有 '+nv.open+' 条未闭环'):'');
    });

    /* 近 12 天状态条：红数字=那天没闭环，绿勾=全部闭环，灰点=没登记 */
    var st=S('owb-strip');
    if(st){
      var html='';
      for(var i=11;i>=0;i--){
        var day=addDay(t,-i), v2=map[day], cls='owb-sd';
        if(!v2||!v2.total) cls+=' none';
        else if(v2.open>0) cls+=' bad';
        else cls+=' ok';
        if(day===t) cls+=' today';
        if(day===d) cls+=' sel';
        var sub=(!v2||!v2.total)?'·':(v2.open>0?String(v2.open):'✓');
        var dn=String(parseInt(day.slice(8),10));
        /* 每月 1 号带上月份，跨月时不会看糊 */
        if(day.slice(8)==='01'){ dn=parseInt(day.slice(5,7),10)+'/'+dn; cls+=' m1'; }
        html+='<button class="'+cls+'" data-sd="'+day+'" title="'+day+(v2&&v2.total?('　共 '+v2.total+' 条 · 已闭环 '+v2.done+' · 未闭环 '+v2.open):'　没有登记')+'">'
          +'<b>'+dn+'</b><i>'+sub+'</i></button>';
      }
      st.innerHTML=html;
      st.querySelectorAll('[data-sd]').forEach(function(b){
        b.onclick=function(){ setViewDay(b.getAttribute('data-sd')); };
      });
    }

    var title=S('owb-reg-title');
    if(title) title.textContent=!d?'全部工作登记':(d===t?'今日工作登记':d.slice(5)+' 工作登记');
    var sub=S('owb-reg-sub');
    if(sub) sub.textContent=!d?'所有日期的登记都在这里':'点日期可查看历史那天的处理与完成情况';

    var html2='';
    if(past.length){
      html2+='<b>⚠ '+past.length+' 天的任务还没闭环</b>';
      past.slice(-6).forEach(function(x){
        html2+='<button class="owb-jump" data-day="'+x.day+'">'+x.day.slice(5)+' 剩 '+x.open+' 条</button>';
      });
      if(past.length>6) html2+='<span style="color:#b45309">…更早还有 '+(past.length-6)+' 天</span>';
    }
    if(td){
      if(html2) html2+='<span style="color:#e2e8f0">|</span>';
      html2+='<span>今天还有 <b>'+td.open+'</b> 条未完成</span>';
    }
    var wb=S('owb-warnbar');
    if(wb){
      wb.innerHTML=html2;
      wb.classList.toggle('show', !!html2);
      wb.querySelectorAll('[data-day]').forEach(function(b){
        b.onclick=function(){ setViewDay(b.getAttribute('data-day')); };
      });
    }
  }

  function calNode(){
    var el=S('owb-cal');
    if(!el){
      try{
        el=document.createElement('div'); el.id='owb-cal'; el.className='owb-cal';
        sr.appendChild(el);
      }catch(e){ return null; }
    }
    return el;
  }
  function renderCal(){
    var el=calNode(); if(!el) return;
    if(!CAL_Y){ var b0=new Date((viewDay()||todayStr()).replace(/-/g,'/')+' 00:00:00'); CAL_Y=b0.getFullYear(); CAL_M=b0.getMonth(); }
    var map=dayMap(), d=viewDay(), t=todayStr();
    var y=CAL_Y, m=CAL_M;
    var days=new Date(y,m+1,0).getDate(), off=new Date(y,m,1).getDay();
    var mOpen=0, mTotal=0;
    for(var i=1;i<=days;i++){
      var v0=map[ymdOf(y,m,i)];
      if(v0){ mTotal+=v0.total; if(v0.open>0) mOpen++; }
    }
    var cells='';
    ['日','一','二','三','四','五','六'].forEach(function(w){ cells+='<div class="owb-cal-w">'+w+'</div>'; });
    for(var k=0;k<off;k++) cells+='<div></div>';
    for(var dd=1;dd<=days;dd++){
      var key=ymdOf(y,m,dd), v=map[key], cls='owb-cal-d';
      if(key===t) cls+=' today';
      if(key===d) cls+=' sel';
      var sub2=v?(v.open>0?'<i class="bad">'+v.open+'</i>':'<i class="ok">✓</i>'):'';
      cells+='<button class="'+cls+'" data-day="'+key+'" title="'+(v?('共 '+v.total+' 条 · 已闭环 '+v.done+' · 未闭环 '+v.open):'没有登记')+'">'+dd+sub2+'</button>';
    }
    el.innerHTML=
      '<div class="owb-cal-h">'+
        '<button class="owb-daynav" data-mv="-1" title="上个月">‹</button>'+
        '<div style="text-align:center;line-height:1.35"><b>'+y+' 年 '+(m+1)+' 月</b><div class="s">'+
          (mTotal?('共 '+mTotal+' 条 · '+(mOpen?('未闭环 '+mOpen+' 天'):'全部闭环')):'这个月没有记录')+'</div></div>'+
        '<button class="owb-daynav" data-mv="1" title="下个月">›</button>'+
      '</div>'+
      '<div class="owb-cal-g">'+cells+'</div>'+
      '<div class="owb-cal-f"><div class="lg"><span><em class="ok"></em>已闭环</span><span><em class="bad"></em>未闭环</span></div>'+
        '<span style="display:flex;gap:6px"><button class="owb-mini" data-all="1" style="padding:2px 8px">全部日期</button>'+
        '<button class="owb-mini" data-today="1" style="padding:2px 8px">回到今天</button></span></div>';
    el.querySelectorAll('[data-day]').forEach(function(b){
      b.onclick=function(){ setViewDay(b.getAttribute('data-day')); hideCal(); };
    });
    el.querySelectorAll('[data-mv]').forEach(function(b){
      b.onclick=function(){
        var n=parseInt(b.getAttribute('data-mv'),10)||0;
        CAL_M+=n;
        if(CAL_M<0){ CAL_M=11; CAL_Y--; } else if(CAL_M>11){ CAL_M=0; CAL_Y++; }
        renderCal();
      };
    });
    var ba=el.querySelector('[data-all]');
    if(ba) ba.onclick=function(){ setViewDay(''); hideCal(); };
    var bt=el.querySelector('[data-today]');
    if(bt) bt.onclick=function(){ var dt=new Date(); CAL_Y=dt.getFullYear(); CAL_M=dt.getMonth(); setViewDay(todayStr()); renderCal(); };
  }
  function showCal(){
    var el=calNode(); if(!el) return;
    var base=new Date((viewDay()||todayStr()).replace(/-/g,'/')+' 00:00:00');
    CAL_Y=base.getFullYear(); CAL_M=base.getMonth();
    renderCal();
    el.classList.add('show');
    try{
      var r=S('owb-day-open').getBoundingClientRect();
      var w=266, vw=window.innerWidth||1200, vh=window.innerHeight||800;
      var left=Math.max(10, Math.min(r.left, vw-w-12));
      var top=r.bottom+6;
      if(top+330>vh) top=Math.max(10, r.top-336);
      el.style.left=left+'px'; el.style.top=top+'px';
    }catch(e){}
  }
  function hideCal(){ var el=S('owb-cal'); if(el) el.classList.remove('show'); }
  function viewDay(){
    return (typeof state.viewDay==='string')?state.viewDay:todayStr();
  }
  /* 未闭环提醒：进工作台时提示一次；同样的「哪些天各剩几条」一天只提醒一次，不反复打扰 */
  function remindUnclosed(){
    var t=todayStr();
    var past=openDays().filter(function(x){ return x.day<t; });
    if(!past.length) return false;
    var sig=t+'|'+past.map(function(x){ return x.day+':'+x.open; }).join(',');
    try{ if(storeGet(KEY_REMIND,'')===sig) return false; }catch(e){}
    try{ storeSet(KEY_REMIND,sig); }catch(e){}
    var total=past.reduce(function(s,x){ return s+x.open; },0);
    var head=past.length>2
      ? (past[0].day.slice(5)+'、'+past[1].day.slice(5)+' 等 '+past.length+' 天')
      : past.map(function(x){ return x.day.slice(5); }).join('、');
    toast('⚠ '+head+' 共 '+total+' 条任务没闭环，点日历查看');
    return true;
  }

  /* 老记录没有 tenant：按当时写的客户名补一个，至少不会跨门户乱跑 */
  function migrateTenants(){
    var ch=false;
    (state.records||[]).forEach(function(r){
      if(!r) return;
      if(!r.tenant && r.customer){ r.tenant=r.customer; ch=true; }
      /* 老工单记录：同步登记来的也参与 2 小时上限压缩，别把手填额度占满 */
      if(r.kind==='ticket' && !r.autoGen){ r.autoGen=true; ch=true; }
    });
    if(ch){ try{ storeSet(KEY_R,state.records); }catch(e){} }
  }

  /* 门户变了：更新作用域、清掉上一个门户的监测快照、中止正在跑的巡检、重渲染 */
  function portalApply(t, op){
    t=String(t||'').trim();
    if(!t) return false;
    var old=scopeTenant();
    if(op) state.portal.operator=op;
    if(old && tnSame(t, old)) return false;
    var first=!old;   /* 首次识别：只是建立作用域，不算「切换」，不能把正在跑的巡检掐掉 */

    state.portal.tenant=t; state.portal.at=Date.now();
    try{ storeSet(KEY_P, state.portal); }catch(e){}

    /* 真切换时清掉监测历史（那是上一个门户的）；首次识别保留，避免刷新页面就丢历史 */
    if(!first && state.monitor){
      state.monitor.fails=[];
      state.monitor.lastRows=0;
      state.monitor.lastAt=0;
      /* 累计数也归零，否则显示的是所有门户加起来的数 */
      state.monitor.found=0;
      state.monitor.resolved=0;
      try{ saveMon(); }catch(e){}
    }

    /* 真切换才中止翻页巡检：那是上一个门户的页面，继续登记只会串 */
    if(!first){
      try{ if(scraping) scrapeAbort=true; }catch(e){}
      /* 上一条门派的抓取数字/日报预览不能继续显示，否则会误当成新门户的 */
      state.lastScrape=null; state.lastScrapeAt=0;
      try{ renderBanner(null); renderScrapeInfo(null); }catch(e){}
      if(state.report){
        state.report.clientName=t;
        state.report.total=0; state.report.success=0; state.report.running=0; state.report.pending=0; state.report.intercept=0;
        state.report.issues=[]; state.report.todos=[]; state.report.hasTodo=false;
        state.report.issueTotal=0; state.report.resolvedCnt=0; state.report.openCnt=0; state.report.openBreak='';
        try{ storeSet(KEY_RP,state.report); fillReportForm(); renderPreview(); }catch(e){}
      }
    }

    try{ renderPortalBar(); renderRecords(); renderWorklog(); renderTickets(); monRender(); }catch(e){}
    try{
      if(pageState.open){
        toast(first?('当前门户：'+t):('已切到门户：'+t+(old?('（上一个是 '+old+'）'):'')));
      }
    }catch(e){}
    return true;
  }

  /* 门户名兜底：页面顶部/侧栏写了「当前客户：xxx」时直接取 */
  function portalFromDom(docs){
    var pats=[/当前(?:客户|门户|租户|企业|商家)[：:\s]+([^\s|｜/]{2,30})/,
              /(?:切换|选择)(?:到)?(?:客户|门户|租户)[：:\s]+([^\s|｜/]{2,30})/];
    for(var d=0; d<(docs||[]).length; d++){
      var dd=docs[d];
      if(!dd || !dd.body) continue;
      var bt='';
      try{ bt=(dd.body.innerText||'').slice(0,5000); }catch(e){ continue; }
      for(var p=0; p<pats.length; p++){
        var m=pats[p].exec(bt);
        if(m && m[1] && !/切换|选择|全部|请选择/.test(m[1])) return m[1];
      }
    }
    return '';
  }

  var portalTimer=null, portalBusy=false;
  function portalProbe(){
    if(portalBusy) return;
    portalBusy=true;
    var t='', op='';
    try{
      var docs=[];
      try{ docs=allDocs(); }catch(e){ docs=[document]; }
      /* 页面明写的「当前客户/门户」最可信，优先于存储里的租户字段 */
      t=portalFromDom(docs);
      var id=detectIdentity(docs);
      if(!t) t=id.tenant||'';
      op=id.operator||'';
    }catch(e){}
    portalBusy=false;
    if(t && !tnSame(t, scopeTenant())) portalApply(t, op);
    else try{ renderPortalBar(); }catch(e){}
    try{ tkMenuFix(); }catch(e){}
  }
  function startPortalWatch(){
    if(portalTimer) clearInterval(portalTimer);
    portalTimer=setInterval(function(){ if(!document.hidden) portalProbe(); }, 8000);
    setTimeout(portalProbe, 900);
    if(tkPullTimer) clearInterval(tkPullTimer);
    tkPullTimer=setInterval(function(){ if(!document.hidden) tkPullFromStore(); }, 15000);
    try{ installTkMenuFix(); }catch(e){}
  }

  /* ============ 门户菜单自带的「工单中心」入口是 404，这里给它改到真地址 ============ */
  var TK_HOST_RE=/dep-cloud-fe-ops\.ii-ai\.tech$/i;
  function onTkSite(){ try{ return TK_HOST_RE.test(location.hostname); }catch(e){ return false; } }
  /* 命中的元素：a[href 含 tickets] 或 文字正好是「工单中心」的菜单项（往上找 3 层） */
  function tkMenuHit(el){
    try{
      var n=el, hop=0;
      while(n && hop<4 && n.nodeType===1){
        var tag=(n.tagName||'').toLowerCase();
        if(tag==='a'){
          var h=(n.getAttribute('href')||'');
          if(/(^|\/)tickets?\/?($|[?#])/i.test(h)) return n;
        }
        var tx=(n.textContent||'').replace(/\s+/g,'');
        if(tx==='工单中心') return n;
        n=n.parentElement; hop++;
      }
    }catch(e){}
    return null;
  }
  function tkMenuFix(){
    if(onTkSite()) return;
    try{
      var u=tkUrl(), as=document.querySelectorAll('a[href]');
      for(var i=0;i<as.length;i++){
        var a=as[i];
        if(tkMenuHit(a)!==a) continue;
        if(a.getAttribute('data-owb-tk')===u) continue;
        a.setAttribute('data-owb-tk',u);
        a.setAttribute('href',u); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener');
        a.title='门户原入口 /tickets 是 404，已改到：'+u;
      }
    }catch(e){}
  }
  function installTkMenuFix(){
    try{
      tkMenuFix();
      document.addEventListener('click', function(e){
        /* 我们自己合成的点击不算；已经在工单中心站点上也别插手 */
        if(e.isTrusted===false || onTkSite()) return;
        var hit=tkMenuHit(e.target);
        if(!hit) return;
        e.preventDefault(); e.stopPropagation();
        var u=tkUrl();
        try{ window.open(u,'_blank'); }catch(err){}
        try{ toast('门户这个「工单中心」入口点开是 404，已按实际地址打开'); }catch(err){}
      }, true);
    }catch(e){}
  }

  /* ============ 工单中心：读取工单（「错误详情」的可靠来源） ============ */
  var KEY_T='tickets_v1';
  /* 工单中心的固定地址：门户主机（取数宝）和运维主机（工单中心）不是同一个域名，
     直接用 location.origin+'/tickets' 在门户上打开会 404，所以单独存一个地址。 */
  var KEY_TKB='ticket_base_v1';
  var TK_BASE_DEF='https://dep-cloud-fe-ops.ii-ai.tech';
  function tkBase(){
    var v=String(state.tkBase||'').trim();
    if(!v) return TK_BASE_DEF;
    if(/^\/\//.test(v)) return 'https:'+v;
    if(/^[a-z]+:\/\//i.test(v)) return v.replace(/\/+$/,'');
    if(/^\/+/.test(v)) return TK_BASE_DEF+v;      /* 只填了路径 → 拼默认主机 */
    return 'https://'+v.replace(/\/+$/,'');       /* 只填了域名 → 补协议 */
  }
  function tkUrl(){
    var b=tkBase();
    if(/\/tickets?(\/|$|\?)/i.test(b)) return b;  /* 已经带 /tickets 就不重复拼 */
    return b.replace(/\/+$/,'')+'/tickets';
  }

  /* ===== 工单中心真实接口（页面自己用的那个）=====
     比读表格靠谱：能直接按「创建者 = 当前登录人 + 人工创建 + 指定日期」精确取，
     不用靠页面筛选和翻页。鉴权用页面自己存的 Bearer token。 */
  var TK_API='/ops-api/1.0.0/work-order/page';
  var KEY_TKME='tk_me_v1';
  function tkApiHost(){
    try{ return new URL(tkBase(), location.href).origin; }catch(e){ return TK_BASE_DEF; }
  }
  /* 工单中心把登录人放在自己的 localStorage：ops_userId / ops_name / ops_token */
  function tkOpsCtx(){
    var o={tok:'',uid:'',name:''};
    try{
      o.tok=String(localStorage.getItem('ops_token')||'');
      o.uid=String(localStorage.getItem('ops_userId')||'');
      o.name=String(localStorage.getItem('ops_name')||localStorage.getItem('ops_account')||'');
    }catch(e){}
    return o;
  }
  /* 当前登录人：优先用工单中心登录态里的账号名，其次门户识别的运维，最后允许手填覆盖 */
  function tkMe(){
    var v='';
    try{ v=String(storeGet(KEY_TKME,'')||'').trim(); }catch(e){}
    if(v) return v;
    var c=tkOpsCtx();
    return c.name || (state.portal&&state.portal.operator) || '';
  }
  function tkSetMe(v){ try{ storeSet(KEY_TKME,String(v||'').trim()); }catch(e){} }

  /* 要取哪一天的工单：默认就是今天；只有在日报里手动改过日期时，才跟着那个日期走 */
  function tkTargetDay(){
    var ov='';
    try{ ov=String(storeGet('tk_day_v1','')||''); }catch(e){}
    if(/^\d{4}-\d{2}-\d{2}$/.test(ov)) return ov;
    return todayStr();
  }
  function tkDayOf(s){
    var m=/(\d{4})[-\/年.](\d{1,2})[-\/月.](\d{1,2})/.exec(String(s||''));
    if(!m) return '';
    return m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2);
  }
  function tkTimeOf(s){
    var m=/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(s||''));
    if(m) return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)).getTime();
    var d=tkDayOf(s);
    if(d) return new Date(d.replace(/-/g,'/')+' 00:00:00').getTime();
    return 0;
  }
  function tkSameName(a,b){
    function n(x){ return String(x||'').replace(/[\s\u00a0]+/g,'').replace(/[（(].*$/,'').toLowerCase(); }
    var x=n(a), y=n(b);
    if(!x||!y) return false;
    return x===y || (x.length>=2 && y.length>=2 && (x.indexOf(y)>=0 || y.indexOf(x)>=0));
  }

  /* 把某天的工单按页拉全（100/页，最多 8 页；当天一般 1~7 页） */
  function tkPullDay(day){
    var ctx=tkOpsCtx();
    if(!ctx.tok) return Promise.reject(new Error('本页没有工单中心的登录态'));
    var base=tkApiHost(), all=[], page=1, pages=1, total=0;
    function one(){
      var body={ pageNo:page, pageSize:100, issueTypes:[], statuses:[], createModes:['MANUAL'],
                 sortField:'createTime', sortOrder:'descend',
                 createStartDate:day, createEndDate:day };
      var p=pageFetch(base+TK_API, { method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+ctx.tok },
        body:JSON.stringify(body) }).then(function(r){ return r.json(); }).then(function(j){
        if(!j || !j.bizData) throw new Error((j&&j.msg)||'工单接口返回异常');
        var b=j.bizData, recs=b.records||[];
        pages=parseInt(b.pages||1,10)||1;
        total=parseInt(b.total||0,10)||total;
        all=all.concat(recs);
        if(page<pages && page<8 && all.length<800){ page++; return one(); }
        return { records:all, pages:pages, total:total||all.length };
      });
      /* 接口卡住就放弃，交给读页面那条路，别让「同步工单」一直转 */
      var to=new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('工单接口超时')); }, 15000); });
      return Promise.race([p,to]);
    }
    return one();
  }

  function tkItemFromOrder(o){
    var ten='';
    try{ ten=(o.impactTenantNames&&o.impactTenantNames[0])||o.tenantName||''; }catch(e){}
    ten=String(ten||'').replace(/^\s*\d+\s*[-－]\s*/,'');
    var it={
      id:String(o.id||''), orderNo:String(o.orderNo||''),
      title:tkClean(o.title), type:tkClean(o.issueTypeName),
      mode:String(o.createMode||''),
      way:(o.createMode==='AUTO'?'系统自动上报':'人工创建'),
      conn:tkClean(o.connectorName),
      desc:tkClean(o.description).slice(0,600),
      err:tkClean(o.errorDetail).slice(0,600),
      status:tkClean(o.statusName),
      creator:tkClean(o.creatorName), creatorId:String(o.creatorId||''),
      ctime:String(o.createTime||'').replace('T',' '),
      tenant:tkClean(ten), plan:tkClean(o.planName),
      /* 所属租户 / 影响租户都留下：同步一次全租户，展示时按当前门户再筛 */
      tname:tkClean(o.tenantName),
      imp:(function(){ try{ return (o.impactTenantNames||[]).map(tkClean); }catch(e){ return []; } })(),
      tenantId:String(o.tenantId||'')
    };
    it.key=it.title+'#'+it.id;
    return it;
  }

  /* 只留「我 + 人工 + 当天」；顺手记下被排掉多少，界面上说清楚 */
  function tkPickMine(all, me, day){
    var s={raw:all.length, auto:0, other:0, otherDay:0, noTime:0, me:me||'', day:day||'', mine:0};
    var uid=(tkOpsCtx().uid||''), mine=[];
    all.forEach(function(t){
      if(t.mode==='AUTO' || /系统|自动/.test(t.way||'')){ s.auto++; return; }
      var isMe=tkSameName(t.creator, me) || (uid && t.creatorId && t.creatorId===uid);
      if(me && t.creator && !isMe){ s.other++; return; }
      var d=tkDayOf(t.ctime);
      if(d && day && d!==day){ s.otherDay++; return; }
      if(!d) s.noTime++;
      mine.push(t);
    });
    s.mine=mine.length;
    return { items:mine, meta:s };
  }

  function tkTxt(el){ return (el && (el.innerText||el.textContent)||'').replace(/\u00a0/g,' ').trim(); }
  /* 「—」「-」「暂无」这类占位符当空处理，避免把空报错写进记录 */
  function tkClean(v){
    v=String(v==null?'':v).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    if(/^[-—–~\-·.．]+$/.test(v)) return '';
    if(/^(暂无|无|空|没有|N\/A|n\/a|null|undefined)$/i.test(v)) return '';
    return v;
  }
  function nh(s){ return String(s==null?'':s).replace(/[\s\u00a0]+/g,'').replace(/[▲▼↑↓]/g,''); }

  /* 是不是工单中心页面 */
  function isTicketPage(){
    try{
      var p=(location.pathname||'').toLowerCase();
      if(/ticket|workorder|gongdan|工单/.test(p)) return true;
      var t=(document.body&&document.body.innerText)||'';
      return /工单概览/.test(t) && /工单列表/.test(t);
    }catch(e){ return false; }
  }

  /* 表头 → 列下标（工单列表的常见列名） */
  function tkIdxMap(heads){
    var ix={title:-1,type:-1,way:-1,conn:-1,desc:-1,err:-1,status:-1,op:-1};
    for(var i=0;i<heads.length;i++){
      var h=heads[i];
      if(ix.title<0 && /^(标题|工单标题|任务标题|主题)$/.test(h)) ix.title=i;
      if(ix.type<0 && /问题类型|工单类型/.test(h)) ix.type=i;
      if(ix.way<0 && /创建方式|来源/.test(h)) ix.way=i;
      if(ix.conn<0 && /连接器/.test(h)) ix.conn=i;
      if(ix.desc<0 && /问题描述|问题说明|描述/.test(h)) ix.desc=i;
      if(ix.err<0 && /错误详情|报错详情|错误信息|异常详情/.test(h)) ix.err=i;
      if(ix.status<0 && /状态/.test(h)) ix.status=i;
      if(ix.op<0 && /^操作$/.test(h)) ix.op=i;
    }
    return ix;
  }

  function tkMake(vals, ix, el){
    function g(k){ var i=ix[k]; return (i>=0 && vals[i]!=null) ? tkClean(String(vals[i])) : ''; }
    var t={ title:g('title'), type:g('type'), way:g('way'), conn:g('conn'),
            desc:g('desc'), err:g('err'), status:g('status') };
    t.key=t.title;
    if(el) t.el=el;
    return t;
  }

  /* 去掉表头残留行、空标题、重复项 */
  function filterTk(items){
    var seen={}, out=[];
    for(var i=0;i<(items||[]).length;i++){
      var t=items[i];
      if(!t || !t.title) continue;
      var tt=String(t.title).trim();
      if(!tt || /^(标题|操作|暂无数据|没有数据)$/.test(tt)) continue;
      if(/^(问题类型|错误详情|状态)$/.test(t.type||'') ) continue;
      var k=tt+'|'+(t.type||'');
      if(seen[k]) continue; seen[k]=1;
      var o={ title:tt.slice(0,90), type:tkClean(t.type), way:tkClean(t.way), conn:tkClean(t.conn),
              desc:tkClean(t.desc).slice(0,600), err:tkClean(t.err).slice(0,600), status:tkClean(t.status), key:tt };
      out.push(o);
    }
    return out;
  }

  /* 原生 table */
  function tkFromTable(tbl){
    var heads=[], hrow=null;
    var hs=tbl.querySelectorAll('thead tr:first-child th, thead tr:first-child td');
    if(hs.length){
      hrow=hs[0].parentElement;
      for(var i=0;i<hs.length;i++) heads.push(nh(tkTxt(hs[i])));
    }else if(tbl.rows && tbl.rows.length){
      hrow=tbl.rows[0];
      for(var c=0;c<hrow.cells.length;c++) heads.push(nh(tkTxt(hrow.cells[c])));
    }else return null;
    var ix=tkIdxMap(heads);
    if(ix.title<0 || (ix.status<0 && ix.err<0)) return null;
    var rows=[], tb=(tbl.tBodies&&tbl.tBodies[0])?tbl.tBodies[0].rows:tbl.rows;
    for(var r=0;r<tb.length;r++){
      var tr=tb[r]; if(!tr || tr===hrow) continue;
      if(!tr.cells || tr.cells.length<3) continue;
      if(tr.querySelectorAll('th').length>=3 && tr.querySelectorAll('td').length<2) continue;
      var vals=[]; for(var k=0;k<tr.cells.length;k++) vals.push(tkTxt(tr.cells[k]));
      rows.push(tkMake(vals, ix, tr));
    }
    return {items:filterTk(rows)};
  }

  /* div 伪表格：先找表头行，再按 x 坐标把每行单元格对齐到列 */
  function tkFindHeadRow(doc){
    var best=null, bs=0, cands=[];
    try{ cands=doc.querySelectorAll('tr,[role="row"],div,li'); }catch(e){ return null; }
    for(var i=0;i<cands.length && i<5000;i++){
      var el=cands[i], ch=el.children;
      if(!ch || ch.length<5 || ch.length>13) continue;
      var heads=[], bad=false;
      for(var c=0;c<ch.length;c++){
        var h=nh(tkTxt(ch[c]));
        if(h.length>12){ bad=true; break; }
        heads.push(h);
      }
      if(bad) continue;
      var m=tkIdxMap(heads), sc=0;
      if(m.title>=0) sc+=3; if(m.type>=0) sc+=2;
      if(m.err>=0) sc+=2;   if(m.desc>=0) sc+=1;
      if(m.status>=0) sc+=2; if(m.op>=0) sc+=1;
      if(sc>bs){ bs=sc; best={row:el, ix:m}; }
    }
    return bs>=7?best:null;
  }

  function tkRowsNear(headRow){
    var out=[];
    function scan(box){
      if(!box) return;
      var ch=box.children;
      for(var i=0;i<ch.length;i++){
        var x=ch[i];
        if(x===headRow) continue;
        if(!x.children || x.children.length<3) continue;
        var t=tkTxt(x);
        if(!t || t.length<8) continue;
        if(nh(t)===nh(tkTxt(headRow))) continue;
        out.push(x);
      }
    }
    scan(headRow.parentElement);
    if(!out.length && headRow.parentElement) scan(headRow.parentElement.nextElementSibling);
    if(!out.length && headRow.parentElement && headRow.parentElement.parentElement){
      var sibs=headRow.parentElement.parentElement.children;
      for(var i=0;i<sibs.length;i++){ if(sibs[i]!==headRow.parentElement) scan(sibs[i]); }
    }
    return out;
  }

  function tkAlign(headCells, rowCells){
    var hx=[];
    for(var i=0;i<headCells.length;i++){
      var r=null; try{ r=headCells[i].getBoundingClientRect(); }catch(e){}
      hx.push(r && r.width ? {left:r.left,width:r.width} : null);
    }
    var vals=new Array(headCells.length);
    for(var c=0;c<rowCells.length;c++){
      var cell=rowCells[c], cr=null;
      try{ cr=cell.getBoundingClientRect(); }catch(e){}
      var k=-1, bestD=1e9;
      if(cr && cr.width){
        for(var h=0;h<hx.length;h++){
          if(!hx[h]) continue;
          var d=Math.abs(hx[h].left-cr.left);
          if(d<bestD){ bestD=d; k=h; }
        }
        if(bestD>Math.max(80, (cr.width||0)*0.8)) k=-1;
      }
      if(k<0) k=c;
      if(k<headCells.length && vals[k]==null) vals[k]=tkTxt(cell);
    }
    return vals;
  }

  function tkFromDom(doc){
    var d=doc||document, items=[];
    var tabs;
    try{ tabs=d.querySelectorAll('table'); }catch(e){ tabs=[]; }
    for(var t=0;t<tabs.length;t++){
      var r=null; try{ r=tkFromTable(tabs[t]); }catch(e){ r=null; }
      if(r && r.items.length) items=items.concat(r.items);
    }
    if(items.length) return {items:filterTk(items), src:'DOM-table'};
    var hd=null; try{ hd=tkFindHeadRow(d); }catch(e){ hd=null; }
    if(hd){
      var headCells=[];
      for(var c=0;c<hd.row.children.length;c++) headCells.push(hd.row.children[c]);
      var rows=tkRowsNear(hd.row);
      for(var i=0;i<rows.length && i<400;i++){
        items.push(tkMake(tkAlign(headCells, rows[i].children), hd.ix, rows[i]));
      }
      if(items.length) return {items:filterTk(items), src:'DOM-div'};
    }
    return {items:[], src:''};
  }

  /* 同源接口：从 performance 里找出工单列表的 XHR（带着你当时的筛选条件） */
  function tkApiUrls(){
    var seen={}, out=[];
    try{
      var es=performance.getEntriesByType('resource')||[];
      for(var i=0;i<es.length;i++){
        var n=es[i].name||'';
        if(!/^https?:/i.test(n)) continue;
        if(!/ticket|workorder|gongdan/i.test(n)) continue;
        if(seen[n]) continue; seen[n]=1;
        out.push({url:n, at:es[i].startTime||0});
      }
    }catch(e){}
    out.sort(function(a,b){ return b.at-a.at; });
    return out.slice(0,6).map(function(x){ return x.url; });
  }

  function tkPickArrays(node, acc, depth){
    if(!node || depth>6 || acc.length>40) return;
    if(Object.prototype.toString.call(node)==='[object Array]'){
      if(node.length && node[0] && typeof node[0]==='object') acc.push(node);
      for(var i=0;i<node.length && i<3;i++) tkPickArrays(node[i], acc, depth+1);
      return;
    }
    if(typeof node!=='object') return;
    for(var k in node){
      if(!Object.prototype.hasOwnProperty.call(node,k)) continue;
      var v=node[k];
      if(v && typeof v==='object') tkPickArrays(v, acc, depth+1);
    }
  }

  function tkPick(o, pats){
    var k, p, v, i;
    for(i=0;i<pats.length;i++){
      p=pats[i];
      for(k in o){
        if(!Object.prototype.hasOwnProperty.call(o,k)) continue;
        if(k.toLowerCase()===p){ v=o[k]; if(v!=null && v!=='') return v; }
      }
    }
    for(i=0;i<pats.length;i++){
      p=pats[i];
      for(k in o){
        if(!Object.prototype.hasOwnProperty.call(o,k)) continue;
        if(k.toLowerCase().indexOf(p)>=0){ v=o[k]; if(v!=null && v!=='') return v; }
      }
    }
    return '';
  }

  function tkFromObj(o){
    if(!o || typeof o!=='object') return null;
    var t={
      title:tkClean(tkPick(o,['title','tickettitle','subject','workordertitle','name'])),
      type:tkClean(tkPick(o,['problemtypename','problemtype','tickettypename','tickettype','type','category'])),
      way:tkClean(tkPick(o,['createtypename','createtype','createway','createmode','source'])),
      conn:tkClean(tkPick(o,['connectorname','connector','conn_name','connectornamecn'])),
      desc:tkClean(tkPick(o,['problemdesc','problemdescription','description','desc','summary','content'])),
      err:tkClean(tkPick(o,['errordetail','errdetail','errormessage','errormsg','failreason','errorreason','errortext','error'])),
      status:tkClean(tkPick(o,['statusname','statuslabel','statustext','status','state','ticketstatus']))
    };
    if(!t.title) return null;
    if(/^\d+$/.test(t.status)) t.status='';
    return t;
  }

  function tkFromApiJson(json){
    var arrs=[]; try{ tkPickArrays(json, arrs, 0); }catch(e){ return []; }
    var best=null, bs=0;
    for(var i=0;i<arrs.length;i++){
      var a=arrs[i];
      if(!a.length) continue;
      var keys=Object.keys(a[0]||{}).map(function(k){ return k.toLowerCase(); }).join('|');
      var s=0;
      if(/title|subject|name/.test(keys)) s+=2;
      if(/status|state/.test(keys)) s+=2;
      if(/error|err|reason|detail|desc/.test(keys)) s+=2;
      s+=Math.min(3, Math.floor(a.length/8));
      if(s>bs){ bs=s; best=a; }
    }
    if(!best || bs<4) return [];
    var out=[]; for(var j=0;j<best.length;j++){ var t=tkFromObj(best[j]); if(t) out.push(t); }
    return filterTk(out);
  }

  function tkFetchJson(url, ms){
    return new Promise(function(res, rej){
      var done=false;
      var tm=setTimeout(function(){ if(!done){ done=true; rej(new Error('timeout')); } }, ms||4000);
      try{
        pageFetch(url,{ credentials:'include', headers:{ 'Accept':'application/json, text/plain, */*' } })
          .then(function(r){ return r.text(); })
          .then(function(txt){
            if(done) return; done=true; clearTimeout(tm);
            var j=null; try{ j=JSON.parse(txt); }catch(e){ rej(new Error('notjson')); return; }
            res(j);
          })
          .catch(function(e){ if(done) return; done=true; clearTimeout(tm); rej(e); });
      }catch(e){ if(!done){ done=true; clearTimeout(tm); rej(e); } }
    });
  }

  function tkPageKeys(url){
    try{
      var u=new URL(url, location.href), pk=null, sk=null;
      var pkeys=['page','pageno','pagenum','current','currentpage','pagenumber','pageindex'];
      var skeys=['size','pagesize','limit','perpage','rows','count'];
      u.searchParams.forEach(function(v,k){
        var lk=k.toLowerCase();
        if(!pk && pkeys.indexOf(lk)>=0) pk=k;
        if(!sk && skeys.indexOf(lk)>=0) sk=k;
      });
      return {u:u, pk:pk, sk:sk};
    }catch(e){ return null; }
  }

  var tkBusy=false;

  /* 保存 + 补全 + 刷新（缓存带门户：工单只对同门户的记录生效）
     pool：当天全部工单（含系统自动上报、别人创建的），只用来给运行记录补「错误详情」，不进日报 */
  function tkSave(items, src, extra){
    extra=extra||{};
    var pool=(extra.pool||items||[]).slice(0,400).map(function(t){
      return { title:t.title||'', desc:String(t.desc||'').slice(0,260), err:String(t.err||'').slice(0,260),
               status:t.status||'', plan:t.plan||'', tenant:t.tenant||'', way:t.way||'',
               tname:t.tname||'', imp:(t.imp||[]).slice(0,4) };
    });
    /* 缓存不再绑定某个门户：存的是「我 + 人工 + 当天」的全部租户，
       工作台打开哪个门户就只取哪个租户（tkScopeItems）。 */
    state.tickets={ at:Date.now(), src:src||'', tenant:'', items:(items||[]).slice(0,600),
                    pool:pool, meta:extra.meta||null };
    try{ storeSet(KEY_T, state.tickets); }catch(e){}
  }

  /* 历史记录清理（每次同步工单时执行）：
     - 历史未解决：保留（还要继续跟）
     - 历史已解决：本次先留一份让你看到，下次同步删除
     - 只动脚本自动生成的记录（auto / autoGen）；手动新增、编辑过、改过状态的不动 */
  function pruneHistResolved(){
    var out={marked:0, removed:0};
    var day=tkTargetDay();
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)) return out;
    var keep=[];
    (state.records||[]).forEach(function(r){
      if(!r) return;
      if(!(r.auto||r.autoGen) || r.edited){ keep.push(r); return; }
      var rd=(r.kind==='ticket')
        ? (dayOf(r.createdAt)||tkDayOf(r.ctime||''))
        : (String(r.runDay||'').slice(0,10)||dayOf(r.createdAt));
      if(!/^\d{4}-\d{2}-\d{2}$/.test(rd) || rd>=day){ keep.push(r); return; }
      var done=stResolved(r.status)||tkIsDone(r.ticketStatus);
      if(!done){ if(r.histDoneSeen) delete r.histDoneSeen; keep.push(r); return; }
      if(r.histDoneSeen){ out.removed++; return; }
      r.histDoneSeen=1; out.marked++; keep.push(r);
    });
    if(out.marked||out.removed){
      state.records=keep;
      try{ storeSet(KEY_R,state.records); }catch(e){}
    }
    return out;
  }
  function histPruneMsg(pr){
    if(!pr) return '';
    var s='';
    if(pr.removed) s+='，清理历史已解决 '+pr.removed+' 条';
    if(pr.marked) s+='，历史已解决 '+pr.marked+' 条（下次同步清理）';
    return s;
  }

  function tkFinish(src, items, err, manual, cb, extra){
    tkBusy=false;
    if(items && items.length){
      tkSave(items, src, extra);
      var mine=tkScopeItems(items);
      var n=(state.tkFill===false)?0:applyTicketsToRecords(mine);
      var nr=autoRegisterTickets(mine);      /* 只把「当前租户」的人工工单并进「工单」类 */
      var pr=pruneHistResolved();            /* 历史已解决：留一次，下次同步清掉 */
      try{ renderTickets(); renderRecords(); renderWorklog(); }catch(e){}
      if(manual) toast('已读到 '+items.length+' 条我的工单，本租户 '+mine.length+' 条（'+src+'）'
        +(nr?('，登记 '+nr+' 条'):'')+(n?('，补全 '+n+' 条报错'):'')+histPruneMsg(pr));
    }else{
      /* 接口拉成功但一条都没有（当天该租户没有我的工单）：也要覆盖旧缓存，
         否则界面上会一直挂着前一天 / 别的租户的工单，看着像没同步 */
      if(extra && extra.meta){ tkSave([], src, extra); }
      var pr0=pruneHistResolved();
      try{ renderTickets(); renderRecords(); renderWorklog(); }catch(e){}
      if(manual) toast((err||'没读到工单')+histPruneMsg(pr0));
    }
    if(cb) cb({items:items||[], src:src, err:err});
  }

  /* 同步工单：接口优先（含分页），失败退回读表格 DOM */
  /* 跨标签页：工单中心在别的标签页抓到新工单后，本页自动取过来并补报错 */
  var tkPullTimer=null;
  function tkPullFromStore(){
    try{
      var st=storeGet(KEY_T, null);
      if(!st || !st.items || !st.items.length) return;
      var cur=(state.tickets&&state.tickets.at)||0;
      if((st.at||0) <= cur) return;
      state.tickets=st;
      var mine2=tkScopeItems(st.items);
      var n=(state.tkFill===false)?0:applyTicketsToRecords(mine2);
      var nr=autoRegisterTickets(mine2);
      var pr2=pruneHistResolved();
      try{ renderTickets(); renderRecords(); renderWorklog(); }catch(e){}
      if(n||nr||pr2.removed) toast('工单中心有新数据'+(nr?('，登记 '+nr+' 条工单'):'')+(n?('，补全 '+n+' 条报错'):'')+histPruneMsg(pr2));
    }catch(e){}
  }

  function syncTickets(manual, cb){
    if(tkBusy){ if(manual) toast('正在同步工单，请稍候…'); return; }
    tkBusy=true;
    if(!isTicketPage()){
      /* 本页不是工单中心：工单由另一个标签页的工单中心抓取，存的是全局油猴存储，
         这里必须重新读一次存储（内存里的 state.tickets 是页面刚打开时的旧快照，永远拿不到新数据） */
      var st=null;
      try{ st=storeGet(KEY_T, null); }catch(e){ st=null; }
      if(st && st.items && st.items.length){
        tkBusy=false;
        state.tickets=st;
        var mine1=tkScopeItems(st.items);
        var n1=(state.tkFill===false)?0:applyTicketsToRecords(mine1);
        var nr1=autoRegisterTickets(mine1);
        var pr1=pruneHistResolved();
        try{ renderTickets(); renderRecords(); renderWorklog(); }catch(e){}
        if(manual) toast('已取到工单中心最新 '+st.items.length+' 条，本租户 '+mine1.length+' 条'+(nr1?('，登记 '+nr1+' 条'):'')+(n1?('，补全 '+n1+' 条报错'):'')+histPruneMsg(pr1));
        if(cb) cb({items:st.items, src:'cache', err:''});
        return;
      }
      var rc=state.tickets||{}, cached=rc.items||[];
      var emsg=cached.length?'':((rc.meta&&rc.meta.day)
        ? ('已同步 '+rc.meta.day+'：当前租户当天没有你的人工工单')
        : '工单中心还没抓到数据：在另一个标签页打开「工单中心」并停留 3 秒（或在那页点「同步工单」），之后本页会自动带过来');
      tkFinish('cache', cached, emsg, manual, cb);
      return;
    }
    /* ① 首选工单中心自己的接口：能按「当前登录人 + 人工创建 + 当天」精确取，
          不用管页面当时筛选的是什么、也不用翻页点按钮 */
    if(tkOpsCtx().tok){
      var day0=tkTargetDay(), cur0=state.tickets||{};
      /* 自动同步 5 分钟内不重复拉（当天数据不会变那么快），手动点「同步工单」永远真拉 */
      if(!manual && cur0.meta && cur0.meta.day===day0 && (Date.now()-(cur0.at||0))<300000){
        tkBusy=false;
        if(cb) cb({items:cur0.items||[], src:'cache', err:''});
        return;
      }
      tkPullDay(day0).then(function(r){
        var all=(r.records||[]).map(tkItemFromOrder).filter(function(t){ return !!t.title; });
        var f=tkPickMine(all, tkMe(), day0);
        var msg='';
        if(!f.items.length){
          msg='当天没有你的人工工单（共抓到 '+f.meta.raw+' 条：系统自动 '+f.meta.auto
             +'、他人创建 '+f.meta.other+'、其它日期 '+f.meta.otherDay+'）';
        }
        tkFinish('接口·我的工单', f.items, msg, manual, cb, {pool:all, meta:f.meta});
      }).catch(function(){
        tryDom();   /* 接口不通（没有登录态 / 接口改版）→ 退回读页面表格 */
      });
      return;
    }

    var urls=[];
    try{ urls=tkApiUrls(); }catch(e){ urls=[]; }

    function tryDom(){
      setTimeout(function(){
        var docs=[];
        try{ docs=allDocs(); }catch(e){ docs=[document]; }
        for(var d=0; d<docs.length; d++){
          var r=null;
          try{ r=tkFromDom(docs[d]); }catch(e){ r=null; }
          if(r && r.items.length){ tkFinish(r.src, r.items, '', manual, cb); return; }
        }
        tkFinish('', [], '没读到工单：页面可能还没加载完，或表格结构变了（点“诊断”把内容发我）', manual, cb);
      }, 150);
    }

    var i=0;
    function tryApi(){
      if(i>=urls.length){ tryDom(); return; }
      var u=urls[i++];
      tkFetchJson(u, 4000).then(function(json){
        var items=tkFromApiJson(json);
        if(!items.length){ tryApi(); return; }
        withPages(u, json, items);
      }).catch(function(){ tryApi(); });
    }

    /* 接口是分页的：按 total 和当前 page/size 继续拉完 */
    function withPages(url, json, first){
      var pp=tkPageKeys(url), total=0;
      try{ var m=/"total"\s*:\s*(\d+)/i.exec(JSON.stringify(json)); if(m) total=parseInt(m[1],10)||0; }catch(e){}
      if(!pp || !pp.pk || !pp.sk || !total || first.length>=total || total>1500){
        tkFinish('接口', first, '', manual, cb); return;
      }
      var size=parseInt(pp.u.searchParams.get(pp.sk),10)||first.length||20;
      var pages=Math.min(30, Math.ceil(total/size));
      var all=first.slice(), p=parseInt(pp.u.searchParams.get(pp.pk),10)||1, guard=0;
      (function next(){
        p++;
        if(p>pages || guard++>30){ tkFinish('接口', all, '', manual, cb); return; }
        var nu=new URL(pp.u.toString()); nu.searchParams.set(pp.pk, String(p));
        tkFetchJson(nu.toString(), 4000).then(function(j){
          var more=tkFromApiJson(j);
          if(!more.length){ tkFinish('接口', all, '', manual, cb); return; }
          all=all.concat(more);
          next();
        }).catch(function(){ tkFinish('接口', all, '', manual, cb); });
      })();
    }

    tryApi();
  }

  /* ---------- 工单 → 记录：匹配与补全 ---------- */
  function planOf(r){
    if(r && r.taskName) return String(r.taskName);
    var m=/计划「([^」]+)」/.exec((r&&r.content)||'');
    return m?m[1]:'';
  }

  function matchTicket(r, items){
    var plan=planOf(r), shop=r.taskShop||'';
    if(!plan && !shop && !r.ticket) return null;
    var best=null, bs=0;
    for(var i=0;i<items.length;i++){
      var t=items[i];
      if(!t || !t.title) continue;
      var s=0;
      if(r.ticket && r.ticket===t.title) s+=9;
      if(plan && t.title.indexOf(plan)>=0) s+=6;
      else if(plan && plan.length>5 && plan.indexOf(t.title)>=0) s+=4;
      if(shop && shop.length>2 && t.title.indexOf(shop)>=0) s+=3;
      if(shop && shop.length>2 && (t.desc||'').indexOf(shop)>=0) s+=1;
      if(t.err) s+=1;
      if(s>bs){ bs=s; best=t; }
    }
    return bs>=6?best:null;
  }

  /* 把工单的「错误详情」补进未结案记录；返回补了几条。只补当前门户的记录 */
  /* ===== 租户筛选：缓存存「我的 + 人工 + 当天」全部租户，工作台只认当前门户那几条 ===== */
  function tkTenantHit(t, ten){
    if(!t || !ten) return true;
    var names=[];
    if(t.tname) names.push(t.tname);
    if(t.tenant) names.push(t.tenant);
    if(t.imp && t.imp.length) names=names.concat(t.imp);
    if(!names.length) return true;          /* 工单没写租户：留着，宁多勿漏 */
    for(var i=0;i<names.length;i++){ if(tnSame(names[i], ten)) return true; }
    return false;
  }
  function tkScopeItems(items){
    items=items||(state.tickets&&state.tickets.items)||[];
    var ten=scopeTenant();
    if(!ten || state.scopeAll) return items;
    return items.filter(function(t){ return tkTenantHit(t, ten); });
  }
  function tkOtherTenant(items){
    items=items||[];
    var ten=scopeTenant();
    if(!ten || state.scopeAll) return 0;
    var n=0;
    items.forEach(function(t){ if(t && !tkTenantHit(t,ten)) n++; });
    return n;
  }

  function applyTicketsToRecords(items){
    var n=0;
    /* 补错用抓到的工单池，但只取当前门户租户的，避免把别的客户的报错补进来 */
    var pool=(state.tickets&&state.tickets.pool&&state.tickets.pool.length)?state.tickets.pool:(items||[]);
    var ten0=scopeTenant();
    if(ten0 && !state.scopeAll){
      pool=pool.filter(function(t){ return tkTenantHit(t, ten0); });
    }
    (state.records||[]).forEach(function(r){
      if(!r || stResolved(r.status) || !inScope(r)) return;
      var t=null;
      try{ t=matchTicket(r, pool); }catch(e){ t=null; }
      if(!t) return;
      var changed=false;
      if(r.ticket!==t.title){ r.ticket=t.title; changed=true; }
      if(t.status && r.ticketStatus!==t.status){ r.ticketStatus=t.status; changed=true; }
      if(t.err && r.err!==t.err){ r.err=t.err; changed=true; }
      if(!r.err && !t.err && t.desc && (!r.risk || r.risk.length<8)){ r.risk='工单：'+t.desc; changed=true; }
      /* 工单登记来的记录：工单已完成就跟着结案，日报按「已解决」统计；
         自动监测的记录以「运行记录」两列状态为准，不被工单状态覆盖 */
      if(tkIsDone(t.status) && !stResolved(r.status) && /^\[工单\]/.test(r.content||'')){
        r.status='已处理'; r.resolvedAt=Date.now();
        r.note='工单已完成：'+nowTime()+'（自动结案）';
        changed=true;
      }
      if(changed) n++;
    });
    if(n){ try{ storeSet(KEY_R,state.records); }catch(e){} }
    return n;
  }

  /* 一条工单登记成工作记录（归属工单上的客户）；quiet=true 时不弹提示（批量登记用） */
  function addTicketRecord(t, quiet){
    if(!t || !t.title) return false;
    /* 同一条工单已经有「工单」记录：不再新建，把错误详情补到原记录上。
       注意只跟 kind=ticket 的去重：运行记录（运维）即使关联了同一条工单，也要各算一类。
       有工单编号(orderNo)就按编号认，同标题不同编号（同计划不同连接器）是两条工单 */
    for(var i=0;i<state.records.length;i++){
      var ex=state.records[i];
      if(!ex || ex.kind!=='ticket') continue;
      var same=t.orderNo ? (ex.orderNo===t.orderNo) : (ex.ticket===t.title);
      if(!same) continue;
      var ch=false;
      if(t.err && ex.err!==t.err){ ex.err=t.err; ch=true; }
      if(t.status && ex.ticketStatus!==t.status){ ex.ticketStatus=t.status; ch=true; }
      if(ch){ try{ storeSet(KEY_R,state.records); }catch(e){} if(!quiet) renderRecords(); }
      if(!quiet) toast(ch?'已把这条工单的错误详情补进原记录':'这条工单已经登记过了');
      return false;
    }
    var cust=(t.tenant)||(state.tickets&&state.tickets.tenant) || scopeTenant() || (state.report&&state.report.clientName)||'';
    if(!cust) cust='未命名';
    var ty=t.type||'', cat='平台异常';
    if(/连接器/.test(ty)) cat='连接器异常';
    else if(/店铺|门店/.test(ty)) cat='店铺异常';
    var risk=(t.desc||'');
    if(t.conn) risk=(risk?risk+'；':'')+'连接器：'+t.conn;
    var stTk=tkIsDone(t.status)?'已处理':(/处理中|验证中|跟进|排查/.test(String(t.status||''))?'处理中':'待处理');
    var rec={
      id:uid(), customer:cust, tenant:cust, worktype:'工单', kind:'ticket',
      content:'[工单] '+t.title,
      hours:String(randHandleHours()),
      status:stTk, category:cat,
      risk:risk, err:t.err||'',
      createdAt:tkTimeOf(t.ctime)||Date.now(), auto:false, autoGen:true,
      ticket:t.title, ticketStatus:t.status||'', orderNo:t.orderNo||''
    };
    if(stTk==='已处理'){ rec.resolvedAt=Date.now(); rec.note='工单已完成（同步时自动结案）'; }
    state.records.push(rec);
    return true;
  }

  /* 我的人工工单自动并进记录（工单类）：同标题已登记过的会跳过，重复调用不会重复建 */
  function autoRegisterTickets(items){
    var n=0;
    (items||[]).forEach(function(t){
      if(!t || !t.title) return;
      try{ if(addTicketRecord(t, true)) n++; }catch(e){}
    });
    if(n){
      try{ storeSet(KEY_R,state.records); }catch(e){}
      try{ capHoursByCustomer(); }catch(e){}
    }
    return n;
  }

  function addOpenTickets(){
    var items=(state.tickets&&state.tickets.items)||[];
    var tTen=(state.tickets&&state.tickets.tenant)||'';
    if(tTen && scopeTenant() && !tnSame(tTen, scopeTenant())){
      toast('工单缓存属于门户「'+tTen+'」，先切到该门户或点「同步工单」'); return;
    }
    if(!items.length){ toast('还没有工单，先点「同步工单」'); return; }
    var n=0;
    items.forEach(function(t){
      var s=String(t.status||'');
      if(/已完成|已解决|已关闭|已处理/.test(s)) return;
      if(addTicketRecord(t)) n++;
    });
    if(n){
      storeSet(KEY_R,state.records);
      var cp=capHoursByCustomer();
      renderRecords(); renderWorklog(); renderTickets();
      toast('已登记 '+n+' 条工单'+(cp.changed?'（已按客户 2 小时上限重算工时）':''));
    }else toast('未完成工单都已登记过');
  }

  /* ---------- 工单卡片渲染 ---------- */
  function tkIsDone(s){ return /已完成|已解决|已关闭|已处理/.test(String(s||'')); }

  function renderTickets(){
    var box=S('owb-tk-list'), st=S('owb-tk-state'), dot=S('owb-tk-dot');
    if(!box) return;
    var rec=state.tickets||{items:[]}, all=rec.items||[], meta=rec.meta||null;
    var items=tkScopeItems(all), cut=tkOtherTenant(all), ten=scopeTenant();
    if(st){
      if(items.length){
        var d=new Date(rec.at||Date.now());
        st.textContent='本租户工单 '+items.length+' 条'
          +(cut?(' · 其它租户 '+cut+' 条已忽略'):'')
          +(meta&&meta.day?(' · '+meta.day.slice(5)):'')
          +' · '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
      }else if(all.length){
        st.textContent='当前门户无工单（已忽略其它租户 '+all.length+' 条）';
      }else if(meta && meta.day){
        st.textContent='已同步 · 当天 0 条';
      }else st.textContent='未同步';
    }
    if(dot) dot.className=(items.length?'owb-dot on':'owb-dot');
    if(!items.length){
      box.innerHTML='<div style="color:#94a3b8;font-size:11px;padding:6px 2px;line-height:1.7">'
        +(all.length
          ? '已同步 '+all.length+' 条你当天的人工工单，但都不属于当前门户「'+esc(ten||'未识别')+'」，已全部忽略；切到对应门户即可看到。'
          : (meta && meta.day
              ? '已同步 '+esc(meta.day)+'：当天没有<b>你创建的、属于「'+esc(ten||'当前租户')+'」</b>的人工工单。'
              : '还没读到工单。点「同步工单」会直接调工单中心接口，只取<b>你创建的、人工的、当天、本租户</b>的工单；<br>如果提示没有登录态，就在<b>新标签页</b>打开一次「工单中心」（停留 3 秒即可），回来再点同步。'))
        +'</div>';
      return;
    }
    var open=items.filter(function(t){ return !tkIsDone(t.status); });
    var show=(open.length?open:items).slice(0,8);
    box.innerHTML=show.map(function(t){
      var s=String(t.status||'');
      var cls=/待处理|未完成|未解决/.test(s)?'warn':(tkIsDone(s)?'ok':'');
      var html='<div class="owb-tkrow"><div class="l"><b>'+esc(t.title)+'</b>';
      if(t.type) html+='<span class="ty">'+esc(t.type)+'</span>';
      if(t.conn) html+='<span class="cn">连接器：'+esc(t.conn)+'</span>';
      var sub=[];
      if(t.tenant) sub.push('客户：'+t.tenant);
      if(t.creator) sub.push('创建者：'+t.creator);
      if(t.ctime) sub.push(String(t.ctime).slice(5,16));
      if(sub.length) html+='<span class="cn">'+esc(sub.join(' · '))+'</span>';
      if(t.err) html+='<span class="er"><s>错误详情</s>'+esc(t.err)+'</span>';
      else if(t.desc) html+='<span class="cn">'+esc(t.desc)+'</span>';
      html+='</div><div class="r"><span class="owb-tkst '+cls+'">'+esc(s||'-')+'</span>'+
        '<button class="owb-mini tk-add" data-tk="'+esc(t.title)+'">登记</button></div></div>';
      return html;
    }).join('')+'<div class="owb-tkfoot">显示 '+show.length+' / 本租户共 '+items.length+' 条'
      +(open.length?(' · 未完成 '+open.length):'')+' · 来源 '+esc(rec.src||'-')
      +(meta?('<br>只算 <b>'+esc(ten||'当前租户')+'</b> · 创建者 '+esc(meta.me||'未识别')+' · '+esc(meta.day||'')
        +' · 人工创建；已排除 他人创建 '+meta.other+' / 其它日期 '+meta.otherDay
        +(meta.auto?(' / 系统自动 '+meta.auto):'')
        +(cut?(' / 其它租户 '+cut):'')+(meta.noTime?(' / 无创建时间 '+meta.noTime):'')
        +'（共抓 '+meta.raw+' 条）'):'')
      +'</div>';
  }

  /* ============ 数据模型 ============ */
  var KEY_R='records_v1', KEY_RP='report_v1';
  function defReport(){
    return { clientName:'',reporter:'',startDate:todayStr(),endDate:todayStr(),reportTime:nowTime(),
      systemStatus:'normal',dimension:'任务',total:0,success:0,running:0,pending:0,intercept:0,
      response:'平均 < 15min',hasTodo:true,todos:[],issues:[],
      emotional:'数据有价，用心守护。感谢您对我们工作的支持。' };
  }
  var state={
    records:[], report:null,
    records2:[], // 兼容：无
    recFilter:'',   // 登记列表分类筛选：''=全部 / done / open / ticket / ops / tt:* / st:*
    portal:{ tenant:'', operator:'', at:0 }, scopeAll:false,
    filterCustomer:'全部客户', wlMode:'detail', editId:null, generated:false, tab:'worklog'
  };

  /* ============ 样式（Shadow DOM 隔离） ============ */
  var CSS = `
  :host{all:initial}
  *{box-sizing:border-box;margin:0;padding:0;font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif}
  /* 右下角圆形按钮已移除：保留节点仅供油猴菜单调用，实际不可见 */
  .owb-fab{display:none!important}
  /* 内嵌页面：铺满「计划中心」内容区，不使用浮层弹窗 */
  .owb-page{position:fixed;left:210px;top:70px;width:calc(100vw - 230px);height:calc(100vh - 90px);
    z-index:2147482000;background:#f6f7f9;border-radius:8px;overflow:hidden;pointer-events:auto;
    display:none;flex-direction:column;font-size:13px;color:#1f2937}
  .owb-page.open{display:flex}
  .owb-ph{flex-shrink:0;background:#fff;padding:14px 18px 0;border-bottom:1px solid #eef1f6}
  .owb-ph-row{display:flex;align-items:center;gap:10px}
  .owb-ptitle{font-size:15px;font-weight:600;display:flex;align-items:center}
  .owb-ver{font-size:10px;font-weight:500;color:#9aa4b2;background:#f2f4f7;border-radius:3px;padding:1px 5px;margin-left:8px}
  .owb-pmeta{font-size:11.5px;color:#9aa4b2;margin-top:3px}
  /* 当前门户作用域：切门户后记录/报错/工时各归各的 */
  .owb-scope{display:flex;align-items:center;gap:8px;margin-top:4px;font-size:11px;color:#64748b;flex-wrap:wrap}
  .owb-scope .t b{color:#0f7a59;font-weight:700}
  .owb-scope .n{color:#94a3b8}
  .owb-scope-btn{border:1px solid #e2e8f0;background:#fff;border-radius:11px;padding:1px 8px;font-size:10.5px;color:#0f9d6e;cursor:pointer;line-height:1.6}
  .owb-scope-btn:hover{border-color:#0f9d6e;background:#f2faf7}
  .owb-top-sp{flex:1}
  .owb-x{border:none;background:none;font-size:16px;color:#9aa4b2;cursor:pointer;line-height:1;padding:6px 8px;border-radius:4px}
  .owb-x:hover{background:#f2f4f7;color:#f43f5e}
  /* 页签：贴合门户的胶囊样式，不用下划线大标题 */
  .owb-tabs{display:flex;gap:8px;padding:10px 0}
  .owb-tab{border:none;background:#f2f4f7;color:#5b6472;font-weight:500;font-size:12.5px;padding:5px 14px;
    border-radius:14px;cursor:pointer;line-height:1.6;transition:background .15s,color .15s}
  .owb-tab:hover{color:#0f9d6e}
  .owb-tab.active{background:#0f9d6e;color:#fff}
  .owb-gen{background:#0f9d6e;color:#fff;border:none;border-radius:4px;padding:7px 14px;font-size:12px;font-weight:600;cursor:pointer}
  .owb-gen:hover{background:#0c8a60}
  /* 顶部采集状态条 */
  .owb-banner{margin:10px 14px 0;padding:8px 12px;border-radius:4px;font-size:12px;display:flex;align-items:center;gap:6px;
    background:#f7f8fa;border:1px solid #e8ecf2;color:#5b6472;line-height:1.6;flex-wrap:wrap}
  .owb-banner.ok{background:#f2faf7;border-color:#cfeade;color:#0f7a59}
  .owb-banner.warn{background:#fffbeb;border-color:#fde68a;color:#b45309}
  .owb-banner.err{background:#fef2f2;border-color:#fecaca;color:#b91c1c}
  .owb-banner .bd{margin-left:auto;display:flex;gap:6px;flex-shrink:0}
  .owb-body{flex:1;min-height:0;display:flex;background:#f7f9fc;overflow-y:auto;overflow-x:hidden}
  .owb-panel-r{display:none;flex:1;min-height:0;padding:12px 14px 14px;gap:12px;overflow:hidden}
  .owb-panel-r.active{display:flex}
  /* 登记页改成整页一起下滑：列表 / 监测 / 工单都不再各自开小滚动框（那样能看见的地方太小）。
     卡片保留 overflow:hidden——否则记录里的超长串（店铺名连写、报错原文）会把左栏撑宽，把右栏挤出屏幕。 */
  #owb-p-reg{align-self:flex-start;align-items:stretch;padding-bottom:28px}
  #owb-p-reg .owb-reg,#owb-p-reg .owb-side{height:auto}
  #owb-p-reg .owb-list{flex:0 0 auto;overflow:visible;padding-bottom:14px}
  #owb-p-reg .owb-mon-list,#owb-p-reg .owb-tk-list{max-height:none;overflow:visible}
  .owb-content,.owb-risk,.owb-cust,.owb-card{word-break:break-word;overflow-wrap:anywhere}
  /* 窗口不宽时改成上下堆叠：每块都给整页宽度，比硬挤成两栏看得清 */
  @media (max-width:1000px){
    #owb-p-reg{flex-direction:column}
    #owb-p-reg .owb-reg{width:100%!important;min-width:0;flex:0 0 auto}
    #owb-p-reg .owb-side{width:100%;min-width:0;flex:0 0 auto}
  }

  /* 登记 */
  .owb-reg{width:calc(50% - 6px);min-width:0;background:#fff;border:1px solid #e8ecf2;border-radius:10px;display:flex;flex-direction:column;overflow:hidden}
  .owb-side{width:calc(50% - 6px);flex:0 0 auto;display:flex;flex-direction:column;min-width:0;background:#fff;border:1px solid #e8ecf2;border-radius:10px;overflow:hidden}
  .owb-sec-h{padding:12px 14px;border-bottom:1px solid #e8ecf2;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
  .owb-sec-h b{font-size:13px}
  .owb-sec-h span{font-size:11px;color:#94a3b8}
  .owb-mini{background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:5px 10px;font-size:11px;color:#475569;cursor:pointer;font-weight:600}
  .owb-mini:hover{border-color:#0f9d6e;color:#0f9d6e}
  .owb-mini.pri{background:#0f9d6e;border-color:#0f9d6e;color:#fff}
  .owb-form{padding:12px 14px;display:none;flex-direction:column;gap:9px;border-bottom:1px solid #e8ecf2;background:#fafbff;flex-shrink:0}
  .owb-form.show{display:flex}
  .owb-row{display:flex;gap:9px}
  .owb-fld{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}
  .owb-fld>span{font-size:10.5px;color:#64748b;font-weight:600}
  .owb-fld input,.owb-fld select,.owb-fld textarea{width:100%;border:1px solid #e2e8f0;border-radius:7px;padding:6px 9px;outline:none;background:#fff;font-size:12px}
  .owb-fld input:focus,.owb-fld select:focus,.owb-fld textarea:focus{border-color:#0f9d6e;box-shadow:0 0 0 3px #eefaf4}
  .owb-form-act{display:flex;justify-content:flex-end;gap:8px}
  .owb-list{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
  .owb-card{border:1px solid #e8ecf2;border-radius:9px;padding:9px 11px;background:#fff}
  .owb-card-top{display:flex;align-items:center;gap:7px;margin-bottom:6px}
  .owb-cust{font-weight:700;font-size:12.5px}
  .owb-badge{font-size:9.5px;font-weight:700;padding:1px 7px;border-radius:20px;background:#eefaf4;color:#0f7a59}
  .owb-tt.owb-tt-日常任务{background:#eef2ff;color:#4338ca}
  .owb-tt.owb-tt-实时任务{background:#d1fae5;color:#047857}
  .owb-tt.owb-tt-回溯任务{background:#fff7ed;color:#c2410c}
  .owb-hours{margin-left:auto;font-size:11px;color:#64748b;font-weight:600}
  .owb-hours b{color:#0f9d6e;font-size:12.5px}
  .owb-content{font-size:12px;margin-bottom:5px}
  .owb-risk{font-size:11px;color:#475569;background:#f8fafc;border-radius:6px;padding:5px 7px;line-height:1.6}
  .owb-err{font-size:11px;color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;
    padding:5px 7px;line-height:1.65;margin-bottom:5px;word-break:break-word}
  .owb-err b{color:#e11d48;font-weight:700;margin-right:5px}
  .owb-err.miss{color:#b45309;background:#fffbeb;border-color:#fde68a}
  .owb-err.miss b{color:#b45309}
  .owb-card-foot{display:flex;align-items:center;gap:7px;margin-top:8px}
  .owb-st{font-size:9.5px;font-weight:600;padding:2px 8px;border-radius:20px}
  .owb-st-处理中{background:#eff6ff;color:#2563eb}.owb-st-待客户反馈{background:#fef3c7;color:#b45309}
  .owb-st-已完成{background:#d1fae5;color:#047857}.owb-st-未开始{background:#f1f5f9;color:#64748b}.owb-st-阻塞暂停{background:#ffe4e6;color:#e11d48}
  .owb-st-已处理{background:#e0f2fe;color:#0369a1}.owb-st-待处理{background:#fff7ed;color:#c2410c}
  /* 状态徽标可直接改：外观还是小圆标签，点一下弹出与日报一致的状态选项 */
  .owb-st-pick{appearance:none;-webkit-appearance:none;-moz-appearance:none;border:0;outline:0;cursor:pointer;
    font-family:inherit;font-size:9.5px;font-weight:600;line-height:16px;padding:2px 17px 2px 8px;border-radius:20px;
    background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0h8L4 5z' fill='%2364748b'/%3E%3C/svg%3E");
    background-repeat:no-repeat;background-position:right 6px center;background-size:7px 4.5px}
  .owb-st-pick:hover{box-shadow:0 0 0 1px rgba(100,116,139,.45)}
  .owb-st-pick:focus{box-shadow:0 0 0 2px rgba(15,157,110,.35)}
  .owb-st-pick option{background:#fff;color:#0f172a;font-size:12px}
  /* 登记页状态统计条 */
  .owb-statline{padding:6px 12px;border-bottom:1px solid #eef1f6;background:#fbfdfc;display:flex;align-items:center;
    gap:5px;flex-wrap:wrap;font-size:11px;color:#64748b;flex-shrink:0}
  .owb-flabel{font-size:10px;color:#94a3b8;margin-right:1px;font-weight:600}
  .owb-fsep{width:1px;height:13px;background:#e2e8f0;margin:0 3px}
  .owb-fchip{border:1px solid #e2e8f0;background:#fff;border-radius:20px;padding:2px 8px;font-size:10.5px;
    color:#475569;cursor:pointer;font-weight:600;white-space:nowrap;line-height:1.5}
  .owb-fchip:hover{border-color:#0f9d6e;color:#0f9d6e}
  .owb-fchip b{font-size:11px;font-weight:700;margin-left:2px}
  .owb-fchip.o b{color:#e11d48}
  .owb-fchip.d b{color:#047857}
  .owb-fchip.on{background:#0f9d6e;border-color:#0f9d6e;color:#fff}
  .owb-fchip.on b,.owb-fchip.on.o b,.owb-fchip.on.d b{color:#fff}
  .owb-fnote{font-style:normal;color:#94a3b8;font-size:10px;margin-left:auto;white-space:nowrap}
  /* 实时监测卡片 */
  .owb-mon{flex-shrink:0;padding:10px 14px;border-bottom:1px solid #eef1f6;background:#fbfdfc}
  .owb-mon-h{display:flex;align-items:center;gap:7px;font-size:12px;color:#334155}
  .owb-mon-h b{font-weight:700}
  .owb-dot{width:7px;height:7px;border-radius:50%;background:#cbd5e1;flex:0 0 7px}
  .owb-dot.on{background:#0f9d6e;box-shadow:0 0 0 3px rgba(15,157,110,.15)}
  .owb-dot.err{background:#f43f5e;box-shadow:0 0 0 3px rgba(244,63,94,.15)}
  .owb-mon-state{font-size:11px;color:#8b95a3}
  .owb-mon-h select{border:1px solid #e2e8f0;border-radius:5px;font-size:11px;color:#475569;padding:2px 4px;background:#fff;outline:none}
  .owb-mon .owb-switch{width:30px;height:17px}
  .owb-mon .owb-switch span:before{width:11px;height:11px}
  .owb-mon .owb-switch input:checked+span{background:#0f9d6e}
  .owb-mon .owb-switch input:checked+span:before{transform:translateX(13px)}
  .owb-mon-body{margin-top:8px;font-size:11px;color:#64748b;line-height:1.7}
  .owb-mon-body .k{color:#0f7a59;font-weight:700}
  .owb-mon-body .r{color:#e11d48;font-weight:700}
  .owb-mon-list{margin-top:6px;max-height:92px;overflow:auto;border-top:1px dashed #eef1f6;padding-top:6px}
  .owb-mon-item{display:flex;gap:6px;align-items:baseline;padding:2px 0;font-size:11px;color:#475569}
  .owb-mon-item .t{color:#94a3b8;flex:0 0 42px}
  .owb-mon-item .n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .owb-mon-item .s{flex:0 0 auto;font-size:10px;padding:1px 6px;border-radius:10px;background:#fee2e2;color:#b91c1c}
  .owb-mon-item .s.ok{background:#d1fae5;color:#047857}
  /* 工单中心卡片 */
  .owb-tk{flex-shrink:0;padding:10px 14px;border-top:1px solid #eef1f6;background:#fcfdff}
  .owb-tk .owb-mon-h{display:flex;align-items:center;gap:7px;font-size:12px;color:#334155}
  .owb-tk .owb-switch input:checked+span{background:#0f9d6e}
  .owb-tk-list{margin-top:6px;max-height:188px;overflow:auto}
  .owb-tkrow{display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-top:1px dashed #eaeef5}
  .owb-tkrow:first-child{border-top:none}
  .owb-tkrow .l{flex:1;min-width:0}
  .owb-tkrow .l b{display:block;font-size:11.5px;color:#1f2937;font-weight:600;line-height:1.45;word-break:break-all}
  .owb-tkrow .l .ty{display:inline-block;margin-top:2px;font-size:10px;color:#0f7a59;background:#eef7f2;border-radius:4px;padding:1px 5px}
  .owb-tkrow .l .cn{display:block;font-size:10.5px;color:#64748b;margin-top:3px;word-break:break-all}
  .owb-tkrow .l .er{display:block;font-size:10.5px;color:#b91c1c;background:#fef2f2;border:1px solid #fee2e2;border-radius:5px;padding:3px 6px;margin-top:4px;line-height:1.6;word-break:break-all}
  .owb-tkrow .l .er s{display:block;text-decoration:none;font-size:9.5px;color:#f43f5e;opacity:.85;margin-bottom:1px}
  .owb-tkrow .r{display:flex;flex-direction:column;gap:5px;align-items:flex-end;flex:0 0 auto}
  .owb-tkst{font-size:10px;padding:1px 6px;border-radius:4px;background:#f1f5f9;color:#64748b;white-space:nowrap}
  .owb-tkst.warn{background:#fff7ed;color:#b45309}
  .owb-tkst.ok{background:#ecfdf5;color:#047857}
  .owb-tkfoot{font-size:10.5px;color:#94a3b8;padding-top:6px;border-top:1px dashed #eaeef5;margin-top:2px}
  .owb-cat{font-size:9.5px;color:#94a3b8}
  .owb-ops{margin-left:auto;display:flex;gap:3px}
  .owb-ops button{border:none;background:none;color:#94a3b8;font-size:11px;cursor:pointer;padding:2px 6px;border-radius:5px}
  .owb-ops button:hover{background:#f1f5f9;color:#0f9d6e}
  .owb-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94a3b8;gap:6px;text-align:center}
  .owb-empty div{font-size:34px}
  .owb-empty b{color:#475569;font-size:13px}

  /* 工时 */
  .owb-wl{flex:1;display:flex;flex-direction:column;min-width:0;background:#fff;border:1px solid #e8ecf2;border-radius:10px;overflow:hidden}
  .owb-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid #e8ecf2;flex-shrink:0;flex-wrap:wrap}
  .owb-seg{display:flex;background:#f1f5f9;border-radius:8px;padding:3px}
  .owb-seg button{border:none;background:none;font-size:11px;font-weight:600;color:#475569;padding:5px 10px;border-radius:6px;cursor:pointer}
  .owb-seg button.active{background:#fff;color:#0f9d6e;box-shadow:0 1px 4px rgba(0,0,0,.08)}
  .owb-meta{font-size:11px;color:#94a3b8}
  .owb-code{flex:1;margin:12px 14px;background:#0f172a;color:#e2e8f0;border-radius:10px;padding:16px 18px;
    font-family:Consolas,Monaco,monospace;font-size:12.5px;line-height:2;white-space:pre-wrap;word-break:break-word;overflow:auto}
  .owb-tip{margin:0 14px 12px;padding:9px 12px;background:#f4f8f6;border:1px solid #e3efe9;border-radius:6px;font-size:11px;color:#4b5563;line-height:1.7}

  /* 日报：配置 + 预览 */
  .owb-rp{display:flex;flex:1;min-height:0;gap:14px}
  .owb-cfg{width:380px;min-width:380px;background:#fff;border:1px solid #e8ecf2;border-radius:10px;display:flex;flex-direction:column;overflow:hidden}
  .owb-cfg-h{padding:10px 14px;border-bottom:1px solid #e8ecf2;background:#fafbff;display:flex;justify-content:space-between;align-items:center;flex-shrink:0}
  .owb-cfg-h b{font-size:12.5px}
  .owb-cfg-b{flex:1;overflow-y:auto;padding:12px 14px}
  .owb-sec{margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid #e8ecf2}
  .owb-sec h4{font-size:10.5px;color:#94a3b8;text-transform:uppercase;margin-bottom:9px}
  .owb-g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  .owb-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
  .owb-gap{margin-top:9px}
  .owb-failbox{background:#fff1f2;border:1px solid #fecdd3;border-radius:7px;padding:6px 9px;margin-top:9px;text-align:center;color:#e11d48;font-size:11px}
  .owb-failbox b{font-size:14px}
  .owb-amber{background:#fffbeb;border:1px solid #fde68a;border-radius:9px;padding:10px;margin-bottom:16px}
  .owb-amber h4{color:#b45309}
  .owb-sech{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px}
  .owb-sech h4{margin:0}
  .owb-switch{position:relative;width:34px;height:19px;display:inline-block}
  .owb-switch input{opacity:0;width:0;height:0}
  .owb-switch span{position:absolute;inset:0;background:#cbd5e1;border-radius:20px;cursor:pointer;transition:.2s}
  .owb-switch span:before{content:"";position:absolute;width:13px;height:13px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.2s}
  .owb-switch input:checked+span{background:#f59e0b}
  .owb-switch input:checked+span:before{transform:translateX(15px)}
  .owb-item{background:#fff;border:1px solid #e8ecf2;border-radius:8px;padding:9px;margin-bottom:8px;position:relative;display:flex;flex-direction:column;gap:6px}
  .owb-amber .owb-item{border-color:#fde68a}
  .owb-item-del{position:absolute;top:5px;right:7px;border:none;background:none;color:#cbd5e1;font-size:15px;cursor:pointer;line-height:1}
  .owb-item-del:hover{color:#f43f5e}
  .owb-add{width:100%;padding:8px;border:1px dashed #cbd5e1;border-radius:7px;background:#fff;color:#64748b;font-size:11px;font-weight:600;cursor:pointer;margin-top:6px}
  .owb-add:hover{border-color:#0f9d6e;color:#0f9d6e}
  .owb-pv-wrap{flex:1;background:#eef2f7;position:relative;overflow:hidden;display:flex;flex-direction:column;min-width:0;
    border:1px solid #e8ecf2;border-radius:10px}
  .owb-pv-badge{position:absolute;top:10px;right:12px;background:rgba(15,23,42,.7);color:#fff;font-size:10px;padding:3px 10px;border-radius:20px;z-index:3;pointer-events:none}
  .owb-pv-scroll{flex:1;overflow:auto;padding:16px;display:flex;justify-content:center;align-items:flex-start}

  /* 预览卡片（复刻 V5.7） */
  .report-preview{width:100%;max-width:480px;background:#f8fafc;min-height:520px;border-radius:12px;box-shadow:0 16px 36px rgba(15,23,42,.2);overflow:hidden}
  .rp-header{background:linear-gradient(135deg,#065f46,#0f172a);color:#fff;padding:20px 22px 22px;border-bottom-left-radius:16px;border-bottom-right-radius:16px;position:relative;overflow:hidden;transition:background .5s}
  .rp-header.warn{background:linear-gradient(135deg,#9f1239,#450a0a)}
  .rp-glow{position:absolute;top:-16px;right:-16px;width:96px;height:96px;background:rgba(255,255,255,.1);border-radius:50%;filter:blur(20px)}
  .rp-hi{display:flex;justify-content:space-between;align-items:flex-start;position:relative;z-index:1;gap:10px}
  .rp-hm{flex:1;min-width:0}
  .rp-hm h1{font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px}
  .rp-shield{color:#6ee7b7}.rp-header.warn .rp-shield{color:#fff}
  .rp-meta{margin-top:8px;font-size:10.5px;color:#cbd5e1;line-height:1.8}
  .rp-meta strong{color:#fff;font-size:12.5px}
  .rp-badge{font-size:10.5px;font-weight:700;padding:4px 10px;border-radius:20px;white-space:nowrap;display:inline-flex;align-items:center;border:1px solid rgba(255,255,255,.25)}
  .rp-badge.ok{background:#10b981;color:#fff}.rp-badge.risk{background:#f43f5e;color:#fff}
  .rp-badge .dot{width:6px;height:6px;border-radius:50%;background:#fff;margin-right:6px;animation:rpPulse 2s infinite}
  @keyframes rpPulse{0%,100%{opacity:1}50%{opacity:.6}}
  .rp-main{padding:14px;display:flex;flex-direction:column;gap:12px}
  .rp-g2{display:grid;grid-template-columns:1fr 1fr;gap:11px}
  .rp-card{background:#fff;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,.1);border:1px solid #e2e8f0;overflow:hidden}
  .rp-dist{padding:13px;min-height:142px;display:flex;flex-direction:column;justify-content:space-between}
  .rp-dh{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:7px;gap:5px}
  .rp-dl{font-size:9.5px;color:#64748b;font-weight:600;text-transform:uppercase;display:block}
  .rp-dt{font-size:9.5px;color:#94a3b8;font-weight:700;background:#f8fafc;padding:1px 5px;border-radius:3px;margin-top:4px;display:inline-block}
  .rp-pct{font-size:21px;font-weight:700;line-height:1;color:#334155;white-space:nowrap}.rp-pct.good{color:#10b981}.rp-pct small{font-size:11px}
  .rp-bar{display:flex;height:9px;width:100%;border-radius:20px;overflow:hidden;background:#f1f5f9;margin-top:6px}
  .rp-bar i{display:block;height:100%}.rp-bar .b-ok{background:#10b981}.rp-bar .b-run{background:#3b82f6}.rp-bar .b-pending{background:#cbd5e1}.rp-bar .b-fail{background:#f43f5e}
  .rp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;margin-top:10px}
  .rp-stat{text-align:center}.rp-stat.split{border-left:1px solid #f1f5f9}
  .rp-stat .lb{font-size:9.5px;font-weight:600;margin-bottom:2px}.rp-stat .lb.ok{color:#10b981}.rp-stat .lb.run{color:#3b82f6}.rp-stat .lb.pending{color:#94a3b8}.rp-stat .lb.fail{color:#f43f5e}
  .rp-stat .val{font-size:13px;font-weight:700;color:#334155}.rp-stat .val.on{color:#e11d48}.rp-stat .val.off{color:#cbd5e1}
  .rp-ic{padding:13px;min-height:142px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .rp-ic.clean{background:#ecfdf5;border-color:#d1fae5}
  .rp-ic .lb{font-size:9.5px;font-weight:600;text-transform:uppercase;margin-bottom:7px;color:#64748b}.rp-ic.clean .lb{color:#059669}
  .rp-ic .big{font-size:32px;font-weight:700;color:#f59e0b;line-height:1;display:flex;align-items:baseline;gap:3px}.rp-ic .big small{font-size:10px;color:#94a3b8}
  .rp-ic .tag{margin-top:7px;font-size:9.5px;font-weight:700;color:#b45309;background:#fef3c7;border:1px solid #fde68a;padding:2px 8px;border-radius:20px}
  .rp-ic .ct{font-size:17px;font-weight:700;color:#059669;display:flex;align-items:center;gap:5px;margin:4px 0}
  .rp-ic .sub{font-size:9.5px;margin-top:9px;color:#94a3b8;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rp-ic.clean .sub{color:#059669}
  .rp-guard{padding:12px 13px;background:linear-gradient(to right,#eef2ff,#fff);border-color:#e0e7ff}
  .rp-gh{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px}
  .rp-gh .l{display:flex;align-items:center;gap:7px}
  .rp-gi{background:#e0e7ff;color:#4f46e5;border-radius:6px;padding:4px;font-size:13px}
  .rp-gh .t{font-size:12px;font-weight:700;color:#312e81}
  .rp-gh .on{font-size:10px;font-weight:700;color:#4f46e5;background:#fff;padding:2px 7px;border-radius:4px;border:1px solid #e0e7ff}
  .rp-gb{display:grid;grid-template-columns:1fr 1fr;gap:10px;border-top:1px solid #e0e7ff;padding-top:9px}
  .rp-gitem .lb{font-size:9.5px;color:#a5b4fc;text-transform:uppercase}
  .rp-gitem .val{font-size:10.5px;font-weight:600;color:#334155;display:flex;align-items:center;gap:4px;margin-top:2px}
  .rp-gitem.split{border-left:1px solid #e0e7ff;padding-left:10px}
  .rp-todo{padding:14px;border-left:4px solid #f59e0b;background:#fffbeb}
  .rp-todo .hd{display:flex;align-items:flex-start;gap:9px}
  .rp-todo-icon{background:#fef3c7;border-radius:8px;padding:7px;flex-shrink:0;font-size:15px}
  .rp-todo h3{font-size:12px;font-weight:700;color:#92400e}
  .rp-todos{margin-top:7px;display:flex;flex-direction:column;gap:7px;width:100%}
  .rp-trow{font-size:10.5px;color:#b45309;line-height:1.6;border-bottom:1px solid rgba(245,158,11,.2);padding-bottom:7px}
  .rp-trow:last-child{border-bottom:none;padding-bottom:0}
  .rp-trow strong{display:block;font-size:10.5px;color:#78350f;margin-bottom:2px}
  .rp-clear{padding:14px;border-left:4px solid #10b981;background:#ecfdf5}
  .rp-clear .hd{display:flex;align-items:center;gap:9px}
  .rp-clear-icon{background:#d1fae5;border-radius:8px;padding:7px;flex-shrink:0;font-size:15px}
  .rp-clear h3{font-size:12px;font-weight:700;color:#065f46}
  .rp-clear p{font-size:10.5px;color:#047857;margin-top:2px}
  .rp-iss{padding:0}
  .rp-ish{background:#f8fafc;padding:9px 13px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center}
  .rp-ish h3{font-size:12px;font-weight:600;color:#334155}
  .rp-ish .cnt{font-size:10px;background:#e2e8f0;color:#475569;padding:2px 7px;border-radius:4px}
  .rp-issum{padding:7px 13px;background:#fff;border-bottom:1px solid #f1f5f9;font-size:10.5px;color:#64748b;
    display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .rp-issum b{font-size:12px;font-weight:700}
  .rp-issum b.ok{color:#047857}.rp-issum b.open{color:#e11d48}
  .rp-issum span{color:#94a3b8;font-size:10px}
  .rp-irow{padding:10px 13px;display:flex;gap:9px;align-items:center;border-bottom:1px solid #f1f5f9}
  .rp-irow:last-child{border-bottom:none}
  .rp-im{flex:1;min-width:0}
  .rp-itags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .rp-icat{font-size:9.5px;font-weight:700;color:#475569;background:#f1f5f9;border:1px solid #e2e8f0;padding:1px 5px;border-radius:3px}
  .rp-iname{font-size:12px;font-weight:600;color:#1e293b}
  .rp-idetail{font-size:10.5px;color:#64748b;margin-top:4px;line-height:1.5}
  .rp-idetail span{color:#94a3b8}
  .rp-ist{font-size:10px;padding:3px 7px;border-radius:4px;font-weight:600;white-space:nowrap}
  .rp-st-client{background:#fef3c7;color:#b45309}.rp-st-ops{background:#e0e7ff;color:#4338ca}.rp-st-resolved{background:#d1fae5;color:#047857}.rp-st-observing{background:#eff6ff;color:#2563eb}
  .rp-isf{background:#f8fafc;padding:9px;text-align:center;border-top:1px solid #f1f5f9;font-size:10px;color:#94a3b8}
  .rp-foot{padding:5px 4px 16px}
  .rp-quote{text-align:center;margin-bottom:14px}
  .rp-quote p{display:inline-block;position:relative;font-size:10.5px;color:#94a3b8;font-style:italic;font-weight:600;padding:0 15px}
  .rp-quote .q1,.rp-quote .q2{position:absolute;font-size:23px;color:#e2e8f0}.rp-quote .q1{left:-3px;top:-7px}.rp-quote .q2{right:-3px;bottom:-14px}
  .rp-fl{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;padding-top:12px;gap:9px}
  .rp-rep{display:flex;align-items:center;gap:7px}
  .rp-av{width:30px;height:30px;border-radius:50%;background:#e2e8f0;color:#475569;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700}
  .rp-rep .nm{font-size:10.5px;font-weight:600;color:#334155}.rp-rep .sub{font-size:9.5px;color:#64748b}
  .rp-fr{text-align:right;font-size:9.5px;color:#94a3b8;line-height:1.6}

  /* 弹窗 / toast */
  .owb-mask{position:absolute;inset:0;background:rgba(15,23,42,.5);display:none;align-items:center;justify-content:center;z-index:9}
  .owb-mask.show{display:flex}
  .owb-modal{background:#fff;border-radius:12px;width:440px;box-shadow:0 16px 48px rgba(0,0,0,.3);overflow:hidden}
  .owb-modal-h{padding:12px 15px;border-bottom:1px solid #e8ecf2;display:flex;justify-content:space-between;align-items:center}
  .owb-modal-h b{font-size:13px}
  .owb-toast{position:fixed;left:50%;bottom:100px;transform:translateX(-50%) translateY(20px);background:#0f172a;color:#fff;
    padding:10px 18px;border-radius:9px;font-size:12px;font-weight:600;opacity:0;pointer-events:none;transition:.25s;z-index:2147483000}
  .owb-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  /* ==== 按日期查看（日历） ==== */
  .owb-daybar{display:flex;align-items:center;gap:6px;padding:8px 14px 5px;background:#fbfdfc;flex-wrap:wrap;flex-shrink:0}
  .owb-daynav{position:relative;border:1px solid #e2e8f0;background:#fff;border-radius:7px;width:24px;height:24px;line-height:1;cursor:pointer;color:#475569;font-size:14px;padding:0;flex:0 0 auto}
  .owb-daynav.hasopen{border-color:#fda4af;color:#be123c}
  .owb-daynav.hasopen::after{content:'';position:absolute;top:-2px;right:-2px;width:6px;height:6px;border-radius:50%;background:#e11d48;box-shadow:0 0 0 1.5px #fbfdfc}
  .owb-daybtn{position:relative;border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 9px;font-size:11.5px;color:#334155;cursor:pointer;font-weight:600;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
  .owb-daybtn:hover{border-color:#0f9d6e;color:#0f9d6e}
  .owb-daybtn.cur{background:#0f9d6e;border-color:#0f9d6e;color:#fff}
  .owb-daybtn.cur:hover{color:#fff;border-color:#0f9d6e}
  .owb-daybtn.all{background:#fff}
  .owb-daybadge{display:none;position:absolute;top:-7px;right:-7px;min-width:15px;height:15px;line-height:15px;padding:0 4px;border-radius:8px;
    background:#e11d48;color:#fff;font-size:9.5px;font-weight:700;text-align:center;box-shadow:0 0 0 1.5px #fbfdfc;letter-spacing:0}
  .owb-dayhint{font-size:11px;color:#94a3b8;margin-left:auto;white-space:nowrap}
  /* 近 12 天闭环状态条：自己占一行，红数字=没闭环，绿勾=全闭环，灰点=没记录 */
  .owb-stripbar{padding:0 14px 8px;background:#fbfdfc;border-bottom:1px solid #eef1f6;flex-shrink:0}
  .owb-strip{display:flex;gap:3px;align-items:stretch}
  .owb-sd{flex:1 1 0;min-width:21px;border:1px solid #e8ecf2;background:#fff;border-radius:6px;padding:2px 0 1px;cursor:pointer;
    display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;position:relative;overflow:hidden}
  .owb-sd b{font-size:10px;font-weight:600;color:#64748b;font-style:normal;line-height:1.15}
  .owb-sd.m1 b{font-size:8.5px;letter-spacing:-.2px}
  .owb-sd i{font-style:normal;font-size:9px;color:#94a3b8;line-height:1.15;font-weight:700}
  .owb-sd.none{background:#fafbfc;border-color:#eef1f6}
  .owb-sd.none i{color:#cbd5e1;font-weight:400}
  .owb-sd.ok{background:#f0fdf6;border-color:#d5f0e2}
  .owb-sd.ok b{color:#3f7a63}
  .owb-sd.ok i{color:#0f9d6e}
  .owb-sd.bad{background:#fff1f3;border-color:#fecdd3}
  .owb-sd.bad b{color:#9f1239}
  .owb-sd.bad i{color:#e11d48}
  .owb-sd.bad::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:#e11d48;opacity:.85}
  .owb-sd.today{box-shadow:inset 0 0 0 1.5px #0f9d6e}
  .owb-sd.sel,.owb-sd.sel:hover{background:#0f9d6e;border-color:#0f9d6e;box-shadow:none}
  .owb-sd.sel b,.owb-sd.sel i{color:#fff}
  .owb-sd.sel.bad::after{background:#fff;opacity:.6}
  .owb-sd:hover{border-color:#0f9d6e}
  .owb-warnbar{margin:8px 12px 0;padding:8px 10px;border:1px solid #fed7aa;background:#fff7ed;border-radius:8px;font-size:11.5px;color:#9a3412;line-height:1.75;display:none;flex-wrap:wrap;gap:6px;align-items:center;flex-shrink:0}
  .owb-warnbar.show{display:flex}
  .owb-warnbar b{color:#c2410c}
  .owb-jump{border:1px solid #fdba74;background:#fff;color:#9a3412;border-radius:20px;padding:1px 9px;font-size:11px;cursor:pointer;font-weight:600}
  .owb-jump:hover{background:#ffedd5}
  .owb-cal{position:fixed;z-index:2147483601;width:266px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;
    box-shadow:0 16px 44px rgba(15,23,42,.18);padding:10px;display:none;pointer-events:auto;
    font:12px/1.5 -apple-system,"Microsoft YaHei",sans-serif;color:#334155}
  .owb-cal.show{display:block}
  .owb-cal-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;gap:6px}
  .owb-cal-h b{font-size:12.5px}
  .owb-cal-h .s{font-size:10.5px;color:#94a3b8}
  .owb-cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
  .owb-cal-w{font-size:10px;color:#94a3b8;text-align:center;padding:2px 0}
  .owb-cal-d{position:relative;height:32px;border:0;background:transparent;border-radius:7px;font-size:11.5px;color:#334155;cursor:pointer;
    display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;padding:0}
  .owb-cal-d:hover{background:#eef7f2}
  .owb-cal-d.mut{color:#d7dde6;cursor:default;background:transparent}
  .owb-cal-d.today{box-shadow:inset 0 0 0 1px #0f9d6e;font-weight:700}
  .owb-cal-d.sel{background:#0f9d6e;color:#fff;font-weight:700}
  .owb-cal-d i{font-style:normal;font-size:9px;line-height:1;margin-top:2px;color:#94a3b8}
  .owb-cal-d i.ok{color:#0f9d6e}
  .owb-cal-d i.bad{color:#e11d48;font-weight:700}
  .owb-cal-d.sel i,.owb-cal-d.sel i.ok,.owb-cal-d.sel i.bad{color:#fff}
  .owb-cal-f{display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:10.5px;color:#94a3b8;gap:6px}
  .owb-cal-f .lg{display:flex;gap:8px;align-items:center}
  .owb-cal-f .lg span{display:inline-flex;align-items:center;gap:3px}
  .owb-cal-f .lg em{width:5px;height:5px;border-radius:50%;display:inline-block}
  .owb-cal-f .lg em.ok{background:#0f9d6e}.owb-cal-f .lg em.bad{background:#e11d48}
  `;

  /* ============ 面板 HTML ============ */
  var HTML = `
  <button class="owb-fab" id="owb-fab" title="运维日报工作台">⚡</button>
  <div class="owb-page" id="owb-page">
    <div class="owb-ph">
      <div class="owb-ph-row">
        <div>
          <div class="owb-ptitle">运维日报工作台<span class="owb-ver" id="owb-ver"></span></div>
          <div class="owb-pmeta">自动同步「计划中心」运行记录 · 登记一次，工时与日报一起出</div>
          <div class="owb-scope" id="owb-scope"></div>
        </div>
        <div class="owb-top-sp"></div>
        <button class="owb-mini" id="owb-scrape">↻ 重新抓取</button>
        <button class="owb-gen" id="owb-gen">⚡ 一键生成工时 + 日报</button>
        <button class="owb-x" id="owb-x" title="返回原页面">✕</button>
      </div>
      <div class="owb-tabs">
        <button class="owb-tab active" data-tab="reg">今日登记</button>
        <button class="owb-tab" data-tab="worklog">工时文本</button>
        <button class="owb-tab" data-tab="report">日报成品</button>
      </div>
    </div>
    <div class="owb-banner" id="owb-banner">正在读取页面运行统计…</div>
    <div class="owb-body">
      <!-- 登记 Tab -->
      <div class="owb-panel-r active" id="owb-p-reg">
        <div class="owb-reg" style="width:calc(50% - 6px)">
          <div class="owb-sec-h"><div><b id="owb-reg-title">今日工作登记</b><br><span id="owb-reg-sub">每条同时供工时和日报使用</span></div><button class="owb-mini pri" id="owb-toggle-form">+ 新增</button></div>
          <div class="owb-daywrap">
          <div class="owb-daybar" id="owb-daybar">
            <button class="owb-daynav" id="owb-day-prev" title="前一天">‹</button>
            <button class="owb-daybtn cur" id="owb-day-open" title="按日期查看那天的处理与完成情况">📅 <span id="owb-day-label">今天</span><i class="owb-daybadge" id="owb-day-badge"></i></button>
            <button class="owb-daynav" id="owb-day-next" title="后一天">›</button>
            <button class="owb-daybtn all" id="owb-day-today" title="回到今天">今天</button>
            <button class="owb-daybtn all" id="owb-day-all" title="不加日期过滤，查看全部记录">全部</button>
            <span class="owb-dayhint" id="owb-day-hint"></span>
          </div>
          <div class="owb-stripbar"><div class="owb-strip" id="owb-strip"></div></div>
          </div>
          <div class="owb-warnbar" id="owb-warnbar"></div>
          <div class="owb-statline" id="owb-open-stat" style="display:none"></div>
          <form class="owb-form" id="owb-form">
            <div class="owb-row">
              <label class="owb-fld"><span>客户 / 项目</span><input id="o-customer" list="o-cust-list" required></label>
              <label class="owb-fld"><span>工作类型</span><input id="o-worktype" list="o-wt-list" value="运维"></label>
            </div>
            <label class="owb-fld"><span>工作内容</span><input id="o-content" placeholder="如：日常运维处理失败问题"></label>
            <div class="owb-row">
              <label class="owb-fld"><span>工时</span><input id="o-hours" type="number" step="0.1" min="0" placeholder="2.5"></label>
              <label class="owb-fld"><span>状态</span><select id="o-status">
                <option>处理中</option><option>待处理</option><option>待客户反馈</option><option>已处理</option><option>已完成</option><option>未开始</option><option>阻塞暂停</option>
              </select></label>
            </div>
            <div class="owb-row">
              <label class="owb-fld"><span>任务分类</span><select id="o-taskType">
                <option>日常任务</option><option>实时任务</option><option>回溯任务</option>
              </select></label>
              <label class="owb-fld"><span>日报分类</span><select id="o-category">
                <option>连接器异常</option><option>店铺异常</option><option>平台异常</option>
              </select></label>
            </div>
            <label class="owb-fld"><span>问题 / 风险</span><textarea id="o-risk" rows="3"></textarea></label>
            <div class="owb-form-act"><button type="button" class="owb-mini" id="owb-cancel-form">取消</button><button type="submit" class="owb-mini pri">保存</button></div>
          </form>
          <datalist id="o-cust-list"></datalist>
          <datalist id="o-wt-list"><option value="运维"></option><option value="部署"></option><option value="排查"></option><option value="补数"></option><option value="巡检"></option></datalist>
          <div class="owb-list" id="owb-list"></div>
          <div class="owb-empty" id="owb-empty"><div>📋</div><b>还没有登记</b><span>点右上角「+ 新增」记录第一条</span></div>
        </div>
        <div class="owb-side">
          <div class="owb-mon" id="owb-mon">
            <div class="owb-mon-h">
              <span class="owb-dot" id="owb-mon-dot"></span><b>实时监测</b>
              <span class="owb-mon-state" id="owb-mon-state">待机</span>
              <span style="flex:1"></span>
              <select id="owb-mon-int" title="巡检间隔">
                <option value="30">30 秒</option><option value="60" selected>1 分钟</option>
                <option value="120">2 分钟</option><option value="300">5 分钟</option><option value="600">10 分钟</option>
              </select>
              <label class="owb-switch" title="开关实时监测"><input type="checkbox" id="owb-mon-on"><span></span></label>
            </div>
            <div class="owb-mon-body" id="owb-mon-body">开启后按间隔<b>直读运行记录接口巡检全天数据</b>（不翻页、不点你的表格，你停在哪一页就还在哪一页）：<br>取数执行 / 数据入库 任一列失败 → 登记一条问题（处理中），处理时长按客户 2 小时上限随机分配；<br>两列都成功 → 自动改成「已处理」；只有一列成功不算恢复。</div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <button class="owb-mini" id="owb-mon-now">立即扫描</button>
              <button class="owb-mini" id="owb-mon-full">全量巡检</button>
              <button class="owb-mini" id="owb-plan-refresh" title="重新读取计划管理里的日常 / 实时 / 回溯分类">刷新分类</button>
              <button class="owb-mini" id="owb-diag" title="报错没同步过来时点这个，把复制到的内容发我">诊断</button>
            </div>
          </div>
          <div class="owb-tk" id="owb-tk">
            <div class="owb-mon-h">
              <span class="owb-dot" id="owb-tk-dot"></span><b>工单中心</b>
              <span class="owb-mon-state" id="owb-tk-state">未同步</span>
              <span style="flex:1"></span>
              <label class="owb-switch" title="同步后自动把「错误详情」补进对应记录"><input type="checkbox" id="owb-tk-fill" checked><span></span></label>
            </div>
            <div class="owb-mon-body" id="owb-tk-body">同步会直接调工单中心的接口，只取<b>创建者 = 你（工单中心当前登录账号）</b>、<b>人工创建</b>、<b>当天</b>的工单：<br>标题 / 问题类型 / 连接器 / 问题描述 / <b>错误详情</b> / 状态。系统自动上报的、别人创建的、其它日期的一律不进日报。<br>右侧开关打开时，同步后还会用当天全部工单按「计划名 + 店铺」把<b>错误详情</b>自动补进未结案记录。</div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <button class="owb-mini" id="owb-tk-sync">同步工单</button>
              <button class="owb-mini" id="owb-tk-open">打开工单中心</button>
              <button class="owb-mini" id="owb-tk-add">未完成工单登记</button>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px;align-items:center">
              <span style="color:#94a3b8;font-size:12px;flex:0 0 auto">工单中心地址</span>
              <input id="owb-tk-base" style="flex:1;min-width:0;height:26px;border:1px solid #e2e8f0;border-radius:6px;padding:0 8px;font-size:12px;color:#475569;background:#fff" placeholder="https://dep-cloud-fe-ops.ii-ai.tech/tickets" title="工单中心和门户不是同一个域名，这里填工单中心实际地址（改完自动保存）">
            </div>
            <div style="display:flex;gap:6px;margin-top:8px;align-items:center">
              <span style="color:#94a3b8;font-size:12px;flex:0 0 auto">我的创建者名</span>
              <input id="owb-tk-me" style="flex:1;min-width:0;height:26px;border:1px solid #e2e8f0;border-radius:6px;padding:0 8px;font-size:12px;color:#475569;background:#fff" placeholder="工单中心登录名（一般自动识别）" title="只统计「创建者 = 这个名字」的工单；默认取工单中心的登录账号，识别不对就在这里改">
              <button class="owb-mini" id="owb-tk-me-save">保存</button>
            </div>
            <div class="owb-tk-list" id="owb-tk-list"></div>
          </div>
          <div class="owb-sec-h"><div><b>页面运行统计</b><br><span>从「计划中心」表格自动抓取</span></div><button class="owb-mini" id="owb-scrape2">↻ 重新抓取</button></div>
          <div id="owb-scrape-info" style="padding:16px;color:#94a3b8;text-align:center;line-height:2;overflow:auto">点右上角「↻ 重新抓取」<br>直读「计划中心 · 运行记录」接口里取数执行 / 数据入库的状态<br>（不翻页、不点击页面，全天一次取全）</div>
        </div>
      </div>
      <!-- 工时 Tab -->
      <div class="owb-panel-r" id="owb-p-worklog">
        <div class="owb-wl">
          <div class="owb-toolbar">
            <div class="owb-seg"><button class="active" data-wl="detail">明细（每条 5 行）</button><button data-wl="summary">按客户汇总</button></div>
            <div style="display:flex;align-items:center;gap:10px"><span class="owb-meta" id="owb-wl-meta"></span><button class="owb-mini pri" id="owb-copy-wl">复制全部</button></div>
          </div>
          <pre class="owb-code" id="owb-wl-text">登记工作后点「一键生成工时+日报」，这里按 5 行模板生成。</pre>
          <div class="owb-tip"><b>模板：</b>项目名称 / 工作类型 / 工作内容 用【】包裹，工时为纯数字，问题/风险为纯文本，多条换行连接。</div>
        </div>
      </div>
      <!-- 日报 Tab -->
      <div class="owb-panel-r" id="owb-p-report">
        <div class="owb-rp">
          <aside class="owb-cfg">
            <div class="owb-cfg-h"><b>日报配置</b><button class="owb-mini" id="owb-copy-rp">复制文本</button></div>
            <div class="owb-cfg-b">
              <div class="owb-sec"><h4>基础信息</h4>
                <div class="owb-g2">
                  <label class="owb-fld"><span>客户名称</span><input id="r-clientName"></label>
                  <label class="owb-fld"><span>汇报人</span><input id="r-reporter"></label>
                  <label class="owb-fld"><span>开始日期</span><input id="r-startDate" type="date"></label>
                  <label class="owb-fld"><span>结束日期</span><input id="r-endDate" type="date"></label>
                  <label class="owb-fld"><span>落款时刻</span><input id="r-reportTime" type="time"></label>
                  <label class="owb-fld"><span>系统状态</span><select id="r-systemStatus"><option value="normal">🟢 系统平稳</option><option value="warning">🔴 有风险</option></select></label>
                </div>
              </div>
              <div class="owb-sec"><h4>运行状态分布</h4>
                <label class="owb-fld"><span>统计维度</span><select id="r-dimension"><option>任务</option><option>连接器</option><option>店铺</option><option>表</option></select></label>
                <div class="owb-g2 owb-gap">
                  <label class="owb-fld"><span>运行总数</span><input id="r-total" type="number"></label>
                  <label class="owb-fld"><span>成功数</span><input id="r-success" type="number"></label>
                  <label class="owb-fld"><span>运行中</span><input id="r-running" type="number"></label>
                  <label class="owb-fld"><span>待运行</span><input id="r-pending" type="number"></label>
                </div>
                <div class="owb-failbox">失败（自动）：<b id="r-failed">0</b></div>
                <div class="owb-g2 owb-gap">
                  <label class="owb-fld"><span>异常拦截数</span><input id="r-intercept" type="number"></label>
                  <label class="owb-fld"><span>故障响应速度</span><input id="r-response"></label>
                </div>
              </div>
              <div class="owb-sec owb-amber">
                <div class="owb-sech"><h4>客户待办事项</h4><label class="owb-switch"><input type="checkbox" id="r-hasTodo" checked><span></span></label></div>
                <div id="r-todos"></div><button class="owb-add" id="owb-add-todo">+ 添加待办项</button>
              </div>
              <div class="owb-sec">
                <div class="owb-sech"><h4>运维处理记录</h4><button class="owb-mini" id="owb-add-issue">+ 添加记录</button></div>
                <div id="r-issues"></div>
              </div>
              <div class="owb-sec"><h4>情绪价值寄语</h4><label class="owb-fld"><textarea id="r-emotional" rows="2"></textarea></label></div>
              <div class="owb-sec" style="border:none"><h4>数据备份</h4>
                <div style="display:flex;gap:8px"><button class="owb-mini" id="owb-export">导出 JSON</button><button class="owb-mini" id="owb-import">导入 JSON</button></div>
                <input type="file" id="owb-file" accept=".json" style="display:none">
              </div>
            </div>
          </aside>
          <div class="owb-pv-wrap"><div class="owb-pv-badge">实时预览</div><div class="owb-pv-scroll"><div class="report-preview" id="owb-preview"></div></div></div>
        </div>
      </div>
    </div>
  </div>
  <div class="owb-mask" id="owb-mask"><div class="owb-modal">
    <div class="owb-modal-h"><b>编辑登记</b><button class="owb-x" id="owb-edit-x">×</button></div>
    <form class="owb-form show" id="owb-edit-form" style="border:none">
      <div class="owb-row"><label class="owb-fld"><span>客户 / 项目</span><input id="e-customer" required></label><label class="owb-fld"><span>工作类型</span><input id="e-worktype"></label></div>
      <label class="owb-fld"><span>工作内容</span><input id="e-content"></label>
      <div class="owb-row"><label class="owb-fld"><span>工时</span><input id="e-hours" type="number" step="0.1" min="0"></label>
        <label class="owb-fld"><span>状态</span><select id="e-status"><option>处理中</option><option>待处理</option><option>待客户反馈</option><option>已处理</option><option>已完成</option><option>未开始</option><option>阻塞暂停</option></select></label></div>
      <div class="owb-row"><label class="owb-fld"><span>任务分类</span><select id="e-taskType"><option>日常任务</option><option>实时任务</option><option>回溯任务</option></select></label>
        <label class="owb-fld"><span>日报分类</span><select id="e-category"><option>连接器异常</option><option>店铺异常</option><option>平台异常</option></select></label></div>
      <label class="owb-fld"><span>问题 / 风险</span><textarea id="e-risk" rows="3"></textarea></label>
      <label class="owb-fld"><span>具体报错（连接器 / 失败原因）</span><textarea id="e-err" rows="2" placeholder="自动监测抓到会填在这里，也可手工补充"></textarea></label>
      <div class="owb-form-act"><button type="button" class="owb-mini" id="owb-edit-cancel">取消</button><button type="submit" class="owb-mini pri">保存修改</button></div>
    </form>
  </div></div>
  <div class="owb-toast" id="owb-toast"></div>
  `;

  /* ============ 左侧菜单文本入口（替代右下角圆按钮） ============ */
  var MENU_ID='owb-side-entry';
  var MENU_TXT='日报工作台';
  var MENU_VER='v'+VER;
  var MENU_ANCHORS=['参数管理','数据中心','店铺管理','连接器测算','计划中心'];
  var menuFail=0;
  /* 诊断：万一还是没出现，可在控制台看 window.__OWB_DIAG 判断卡在哪一步 */
  var DIAG=window.__OWB_DIAG={tries:0,anchor:false,list:false,entry:false,err:''};

  function normTxt(el){
    return ((el && el.textContent) || '').replace(/[\s\u00a0]+/g,'');
  }
  function inSidebar(r){
    return r && r.width>40 && r.width<440 && r.height>14 && r.height<96 && r.left>-6 && r.left<440;
  }

  /* ① 文字法：找「参数管理」这一行（最内侧、面积最小、位于左侧的那个） */
  function findAnchorRow(){
    var nodes, i, el, r, area, best=null, bestArea=1e12;
    try{ nodes=document.querySelectorAll('li,a,div,span'); }catch(e){ return null; }
    for(var a=0;a<MENU_ANCHORS.length;a++){
      var want=MENU_ANCHORS[a];
      for(i=0;i<nodes.length;i++){
        el=nodes[i];
        if(el.id===MENU_ID) continue;
        var t=normTxt(el);
        if(t!==want && !(t.length<=want.length+3 && t.indexOf(want)===0)) continue;
        r=el.getBoundingClientRect();
        if(!inSidebar(r)) continue;
        area=r.width*r.height;
        if(!best || area<bestArea){ best=el; bestArea=area; }
      }
      if(best) return best;
    }
    return null;
  }

  /* ② 结构法：找「一排高度相近、左边界对齐的菜单行」所在容器，不依赖任何文字 */
  function findSidebarList(){
    var nodes;
    try{ nodes=document.querySelectorAll('ul,div,nav,aside,section'); }catch(e){ return null; }
    var best=null, bestN=0;
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i], r=el.getBoundingClientRect();
      if(r.left<-6 || r.left>220) continue;
      if(r.width<120 || r.width>460) continue;
      if(r.height<160) continue;
      var kids=el.children;
      if(kids.length<4 || kids.length>20) continue;
      var n=0, ref=-1, same=0;
      for(var c=0;c<kids.length;c++){
        var kr=kids[c].getBoundingClientRect();
        if(kr.height<20 || kr.height>80 || kr.width<110) continue;
        n++;
        if(ref<0) ref=Math.round(kr.left);
        if(Math.abs(Math.round(kr.left)-ref)<=3) same++;
      }
      if(n>=4 && same>=n-1 && n>bestN){ bestN=n; best=el; }
    }
    return best;
  }

  /* 从命中文字往上找真正的「菜单行」元素 */
  function findRowBox(el){
    var n=el, i;
    for(i=0;i<8 && n;i++){
      if(n.tagName==='LI') return n;
      n=n.parentElement;
    }
    var node=el;
    for(i=0;i<7 && node && node.parentElement;i++){
      var p=node.parentElement;
      if(!p || p===document.body) break;
      var vis=0;
      for(var c=0;c<p.children.length;c++){
        var rr=p.children[c].getBoundingClientRect();
        if(rr.height>=18 && rr.height<=80 && rr.width>60) vis++;
      }
      if(vis>=3) return node;
      node=p;
    }
    return el;
  }

  /* 容器里是不是「竖着排的一列行」——不是的话说明这个父节点只是个包装 */
  function isVerticalList(el){
    if(!el || el.children.length<2) return false;
    var a=el.children[0].getBoundingClientRect();
    var b=el.children[1].getBoundingClientRect();
    if(a.height<10 || b.height<10) return false;
    return (b.top-a.top)>6 && Math.abs(a.left-b.left)<8;
  }

  /* 把内层（折叠子菜单里的）列表升到侧栏最外层那一列。
     以前入口插在「参数管理」所在的那一层，展开/收起计划中心时层级会变，
     入口就跟着上下跳——用户看到的现象是「切菜单时我这个菜单会变位置」。
     现在一律贴到最外层菜单末尾，位置固定。 */
  function outerSidebarList(list){
    var cur=list, guard=0;
    try{
      var p=cur.parentElement;
      while(p && p!==document.body && guard++<8){
        var tag=p.tagName;
        if(tag==='UL' || tag==='OL' || p.getAttribute('role')==='menu'){
          var r=p.getBoundingClientRect();
          if(r.left<380 && isVerticalList(p)) cur=p;
        }
        p=p.parentElement;
      }
    }catch(e){}
    return cur;
  }

  /* 量出「菜单文字」相对列表的左偏移、字号字体颜色，让新条目和它们严格对齐 */
  /* 量出「图标列 / 文字列」的位置和字号字体颜色，让新条目和菜单严格对齐 */
  function sampleMenuRow(row, list){
    var lr=list.getBoundingClientRect();
    var out={ iconLeft:null, iconW:0, iconColor:'', textLeft:null,
              height:0, fontSize:'', fontFamily:'', fontWeight:'', color:'' };
    try{
      out.height=row.getBoundingClientRect().height;
      var cs=window.getComputedStyle(row);
      out.fontSize=cs.fontSize; out.fontFamily=cs.fontFamily; out.fontWeight=cs.fontWeight; out.color=cs.color;
      /* 图标：行内第一个尺寸在 10~26px 的元素 */
      var kids=row.querySelectorAll('i,svg,img,em,span');
      for(var i=0;i<kids.length;i++){
        var kr=kids[i].getBoundingClientRect();
        if(kr.width>=10 && kr.width<=26 && kr.height>=10 && kr.height<=26){
          out.iconLeft=kr.left-lr.left;
          out.iconW=kr.width;
          var ics=window.getComputedStyle(kids[i]);
          if(ics.color && ics.color!=='rgba(0, 0, 0, 0)') out.iconColor=ics.color;
          break;
        }
      }
      /* 文字左边界 */
      var w=document.createTreeWalker(row, NodeFilter.SHOW_TEXT, null, false), n, hit=null;
      while((n=w.nextNode())){
        if(n.nodeValue && /[^\s]/.test(n.nodeValue)){ hit=n; break; }
      }
      if(hit){
        var rg=document.createRange(); rg.selectNodeContents(hit);
        var tr=rg.getBoundingClientRect();
        if(tr.width>0 && tr.height>0){
          out.textLeft=tr.left-lr.left;
          var pcs=window.getComputedStyle(hit.parentElement||row);
          out.fontSize=pcs.fontSize||out.fontSize;
          out.fontFamily=pcs.fontFamily||out.fontFamily;
          out.fontWeight=pcs.fontWeight||out.fontWeight;
          out.color=pcs.color||out.color;
        }
      }
    }catch(e){}
    return out;
  }

  /* 和门户同一套线描风格的「文档」图标 */
  function rowIconSvg(size, color, marginRight){
    return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="'+color+'" '
      +'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" '
      +'style="flex:0 0 '+size+'px;margin-right:'+marginRight+'px">'
      +'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>'
      +'<path d="M9.6 11.6h6M9.6 15h6M9.6 18.2h3.6"/></svg>';
  }

  function bindEntry(el){
    if(el && el.getAttribute && el.getAttribute('data-owb-cloned')==='1'){
      /* 克隆来的原生行：hover 交给门户自己的 CSS，别用内联覆盖 */
    }else{
      el.onmouseenter=function(){ if(!pageState.open) el.style.background='#f6f8fa'; };
      el.onmouseleave=function(){ if(!pageState.open) el.style.background='transparent'; };
    }
    /* 点击不在这里处理：统一交给 document 捕获阶段的处理器。
       门户（Vue/Element）常在 document 上做路由拦截，先 stopPropagation 就把这里的点击吞掉了，
       表现就是「点了一点反应都没有」。 */
  }

  /* ===== 照抄取数宝后台助手的做法（它的 raBuildSidebarMenuItem / raSyncMenuHighlight）=====
     它不自己画菜单项：用门户自己的 class 建 <li>，选中时只切换门户自己的选中 class，
     灰底 / 橙字 / 左侧橙竖条全由门户 CSS 画出来。
     这里再往前走一步——直接把门户现成的一行 cloneNode 过来，class、内联样式、图标容器、
     缩进层级全部原样继承，普通态与原生逐像素一致；选中态照样借门户的 class。
     手搓那条（buildEntryManual）只在克隆不到模板行时兜底。 */
  function pickTemplateRow(list, ref){
    var cands=[], i;
    if(ref && ref.tagName) cands.push(ref);
    try{
      var kids=list.children;
      for(i=0;i<kids.length;i++){ if(kids[i]!==ref) cands.push(kids[i]); }
      var deep=list.querySelectorAll('li,a,div');
      for(i=0;i<deep.length && i<240;i++){ if(deep[i]!==ref) cands.push(deep[i]); }
    }catch(e){}
    for(i=0;i<cands.length;i++){
      var el=cands[i];
      if(!el || el.id===MENU_ID || el.getAttribute('data-owb-entry')) continue;
      if(el.querySelector && el.querySelector('ul,ol')) continue;      /* 折叠项带着子列表，不能当模板 */
      var t=normTxt(el);
      if(!t || t.length>16) continue;
      if(rowSelected(el)) continue;                                    /* 别把选中态一起克隆进来 */
      var r=el.getBoundingClientRect();
      if(r.height<22 || r.height>58 || r.width<90) continue;
      if(!inSidebar(r)) continue;
      return el;
    }
    return null;
  }
  function stripActiveMarks(node){
    try{
      node.removeAttribute('id'); node.removeAttribute('aria-current');
      node.removeAttribute('aria-expanded'); node.removeAttribute('aria-selected');
      node.removeAttribute('data-active'); node.removeAttribute('onclick');
      var cls=Array.prototype.slice.call(node.classList||[]);
      for(var i=0;i<cls.length;i++){
        if(/active|selected|current|open|expand|checked/i.test(cls[i])) node.classList.remove(cls[i]);
      }
      if(node.style){
        if(isOrange(node.style.color)) node.style.color='';
        if(node.style.backgroundColor) node.style.backgroundColor='';
      }
    }catch(e){}
  }
  function buildEntryByClone(list, ref, after){
    var tpl=pickTemplateRow(list, ref);
    if(!tpl) return null;
    var el=tpl.cloneNode(true);
    stripActiveMarks(el);                       /* 先清身份/激活痕迹，再写我们自己的标记（否则 id 会被清掉） */
    el.id=MENU_ID;
    el.setAttribute('data-owb-entry','1');
    el.setAttribute('data-owb-cloned','1');
    el.title=MENU_TXT+' '+MENU_VER;
    var inner=el.querySelectorAll('*');
    for(var i=0;i<inner.length;i++) stripActiveMarks(inner[i]);
    /* 保留原生容器，只换里面的文字与图标 */
    var textEl=null, iconEl=null;
    for(var j=0;j<inner.length;j++){
      var m=inner[j];
      var txt=String(m.textContent||'');
      if(!textEl && m.children.length===0 && /[^\s]/.test(txt)) textEl=m;
    }
    /* 图标容器：图标的文字是空的，所以上面那轮拿不到，单独找一遍 */
    for(var k=0;k<inner.length;k++){
      var n2=inner[k];
      if(/[^\s]/.test(String(n2.textContent||''))) continue;
      if(n2.querySelector('svg,img,i,em,use') || /icon/i.test(String(n2.className||''))){ iconEl=n2; break; }
    }
    var iconColor='#98a2b3';
    if(iconEl){
      try{
        iconEl.innerHTML=rowIconSvg(16, iconColor, 0);
        if(iconEl.style){ iconEl.style.display='inline-flex'; iconEl.style.alignItems='center'; iconEl.style.justifyContent='center'; }
      }catch(e){}
    }
    if(textEl){
      textEl.textContent=MENU_TXT;
    }else{
      var sp=document.createElement('span');
      sp.textContent=MENU_TXT;
      el.appendChild(sp);
    }
    if(el.style){ el.style.cursor='pointer'; el.style.overflow='visible'; }
    el.setAttribute('data-owb-color','');
    el.setAttribute('data-owb-icon', iconColor);
    el.setAttribute('data-owb-weight','');
    list.insertBefore(el, after?after.nextSibling:null);
    return el;
  }

  function buildEntry(list, ref, after){
    var el=null;
    try{ el=buildEntryByClone(list, ref, after); }catch(e){ el=null; }
    if(el) return el;
    return buildEntryManual(list, ref, after);
  }

  /* 兜底：自建一条干净的行（克隆不到门户菜单行时才用） */
  function buildEntryManual(list, ref, after){
    var el=document.createElement('div');
    var s=sampleMenuRow(ref||list.firstElementChild||list, list);
    var iconSize=Math.round(s.iconW||16); if(iconSize<14||iconSize>22) iconSize=16;
    var padL=(s.iconLeft!=null && s.iconLeft>2) ? Math.round(s.iconLeft)
            : (s.textLeft!=null && s.textLeft>2 ? Math.round(s.textLeft) : 20);
    var gap=(s.iconLeft!=null && s.textLeft!=null)
            ? Math.max(4, Math.round(s.textLeft-s.iconLeft-iconSize)) : 9;
    /* 参照行有可能正好是门户的「当前选中行」（橙字）。不能把橙色当成普通态存下来，
       否则入口没点开时也是橙字——用户截图里就是这个现象。 */
    var txtColor=(s.color && !isOrange(s.color)) ? s.color : '#5b6472';
    var iconColor=(s.iconColor && s.iconColor!=='rgba(0, 0, 0, 0)' && !isOrange(s.iconColor)) ? s.iconColor : '#98a2b3';
    el.id=MENU_ID;
    el.setAttribute('data-owb-entry','1');
    el.title=MENU_TXT+' '+MENU_VER;
    el.style.cssText='display:flex;align-items:center;box-sizing:border-box;flex:0 0 auto;align-self:stretch;'
      +'width:auto;min-width:0;height:'+Math.round(s.height||44)+'px;padding:0 12px 0 '+padL+'px;'
      +'font-size:'+(s.fontSize||'14px')+';font-family:'+(s.fontFamily||'inherit')+';'
      +'font-weight:'+(s.fontWeight||'400')+';color:'+txtColor+';'
      +'line-height:normal;letter-spacing:normal;text-transform:none;white-space:nowrap;'
      +'overflow:hidden;text-overflow:ellipsis;background:transparent;border:0;margin:0;padding-top:0;'
      +'cursor:pointer;user-select:none;text-decoration:none;visibility:visible;opacity:1;float:none;position:static';
    el.setAttribute('data-owb-color', txtColor);
    el.setAttribute('data-owb-weight', s.fontWeight||'400');
    el.setAttribute('data-owb-icon', iconColor);
    el.innerHTML=rowIconSvg(iconSize, iconColor, gap);
    el.appendChild(document.createTextNode(MENU_TXT));
    list.insertBefore(el, after?after.nextSibling:null);
    return el;
  }

  /* 兜底：实在插不进菜单时，贴在侧栏那一列固定显示，保证点得到（同样只有文字） */
  function buildPinned(row){
    var el=document.createElement('div');
    el.id=MENU_ID;
    el.setAttribute('data-owb-pinned','1');
    var box=row?findRowBox(row):null;
    var r=box?box.getBoundingClientRect():(row?row.getBoundingClientRect():null);
    var left=r?Math.max(4,r.left):10;
    var top=r?Math.round(Math.min(r.bottom+6, window.innerHeight-56)):150;
    var w=r?Math.max(140,r.width):180;
    el.style.cssText='position:fixed;z-index:2147483000;left:'+left+'px;top:'+top+'px;width:'+Math.round(w)+'px;'
      +'height:38px;display:flex;align-items:center;box-sizing:border-box;padding:0 14px;background:#fff;'
      +'border:1px solid #e5e7eb;border-radius:6px;box-shadow:0 2px 8px rgba(15,23,42,.10);'
      +'color:#5b6472;font-size:14px;cursor:pointer;user-select:none;white-space:nowrap';
    el.title=MENU_TXT+' '+MENU_VER;
    el.setAttribute('data-owb-icon','#98a2b3');
    el.setAttribute('data-owb-color','#5b6472');
    el.innerHTML=rowIconSvg(17,'#98a2b3',8);
    el.appendChild(document.createTextNode(MENU_TXT));
    document.body.appendChild(el);
    return el;
  }

  /* 入口是否真的看得见、文字是否真的排出来 */
  function entryUsable(){
    var e=document.getElementById(MENU_ID);
    if(!e || !e.isConnected) return false;
    var r=e.getBoundingClientRect();
    if(r.width<60 || r.height<10) return false;
    var cs=window.getComputedStyle(e);
    if(cs.display==='none' || cs.visibility==='hidden' || cs.opacity==='0') return false;
    try{
      /* 入口可能是克隆来的原生行，文字在 span 里而不是直接子文本节点，用 TreeWalker 找 */
      var tn=null, w=document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null, false), tnode;
      while((tnode=w.nextNode())){
        if(tnode.nodeValue && /[^\s]/.test(tnode.nodeValue)){ tn=tnode; break; }
      }
      if(!tn) return false;                     /* 文字节点都没了 = 被清掉了 */
      var rg=document.createRange();
      rg.selectNodeContents(tn);
      var tr=rg.getBoundingClientRect();
      if(tr.width<24 || tr.height<6) return false;   /* 文字没排出来 = 被裁掉了 */
    }catch(err){}
    return true;
  }

  /* 页面上有没有门户特征文字（用于兜底入口的放行判断） */
  function owbHasPortalText(){
    try{
      var t=String((document.body&&document.body.innerText)||'').slice(0,6000);
      return /计划中心|运行记录|参数管理/.test(t);
    }catch(e){ return false; }
  }

  /* 明显是别的业务系统（比如用户自己的数据核对工具）：整页不碰 */
  function owbNotPortalPage(){
    if(OWB_FORCE_FLAG) return false;
    try{
      var t=String((document.body&&document.body.innerText)||'').slice(0,6000);
      if(/计划中心|运行记录|参数管理/.test(t)) return false;
      if(/数据核对|比对规则|取值规则|开始比对/.test(t)) return true;
    }catch(e){}
    return false;
  }

  function injectSideEntry(){
    if(entryUsable()) return true;
    DIAG.tries++;
    /* 运维系统自己的业务页：任何形状的入口（菜单项 / 悬浮卡片）都不许出现 */
    if(owbNoEntryPage()){ DIAG.err='ops-console'; return false; }
    if(owbNotPortalPage()){ DIAG.err='not-portal'; return false; }
    var old=document.getElementById(MENU_ID);
    if(old && old.parentNode) old.parentNode.removeChild(old);

    var row=null, list=null, after=null, ref=null, el=null;
    try{
      row=findAnchorRow();
      DIAG.anchor=!!row;
      var box=row?findRowBox(row):null;
      /* 父节点必须真的是「竖排的一列」，否则说明只是包装层，改用结构法 */
      var cand=(box && box.parentElement) || null;
      list=isVerticalList(cand) ? cand : findSidebarList();
      DIAG.list=!!list;
      if(!list) return false;
      /* 位置固定到最外层菜单末尾（不再跟着「参数管理」那一层走） */
      try{ list=outerSidebarList(list)||list; }catch(e){}
      after=null;
      /* 参照行：取列表里一条正常的、带文字的、非子菜单的行 */
      var kids=list.children;
      for(var i=0;i<kids.length;i++){
        var c=kids[i];
        if(c===after || c.id===MENU_ID) continue;
        if(c.querySelector && c.querySelector('ul')) continue;
        if(!normTxt(c)) continue;
        if(!inSidebar(c.getBoundingClientRect())) continue;
        ref=c; break;
      }
      /* 必须真的识别到门户侧栏那一列（有「参数管理/计划中心/运行记录」这类锚点）才插，
         否则说明这页只是碰巧有一列竖排元素（比如你自己工具的输入框组），不插 */
      if(menuFail<2 && (DIAG.anchor || OWB_FORCE_FLAG)) el=buildEntry(list, ref, after);
    }catch(e){
      DIAG.err=String(e&&e.message||e);
      el=null;
    }
    /* 兜底悬浮入口只在可信业务站出现：别的站点（例如你自己的数据核对工具）插不进菜单就保持干净 */
    /* 兜底悬浮入口：要么是可信业务站，要么页面明确带门户特征文字；否则宁可不出现 */
    if(!el && (OWB_TRUST_HOST || owbHasPortalText())){ try{ el=buildPinned(row); }catch(e){ DIAG.err=String(e&&e.message||e); } }
    if(!el) return false;
    bindEntry(el);
    /* 趁门户此刻还有原生选中行，先把「选中 class」采下来（取数宝也是靠这个切高亮） */
    try{ nativeActiveClasses(); }catch(e){}
    if(pageState.open) setEntryActive(true);
    DIAG.entry=entryUsable();
    if(DIAG.entry){ menuFail=0; return true; }
    menuFail++;
    return false;
  }
  /* ============ 内嵌页面：铺满内容区（非弹窗） ============ */
  var pageState={ open:false, host:null, hostDisplay:'', lastHref:location.href, lastPath:location.pathname, openedAt:0 };
  /* 抓取状态：scraping=正在抓（会翻页）；scrapeAbort=用户已关页面，立即停止翻页 */
  var scraping=false, scrapeAbort=false;

  /* 把工作台容器顶到最上层 + 固定定位，避免被门户 SPA 的层叠上下文压住 */
  function raiseHost(){
    var h=document.getElementById('owb-root'); if(!h) return;
    try{
      h.style.position='fixed'; h.style.left='0'; h.style.top='0';
      h.style.width='0'; h.style.height='0';
      h.style.zIndex='2147483600';
      h.style.pointerEvents='none';
      if(document.body.lastElementChild!==h) document.body.appendChild(h);
    }catch(e){}
  }

  /* 用「侧边栏右边界」算出内容区范围，不依赖页面内部结构 */
  function measureRegion(){
    var anchor=document.getElementById(MENU_ID);
    var sideRight=0, top=-1;
    if(anchor){
      var n=anchor, guard=0;
      while(n && guard++<8){
        var r=n.getBoundingClientRect();
        /* 只认「窄而高」的侧边栏容器，别把整页容器也算进来 */
        if(r.left<120 && r.height>window.innerHeight*0.4 && r.width<window.innerWidth*0.5){
          if(r.right>sideRight) sideRight=r.right;
          if(top<0 || r.top<top) top=r.top;
        }
        n=n.parentElement;
      }
    }
    if(!sideRight || sideRight>window.innerWidth*0.5) sideRight=200;
    if(top<0 || top>window.innerHeight*0.3) top=56;
    return { left:sideRight, top:top, right:window.innerWidth-8, bottom:window.innerHeight-8 };
  }

  /* 找不到内容区也要能盖满，所以先按 region 覆盖，再顺手隐藏原内容（仅当确实是内容区） */
  function findContentHost(){
    var anchor=document.getElementById(MENU_ID);
    if(!anchor) return null;
    var reg=measureRegion();
    var node=anchor;
    for(var up=0; up<10 && node.parentElement; up++){
      node=node.parentElement;
      var kids=node.children, best=null, bestArea=0;
      for(var i=0;i<kids.length;i++){
        var el=kids[i];
        if(el===anchor || el.contains(anchor)) continue;
        var r=el.getBoundingClientRect();
        if(r.width < window.innerWidth*0.4 || r.height < window.innerHeight*0.35) continue;
        if(r.left < reg.left-60) continue;
        var area=r.width*r.height;
        if(area>bestArea){ bestArea=area; best=el; }
      }
      if(best) return best;
    }
    return null;
  }

  function applyPageRect(){
    var p=S('owb-page'); if(!p) return;
    var g=measureRegion();
    var left=Math.max(0,g.left), top=Math.max(0,g.top);
    var w=g.right-left, h=g.bottom-top;
    /* 算出来的区域太小时直接用「侧栏 200 + 顶栏 56」的安全值，宁可铺满也不要挤成一条 */
    if(w<480 || h<320){ left=200; top=56; w=Math.max(480, window.innerWidth-208); h=Math.max(320, window.innerHeight-64); }
    p.style.left=left+'px'; p.style.top=top+'px';
    p.style.width=w+'px'; p.style.height=h+'px';
  }

  /* ===== 菜单选中态：和门户原生一致，且同一时间只高亮一个 =====
     打开工作台时：
       1) 读取门户当前选中行的完整外观（底色 / 文字色 / 图标色 / 边框 / 左侧竖条）；
       2) 把侧栏里所有原生高亮（含伪元素、边框、图标色）统一压成普通态；
       3) 把读到的外观完整套到自建的「日报工作台」行。
     门户 SPA 会重渲染侧栏，所以每秒重做一次（同步完成，不会闪）。 */
  var NATIVE_SEL_CACHE=null, NATIVE_DIM_AT=0;
  var NATIVE_DIM_STYLE_ID='owb-native-dim-style';
  /* 选中态一律走这条专用样式表（class + !important），不再靠逐条写 inline：
     门户自己的 CSS 常带 !important，inline 会被顶掉，表现就是「文字变橙了但底色/竖条没出来」。 */
  var ENTRY_STYLE_ID='owb-entry-sel-style', ENTRY_SEL_CLASS='owb-sel';
  var OWB_DIM_CLASS='owb-menu-dim', OWB_HIDE_CLASS='owb-menu-bar-hide';
  var DIMMED=[], HIDDEN=[], ICON_FIXED=[];
  /* 门户原生选中态的实测值（店铺管理行取样）：浅灰底 / 橙字 / 2px 浅蓝上下边 / 3px 橙左竖条；
     图标在原生选中态里**不变色**，仍是普通灰。 */
  var DEFAULT_NATIVE_STYLE={ bg:'rgb(245,245,246)', color:'rgb(255,113,57)', icon:'',
    weight:'400', border:{Top:'2px solid rgb(186,231,255)',Bottom:'2px solid rgb(186,231,255)'},
    shadow:'', bar:{bg:'rgb(255,113,57)',w:3} };
  /* 程序化点击门户折叠菜单时，别让「点了侧栏就收起工作台」的监听误触发 */
  var OWB_SUPPRESS_EXIT=0;

  function rgbaParts(c){
    var m=String(c==null?'':c).match(/rgba?\(([^)]+)\)/i);
    if(!m) return null;
    var p=m[1].split(',');
    return { r:parseFloat(p[0])||0, g:parseFloat(p[1])||0, b:parseFloat(p[2])||0, a:(p.length>3?parseFloat(p[3]):1) };
  }
  function visibleBg(c){
    var p=rgbaParts(c);
    return !!(p && p.a>0.06 && (p.r<250 || p.g<250 || p.b<250));
  }
  function isOrange(c){
    var p=rgbaParts(c);
    return !!(p && p.a>0.2 && p.r>170 && p.g<185 && p.b<160 && (p.r-p.b)>45);
  }
  function blueish(c){
    var p=rgbaParts(c);
    return !!(p && p.a>0.2 && p.b>130 && (p.b-p.r)>30);
  }
  function borderVisible(cs, side){
    var w=parseFloat(cs['border'+side+'Width'])||0;
    if(w<=0) return false;
    var col=cs['border'+side+'Color'];
    return !!(col && col!=='transparent' && (isOrange(col)||blueish(col)||visibleBg(col)));
  }
  function pseudoBar(cs){
    if(!cs || cs.content==='none' || cs.content==='normal') return null;
    var bw=parseFloat(cs.borderLeftWidth)||0, bc=cs.borderLeftColor||'', bg=cs.backgroundColor||'';
    if(bw>0 && (isOrange(bc)||blueish(bc))) return { bg:bc, w:Math.max(2,Math.round(bw)) };
    if(isOrange(bg)||blueish(bg)) return { bg:bg, w:Math.max(2,Math.round(parseFloat(cs.width)||3)) };
    return null;
  }
  /* 侧栏里所有「像菜单行」的元素（自建入口除外） */
  function menuRows(){
    var list=findSidebarList(); if(!list) return [];
    var our=document.getElementById(MENU_ID), all=list.querySelectorAll('*'), out=[];
    for(var i=0;i<all.length;i++){
      var el=all[i];
      if(el===our || (our&&el.contains(our))) continue;
      var r=el.getBoundingClientRect();
      if(r.width<90 || r.width>360 || r.height<24 || r.height>64) continue;
      var t=normTxt(el); if(!t || t.length>16) continue;
      if(el.children.length>4) continue;
      out.push(el);
    }
    return out.filter(function(el){
      return !out.some(function(o){ return o!==el && el.contains(o); });
    });
  }
  /* 这一行是不是门户眼里的「当前选中」：class / 文字色 / 底色 / 边框 / 伪元素竖条 / 子元素文字色 */
  function rowSelected(el){
    var cs=getComputedStyle(el), cls=String(el.className||'');
    if(/active|selected|current|checked|is-active/i.test(cls)) return true;
    if(isOrange(cs.color) || visibleBg(cs.backgroundColor)) return true;
    if(borderVisible(cs,'Top') || borderVisible(cs,'Bottom') || borderVisible(cs,'Left')) return true;
    if(pseudoBar(getComputedStyle(el,'::before')) || pseudoBar(getComputedStyle(el,'::after'))) return true;
    var n=el.parentElement, g=0;
    while(n && g++<3){
      if(n.id===MENU_ID) break;
      var pcs=getComputedStyle(n);
      if(visibleBg(pcs.backgroundColor) || /active|selected|current|checked|is-active/i.test(String(n.className||''))) return true;
      n=n.parentElement;
    }
    var kids=el.querySelectorAll('*');
    for(var i=0;i<kids.length;i++){
      if(isOrange(getComputedStyle(kids[i]).color)) return true;
    }
    return false;
  }
  /* 独立的小竖条（不挂在行伪元素上的那种），顺便在打开期间隐藏它 */
  function findSidebarBar(){
    var list=findSidebarList(); if(!list) return null;
    var all=list.querySelectorAll('*'), our=document.getElementById(MENU_ID);
    for(var i=0;i<all.length;i++){
      var el=all[i];
      if(el===our || (our&&el.contains(our))) continue;
      var r=el.getBoundingClientRect();
      if(r.width>7 || r.height<16 || r.height>70 || r.left>40) continue;
      var c=getComputedStyle(el).backgroundColor;
      if(isOrange(c) || blueish(c)) return { bg:c, w:Math.max(2,Math.round(r.width)), h:Math.round(r.height) };
    }
    return null;
  }
  /* 原生选中行的实际配色（在压掉之前读），包含边框和竖条 */
  function readNativeSelectedStyle(){
    var rows=menuRows().filter(rowSelected);
    for(var i=0;i<rows.length;i++){
      var el=rows[i], cs=getComputedStyle(el);
      var bg=visibleBg(cs.backgroundColor)?cs.backgroundColor:'';
      if(!bg){
        var n=el.parentElement, g=0;
        while(n && g++<3){
          if(n.id===MENU_ID) break;
          var pcs=getComputedStyle(n);
          if(visibleBg(pcs.backgroundColor)){ bg=pcs.backgroundColor; break; }
          n=n.parentElement;
        }
      }
      var fg=isOrange(cs.color)?cs.color:'', icon='';
      var kids=el.querySelectorAll('*');
      for(var j=0;j<kids.length;j++){
        var kcs=getComputedStyle(kids[j]);
        if(!fg && isOrange(kcs.color)) fg=kcs.color;
      }
      var bar=pseudoBar(getComputedStyle(el,'::before')) || pseudoBar(getComputedStyle(el,'::after')) || findSidebarBar();
      var b={};
      ['Top','Right','Bottom','Left'].forEach(function(side){
        var ws=cs['border'+side+'Width']||'', w=parseFloat(ws)||0;
        if(w>0 && cs['border'+side+'Color']!=='transparent') b[side]=ws+' '+cs['border'+side+'Style']+' '+cs['border'+side+'Color'];
      });
      return { bg:bg||DEFAULT_NATIVE_STYLE.bg, color:fg||DEFAULT_NATIVE_STYLE.color, icon:'',
               weight:cs.fontWeight||'400', border:b,
               shadow:(cs.boxShadow && cs.boxShadow!=='none')?cs.boxShadow:'', bar:bar };
    }
    return null;
  }
  function ensureNativeDimStyle(){
    if(document.getElementById(NATIVE_DIM_STYLE_ID)) return;
    var st=document.createElement('style');
    st.id=NATIVE_DIM_STYLE_ID;
    st.textContent='.'+OWB_DIM_CLASS+'{background-color:transparent!important;background-image:none!important;'
      +'color:var(--owb-menu-normal,#5b6472)!important;font-weight:400!important;box-shadow:none!important;'
      +'border-color:transparent!important;outline-color:transparent!important}'
      +'.'+OWB_DIM_CLASS+' *{background-color:transparent!important;background-image:none!important;'
      +'color:var(--owb-menu-normal,#5b6472)!important;font-weight:400!important;box-shadow:none!important;'
      +'border-color:transparent!important;outline-color:transparent!important}'
      +'.'+OWB_DIM_CLASS+'::before,.'+OWB_DIM_CLASS+'::after,'
      +'.'+OWB_DIM_CLASS+' *::before,.'+OWB_DIM_CLASS+' *::after{content:none!important;display:none!important;'
      +'background:transparent!important;border-color:transparent!important;box-shadow:none!important}'
      +'.'+OWB_HIDE_CLASS+'{display:none!important}';
    (document.head||document.documentElement).appendChild(st);
  }
  /* 选中态外观：完全照「店铺管理」那张截图定死（浅灰底 / 橙字 / 上下 2px 浅蓝 / 左侧 3px 橙竖条 / 图标仍灰）。
     用 id+class 的高特异性选择器配 !important，门户的重置样式顶不掉。 */
  function ensureEntryStyle(){
    if(document.getElementById(ENTRY_STYLE_ID)) return;
    var sel='#'+MENU_ID+'.'+ENTRY_SEL_CLASS;
    var st=document.createElement('style');
    st.id=ENTRY_STYLE_ID;
    st.textContent=
      sel+'{background-color:rgb(245,245,246)!important;background-image:none!important;'
        +'color:rgb(255,113,57)!important;font-weight:400!important;'
        /* 实测原生选中行（运行记录）只有「灰底 + 橙字 + 左侧橙竖条」，
           没有上下浅蓝边。上一版照另一处取样加了蓝边，看起来比原生多两道线。 */
        +'border-top:0!important;border-bottom:0!important;border-left:0!important;border-right:0!important;'
        +'box-shadow:none!important}'
      +sel+' svg,'+sel+' svg *{stroke:rgb(139,144,159)!important;fill:none!important}'
      /* 竖条不再依赖选中 class：原生行如果只给了灰底橙字、没画竖条，这里补一根，
         几何按原生实测（整行高、贴左缘 3px） */
      +'#'+MENU_ID+' .owb-entry-bar{position:absolute!important;left:0!important;top:0!important;'
        +'height:100%!important;width:3px!important;background:rgb(255,113,57)!important;'
        +'border-radius:0!important;pointer-events:none!important;z-index:3!important;display:block!important}';
    (document.head||document.documentElement).appendChild(st);
  }
  function nativeNormalColor(){
    var list=findSidebarList(); if(!list) return '';
    var our=document.getElementById(MENU_ID), kids=list.children;
    for(var i=0;i<kids.length;i++){
      var el=kids[i];
      if(el===our || (our&&el.contains(our))) continue;
      if(!normTxt(el)) continue;
      var cs=window.getComputedStyle(el);
      if(!visibleBg(cs.backgroundColor) && !isOrange(cs.color)) return cs.color;
    }
    return '';
  }
  function clearDim(){
    for(var i=0;i<DIMMED.length;i++) DIMMED[i].classList.remove(OWB_DIM_CLASS);
    for(var j=0;j<HIDDEN.length;j++) HIDDEN[j].classList.remove(OWB_HIDE_CLASS);
    for(var k=0;k<ICON_FIXED.length;k++){
      var x=ICON_FIXED[k];
      try{
        if(x.doF){ if(x.hadF) x.n.style.setProperty('fill',x.f,x.pf); else x.n.style.removeProperty('fill'); }
        if(x.doS){ if(x.hadS) x.n.style.setProperty('stroke',x.s,x.ps); else x.n.style.removeProperty('stroke'); }
      }catch(e){}
    }
    DIMMED=[]; HIDDEN=[]; ICON_FIXED=[];
  }
  /* 只压「原本就是橙色」的图标；空心三角这类 fill:none 的图标保持原样 */
  function fixDimIcons(){
    for(var i=0;i<DIMMED.length;i++){
      var nodes=DIMMED[i].querySelectorAll('svg,path,polyline,polygon,circle,rect,line,i,em');
      for(var j=0;j<nodes.length;j++){
        var n=nodes[j], cs=getComputedStyle(n), doF=isOrange(cs.fill), doS=isOrange(cs.stroke);
        if(!doF && !doS) continue;
        var x={n:n, doF:doF, doS:doS,
               hadF:!!n.style.getPropertyValue('fill'), f:n.style.getPropertyValue('fill'), pf:n.style.getPropertyPriority('fill'),
               hadS:!!n.style.getPropertyValue('stroke'), s:n.style.getPropertyValue('stroke'), ps:n.style.getPropertyPriority('stroke')};
        if(doF) n.style.setProperty('fill','currentColor','important');
        if(doS) n.style.setProperty('stroke','currentColor','important');
        ICON_FIXED.push(x);
      }
    }
  }
  function suppressNativeMenu(){
    if(!pageState.open) return;
    ensureNativeDimStyle();
    var nc=nativeNormalColor();
    if(nc) document.documentElement.style.setProperty('--owb-menu-normal', nc);
    clearDim();
    var rows=menuRows(), our=document.getElementById(MENU_ID);
    /* 不管门户此刻把谁画成选中，侧栏里每一行都先压回普通态，绝不会留下第二处高亮 */
    for(var i=0;i<rows.length;i++){
      var el=rows[i];
      el.classList.add(OWB_DIM_CLASS); DIMMED.push(el);
      var n=el.parentElement, g=0;
      while(n && g++<4){
        if(n===our || (our&&n.contains(our))) break;
        var cs=getComputedStyle(n), cls=String(n.className||'');
        if(visibleBg(cs.backgroundColor) || /active|selected|current|checked|is-active/i.test(cls)){
          n.classList.add(OWB_DIM_CLASS); DIMMED.push(n);
        }
        n=n.parentElement;
      }
    }
    var list=findSidebarList();
    if(list){
      var all=list.querySelectorAll('*');
      for(var k=0;k<all.length;k++){
        var b=all[k];
        if(b===our || (our&&b.contains(our))) continue;
        var r=b.getBoundingClientRect();
        if(r.width>7 || r.height<16 || r.height>70 || r.left>40) continue;
        var bc=getComputedStyle(b).backgroundColor;
        if(isOrange(bc) || blueish(bc)){ b.classList.add(OWB_HIDE_CLASS); HIDDEN.push(b); }
      }
    }
    fixDimIcons();
    NATIVE_DIM_AT=Date.now();
  }
  function releaseNativeMenu(){
    clearDim();   /* 保留 NATIVE_SEL_CACHE：原生样式稳定，重开时不用重新采样 */
  }
  function applyEntryStyle(en, st){
    ensureEntryStyle();
    en.style.position='relative';
    en.classList.add(ENTRY_SEL_CLASS);
    if(!en.querySelector('.owb-entry-bar')){
      var bar=document.createElement('i'); bar.className='owb-entry-bar'; en.appendChild(bar);
    }
    /* 底色 / 橙字 / 上下浅蓝边 / 左侧竖条全在 ensureEntryStyle() 的样式表里，
       这里只保证 class 和竖条节点在位——门户清掉 inline 也不影响。 */
  }
  /* ===== 选中态：先借门户自己的 class（取数宝 raSyncMenuHighlight 的做法），
     门户没画出来才用我们自己的样式表兜底 ===== */
  var ACTIVE_CLASS_CACHE=null;
  var ACTIVE_CANDIDATES=['is-active','el-menu-item-active','menu-item-active','is-selected',
                         'active','selected','current','ant-menu-item-selected'];
  function nativeActiveClasses(){
    if(ACTIVE_CLASS_CACHE && ACTIVE_CLASS_CACHE.length) return ACTIVE_CLASS_CACHE;
    var rows=[], i;
    try{ rows=menuRows(); }catch(e){ rows=[]; }
    var sel=null;
    for(i=0;i<rows.length;i++){
      try{ if(rowSelected(rows[i])){ sel=rows[i]; break; } }catch(e){}
    }
    if(sel){
      var cls=sel.classList, hit=[];
      for(i=0;i<cls.length;i++){
        var c=cls[i];
        if(/^owb-/.test(c)) continue;
        if(/active|selected|current|checked/i.test(c)) hit.push(c);
      }
      if(!hit.length){
        /* class 名字里看不出来：拿一条普通兄弟行做差集，找出选中行独有的 class */
        var sib=null, kids=sel.parentElement?sel.parentElement.children:[];
        for(var s=0;s<kids.length;s++){
          var k=kids[s];
          if(k===sel || k.nodeType!==1) continue;
          try{ if(rowSelected(k) || !normTxt(k)) continue; }catch(e2){ continue; }
          sib=k; break;
        }
        if(sib){
          var base={}, bc=Array.prototype.slice.call(sib.classList);
          for(i=0;i<bc.length;i++) base[bc[i]]=1;
          for(i=0;i<cls.length;i++){
            if(!base[cls[i]] && !/^owb-/.test(cls[i])) hit.push(cls[i]);
          }
        }
      }
      if(hit.length){ ACTIVE_CLASS_CACHE=hit; return hit; }
    }
    return null;
  }
  /* 采不到就逐个试常见选中类名，谁能把行画成选中态就用谁（试完立刻回滚，不留脏 class） */
  function probeActiveClass(en){
    for(var i=0;i<ACTIVE_CANDIDATES.length;i++){
      var c=ACTIVE_CANDIDATES[i];
      en.classList.add(c);
      if(looksSelected(en)){ ACTIVE_CLASS_CACHE=[c]; return c; }
      en.classList.remove(c);
    }
    return null;
  }
  function looksSelected(en){
    try{
      var cs=getComputedStyle(en);
      if(isOrange(cs.color) || visibleBg(cs.backgroundColor)) return true;
      var kids=en.querySelectorAll('*');
      for(var i=0;i<kids.length;i++){ if(isOrange(getComputedStyle(kids[i]).color)) return true; }
    }catch(e){}
    return false;
  }
  /* 行内（含伪元素）有没有一根橙/蓝竖条 */
  function hasLeftBar(en){
    try{
      if(pseudoBar(getComputedStyle(en,'::before')) || pseudoBar(getComputedStyle(en,'::after'))) return true;
      var er=en.getBoundingClientRect(), kids=en.querySelectorAll('*');
      for(var i=0;i<kids.length;i++){
        var r=kids[i].getBoundingClientRect();
        if(r.width>8 || r.height<14) continue;
        if(r.left-er.left>40) continue;
        var c=getComputedStyle(kids[i]).backgroundColor;
        if(isOrange(c) || blueish(c)) return true;
      }
    }catch(e){}
    return false;
  }
  /* 原生竖条的位置：贴在整个侧栏左缘，而菜单行常带左侧缩进，按实测差值把我们的竖条对过去 */
  function nativeBarLeft(){
    var list=findSidebarList(); if(!list) return null;
    var our=document.getElementById(MENU_ID), all=list.querySelectorAll('*');
    for(var i=0;i<all.length;i++){
      var el=all[i];
      if(el===our || (our&&el.contains(our))) continue;
      if(our && el.contains && el.contains(our)) continue;
      var r=el.getBoundingClientRect();
      if(r.width>8 || r.height<14 || r.height>80) continue;
      var c=getComputedStyle(el).backgroundColor;
      if(isOrange(c) || blueish(c)) return r.left;
    }
    return null;
  }
  function ensureEntryBar(en){
    if(hasLeftBar(en)) return;                       /* 门户自己画了，别再加一根 */
    ensureEntryStyle();
    en.style.position='relative';
    var bar=en.querySelector('.owb-entry-bar');
    if(!bar){ bar=document.createElement('i'); bar.className='owb-entry-bar'; en.appendChild(bar); }
    var off=0;
    try{
      var nl=nativeBarLeft(), er=en.getBoundingClientRect();
      if(nl!=null && er.left!=null){
        var d=Math.round(nl-er.left);
        if(d<=0 && d>=-40) off=d;                    /* 只接受往左挪的少量修正 */
      }
    }catch(e){}
    bar.style.setProperty('left', off+'px', 'important');
  }
  function setEntryActive(on){
    var en=document.getElementById(MENU_ID); if(!en) return;
    var svg=en.querySelector('svg');
    var cloned=en.getAttribute('data-owb-cloned')==='1';
    var actCls=null;
    if(on){
      ensureEntryStyle();
      /* 1) 克隆来的行：直接切门户自己的选中 class —— 底/字/竖条都由门户 CSS 画 */
      if(cloned){
        actCls=nativeActiveClasses();
        if(actCls){ for(var i=0;i<actCls.length;i++) en.classList.add(actCls[i]); }
        else{
          var one=probeActiveClass(en);
          if(one) actCls=[one];
        }
      }
      /* 2) 门户 class 没画出选中样（或手搓入口）：用自己的样式表兜底 */
      if(!looksSelected(en)){
        var fresh=readNativeSelectedStyle();
        if(fresh) NATIVE_SEL_CACHE=fresh;
        applyEntryStyle(en, NATIVE_SEL_CACHE||DEFAULT_NATIVE_STYLE);
      }else{
        en.classList.remove(ENTRY_SEL_CLASS);
      }
      /* 3) 有选中样但缺左侧竖条时补一根（原生某些页面靠独立元素画竖条） */
      ensureEntryBar(en);
      suppressNativeMenu();
    }else{
      if(actCls){ for(var k=0;k<actCls.length;k++) en.classList.remove(actCls[k]); }
      if(ACTIVE_CLASS_CACHE){ for(var m=0;m<ACTIVE_CLASS_CACHE.length;m++) en.classList.remove(ACTIVE_CLASS_CACHE[m]); }
      en.classList.remove(ENTRY_SEL_CLASS);
      if(svg) svg.setAttribute('stroke', en.getAttribute('data-owb-icon')||'#98a2b3');
      var bar0=en.querySelector('.owb-entry-bar'); if(bar0) bar0.parentNode.removeChild(bar0);
      if(cloned){
        /* 克隆行：普通态交给门户原生样式，只清掉我们自己加过的内联痕迹 */
        en.style.background=''; en.style.color=''; en.style.fontWeight='';
      }else{
        en.style.background='transparent';
        en.style.color=en.getAttribute('data-owb-color')||'#5b6472';
        en.style.fontWeight=en.getAttribute('data-owb-weight')||'400';
      }
      ['Top','Right','Bottom','Left'].forEach(function(side){ en.style['border'+side]='0 solid transparent'; });
      en.style.boxShadow='none';
      releaseNativeMenu();
    }
  }

  /* 点「日报工作台」时把门户里已经展开的折叠菜单收起来，和点「店铺管理」这类
     没有子菜单的顶级项一致。折叠状态存在门户组件里，必须让门户自己收到一次点击才会收。 */
  function hasChevron(row){
    var kids=row.querySelectorAll?row.querySelectorAll('svg,i,em,span'):[];
    for(var i=0;i<kids.length;i++){
      var r=kids[i].getBoundingClientRect();
      if(r.width>=6 && r.width<=22 && r.height>=6 && r.height<=22){
        var p=kids[i].parentElement;
        if(p){ var pr=p.getBoundingClientRect(); if(pr.right-r.right<44) return true; }
      }
    }
    return false;
  }
  /* 折叠容器的 LI 高度包含展开后的子列表，会被「一行」的尺寸判断挡掉，
     这里把它换成真正的标题层。 */
  function shrinkToRowHeader(el){
    if(!el) return null;
    var r=el.getBoundingClientRect();
    if(r.height<=64) return el;
    var kids=el.children||[], i;
    for(i=0;i<kids.length;i++){
      var c=kids[i], cr=c.getBoundingClientRect();
      if(cr.height>=24 && cr.height<=64 && cr.width>60 && /title|header|label/i.test(String(c.className||''))) return c;
    }
    for(i=0;i<kids.length;i++){
      var c2=kids[i], cr2=c2.getBoundingClientRect();
      if(cr2.height>=24 && cr2.height<=64 && cr2.width>60) return c2;
    }
    return null;
  }
  function isRowSized(r){ return !!r && r.height>=24 && r.height<=64 && r.width>=90 && r.width<=360; }
  /* 侧栏里还开着几个折叠（点完用它复核） */
  function openSubCount(){
    var list=findSidebarList(); if(!list) return 0;
    var our=document.getElementById(MENU_ID), n=0, i;
    try{
      var a=list.querySelectorAll('[aria-expanded="true"]');
      for(i=0;i<a.length;i++){ if(!(our&&(a[i]===our||a[i].contains(our)))) n++; }
    }catch(e){}
    if(n) return n;
    var rows=menuRows();
    for(i=0;i<rows.length;i++){
      var r=rows[i];
      if(our&&(r===our||r.contains(our))) continue;
      var nx=r.nextElementSibling; if(!nx) continue;
      var rr=nx.getBoundingClientRect();
      if(rr.height>=24 && rr.width>=80 && /^(UL|DIV)$/.test(nx.tagName)) n++;
    }
    return n;
  }

  function collapseOpenSubmenus(depth){
    depth=depth||0;
    var list=findSidebarList(); if(!list) return;
    var our=document.getElementById(MENU_ID), cand=[];
    function keep(el){
      if(!el || el===our) return;
      if(our && (our.contains(el) || (el.contains && el.contains(our)))) return;
      if(list.contains(el) && cand.indexOf(el)<0) cand.push(el);
    }
    /* 1) aria-expanded="true"：最可靠 */
    var a=list.querySelectorAll('[aria-expanded="true"]');
    for(var i=0;i<a.length;i++) keep(a[i]);
    /* 2) class 里带 open/expand 且右侧有折叠箭头 */
    var rows=menuRows();
    for(var j=0;j<rows.length;j++){
      var r=rows[j], cls=String(r.className||'');
      if((/open|expand/i.test(cls) || r.getAttribute('aria-expanded')==='true') && hasChevron(r)) keep(r);
    }
    /* 3) 组件库的折叠容器（Element / Ant）：class 带 sub-menu 且标记为展开 */
    try{
      var subs=list.querySelectorAll('[class*="sub-menu" i],[class*="submenu" i]');
      for(var q=0;q<subs.length;q++){
        var sb=subs[q], sc=String(sb.className||'');
        if(/is-opened|is-active|opened|expanded/i.test(sc)) keep(sb);
      }
    }catch(e){}
    /* 4) 箭头已旋转成朝上（展开态） */
    var all=list.querySelectorAll('svg,i,em,span');
    for(var k=0;k<all.length;k++){
      var ic=all[k], r2=ic.getBoundingClientRect();
      if(r2.width>22 || r2.height>22 || r2.width<6 || r2.height<6) continue;
      var tr=getComputedStyle(ic).transform;
      if(tr && tr!=='none' && /matrix\(-1|rotate\(180/i.test(tr)) keep(findRowBox(ic));
    }
    /* 收敛到「一行」：本身就是行尺寸的直接用，别让 findRowBox 升成含子列表的大 LI */
    var final=[];
    for(var m=0;m<cand.length;m++){
      var self=cand[m];
      var row=isRowSized(self.getBoundingClientRect()) ? self : findRowBox(self);
      row=shrinkToRowHeader(row);
      if(!row || row===our || (our&&row.contains(our))) continue;
      if(!isRowSized(row.getBoundingClientRect())) continue;
      if(final.indexOf(row)<0) final.push(row);
    }
    if(!final.length) return;
    OWB_SUPPRESS_EXIT=Date.now()+900;
    for(var n=0;n<final.length;n++){ try{ final[n].click(); }catch(e){} }
    setTimeout(function(){ OWB_SUPPRESS_EXIT=0; }, 1000);
    /* 门户常把状态更新放到下一帧：450ms 后还开着就再点一次（最多两层，避免来回抖） */
    if(depth<2){
      setTimeout(function(){
        try{ if(openSubCount()>0) collapseOpenSubmenus(depth+1); }catch(e){}
      }, 450);
    }
  }

  function openPage(){
    var p=S('owb-page'); if(!p) return;
    try{ raiseHost(); }catch(e){}
    pageState.open=true;
    p.classList.add('open');
    /* 不隐藏原内容：只用自己的页面「盖住」内容区。
       之前用 display:none 藏掉原内容，会把表格的排版信息一起藏没，
       导致读不到「共计 N 条」、也读不到行，抓取结果不全。 */
    try{ applyPageRect(); }catch(e){}
    try{ setEntryActive(true); }catch(e){}
    pageState.openedAt=Date.now();
    /* 每次打开都落在「今日登记」：以前会恢复上次停留的页签（停在工时文本/日报成品），
       进来第一眼看到的不是当天登记，容易以为数据没进来。 */
    state.tab='reg';
    try{ storeSet('owb_tab_v1','reg'); }catch(e){}
    try{ switchTab('reg'); }catch(e){}
    /* 跨天还开着标签页：自动跟到新的「今天」；用户本次手动点过日期的就不动 */
    try{ if(!state.dayPicked && viewDay()!==todayStr()) setViewDay(todayStr(), true); }catch(e){}
    /* 打开前先确认当前门户：刚切了门户就直接按新门户显示，不等 8 秒轮询 */
    try{ portalProbe(); }catch(e){}
    try{ renderBanner(state.lastScrape); renderScrapeInfo(state.lastScrape||null); }catch(e){}
    /* 关键：打开工作台时绝不抓取，否则会擅自翻动「运行记录」的表格。
       只有用户点「↻ 重新抓取」才抓。 */
    ensureVisible(p, 0);
  }

  /* 保险：如果算出来的位置/尺寸让页面看不见（宽高为 0、被 display:none、被挤出视口），
     就一层层放大到「整屏铺满」，保证一定能进去。 */
  function ensureVisible(p, deep){
    setTimeout(function(){
      var r=null, cs=null;
      try{ r=p.getBoundingClientRect(); cs=window.getComputedStyle(p); }catch(e){}
      var bad = !r || r.width<240 || r.height<200 ||
                (cs && (cs.display==='none' || cs.visibility==='hidden' || cs.opacity==='0'));
      if(!bad) return;
      try{ raiseHost(); }catch(e){}
      p.style.removeProperty('transform');
      if(deep===0){
        p.style.left='0px'; p.style.top='0px';
        p.style.width=Math.max(480, window.innerWidth)+'px';
        p.style.height=Math.max(320, window.innerHeight)+'px';
        p.style.zIndex='2147483600';
        ensureVisible(p, 1);
      }else if(deep===1){
        p.style.position='fixed';
        p.style.left='0px'; p.style.top='0px'; p.style.right='0px'; p.style.bottom='0px';
        p.style.width='auto'; p.style.height='auto';
        p.style.display='flex';
        ensureVisible(p, 2);
      }else{
        toast('工作台打不开：页面尺寸异常，请按 F5 刷新后再试');
      }
    }, deep===0 ? 220 : 260);
  }

  function closePage(){
    var p=S('owb-page'); if(!p) return;
    /* 关掉页面就立刻停止还在跑的翻页抓取，别让它在后台继续点「下一页」 */
    scrapeAbort=true; scraping=false;
    pageState.open=false;
    p.classList.remove('open');
    if(pageState.host){
      try{ pageState.host.style.display=pageState.hostDisplay||''; }catch(e){}
      pageState.host=null;
    }
    setEntryActive(false);
  }

  function togglePage(){ pageState.open ? closePage() : openPage(); }

  /* 顶部采集状态条 */
  function renderBanner(d){
    var b=S('owb-banner'); if(!b) return;
    if(!d){ b.className='owb-banner'; b.innerHTML='<span>计划中心运行记录 · 还没抓取</span><span class="bd">点右上角「↻ 重新抓取」读取统计</span>'; return; }
    if(d.ok) state.lastOkAt=Date.now();
    if(!d.ok){
      b.className='owb-banner err';
      /* 失败要说清楚三件事：为什么失败、上次成功是什么时候、现在能不能重试 */
      var at='';
      try{
        if(state.lastOkAt){ var dt=new Date(state.lastOkAt); at=String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0'); }
      }catch(e){}
      b.innerHTML='⚠ 未抓到运行统计：'+esc(d.msg||'请在「运行记录」页打开后重试')
        +' <button class="owb-mini" id="owb-banner-retry">重试</button>'
        + (at?'<span class="bd">上次成功 '+at+'</span>':'<span class="bd">还没有成功记录</span>');
      var rb=S('owb-banner-retry');
      if(rb) rb.onclick=function(){ try{ doScrape(false); }catch(e){} };
      return;
    }
    var all=(d.pageTotal>0 && d.rows>=d.pageTotal);
    b.className='owb-banner '+(d.failed>0?'warn':(all?'ok':''));
    var tail = d.pageTotal>0
      ? (all ? '<b>'+d.rows+' / '+d.pageTotal+' 条已全部取到 ✓</b>'
             : '已取 <b>'+d.rows+'</b> / 共 <b>'+d.pageTotal+'</b> 条（还差 '+(d.pageTotal-d.rows)+' 条）')
      : '<b>已取 '+d.rows+' 条</b>';
    var br=d.statusBreak||{}, parts=[];
    RUN_STATUSES.forEach(function(k){ if(br[k]>0) parts.push(k+' <b>'+br[k]+'</b>'); });
    var stLine=parts.length?(' · 状态：'+parts.join(' / '))
      :(' · 成功 <b>'+d.success+'</b> · 运行中 <b>'+d.running+'</b> · 待运行 <b>'+d.pending+'</b> · 失败 <b>'+d.failed+'</b>');
    b.innerHTML='<span>计划中心运行记录</span>'
      +'<span>'+stLine+'</span>'
      +'<span class="bd">'+tail+(d.tenant?(' · 门户 '+esc(d.tenant)):'')+(d.operator?(' · 运维 '+esc(d.operator)):'')+'</span>';
  }


  /* ============ 挂载 Shadow DOM（可重挂，防止门户重渲染把容器清掉） ============ */
  var sr=null;
  function mountRoot(){
    var old=document.getElementById('owb-root');
    if(old){ try{ old.parentNode.removeChild(old); }catch(e){} }
    var host=document.createElement('div'); host.id='owb-root';
    host.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:2147483600;pointer-events:none';
    document.body.appendChild(host);
    sr=host.attachShadow({mode:'open'});
    var styleEl=document.createElement('style'); styleEl.textContent=CSS; sr.appendChild(styleEl);
    var wrap=document.createElement('div'); wrap.innerHTML=HTML; sr.appendChild(wrap);
    try{ var vb=sr.getElementById('owb-ver'); if(vb) vb.textContent='v'+VER; }catch(e){}
  }
  function S(id){ return sr?sr.getElementById(id):null; }

  /* ============ 初始化状态 ============ */
  state.records = storeGet(KEY_R, []);
  state.report  = storeGet(KEY_RP, null) || defReport();
  state.tickets = storeGet(KEY_T, null) || { at:0, src:'', items:[] };
  state.tkFill  = storeGet('tickets_fill_v1', true) !== false;
  state.tkBase  = storeGet(KEY_TKB, '') || '';
  state.portal  = storeGet(KEY_P, null) || { tenant:'', operator:'', at:0 };
  try{ migrateTenants(); }catch(e){}
  /* 老记录补上任务分类（按计划名识别，不覆盖用户手动改过的） */
  try{
    var ttChanged=false;
    state.records.forEach(function(r){
      if(!r || r.kind==='ticket' || r.taskTypeManual) return;
      var t=detectTaskType(r);
      if(r.taskType!==t){ r.taskType=t; ttChanged=true; }
    });
    if(ttChanged) storeSet(KEY_R,state.records);
  }catch(e){}

  /* ============ Toast ============ */
  var toastTimer=null;
  function toast(msg){
    var t=S('owb-toast'); t.textContent=msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.classList.remove('show'); },2200);
  }

  /* ============ 客户下拉 ============ */
  function refreshCustomers(){
    var set={}; scopedRecords().forEach(function(r){ if(r.customer) set[r.customer]=1; });
    var t=scopeTenant(); if(t) set[t]=1;
    S('o-cust-list').innerHTML=Object.keys(set).map(function(c){ return '<option value="'+esc(c)+'">'; }).join('');
  }

  /* ============ 门户作用域条 ============ */
  function renderPortalBar(){
    var el=S('owb-scope'); if(!el) return;
    var t=scopeTenant(), n=scopedRecords().length, o=otherScopeCount();
    if(!t){
      el.innerHTML='<span class="n">门户未识别 · 切到取数宝门户后自动识别，记录按门户隔离</span>';
      return;
    }
    el.innerHTML='<span class="t" title="'+esc(t)+'">当前门户 <b>'+esc(t.length>18?t.slice(0,18)+'…':t)+'</b></span>'
      +'<span class="n">'+n+' 条记录'+(o?(' · 另 '+o+' 条属于其它门户'):'')+'</span>'
      +((o||state.scopeAll)?'<button class="owb-scope-btn" id="owb-scope-all">'+(state.scopeAll?'只看当前门户':'看全部门户')+'</button>':'');
    var b=S('owb-scope-all');
    if(b) b.onclick=function(){
      state.scopeAll=!state.scopeAll;
      renderPortalBar(); renderRecords(); renderWorklog(); renderTickets();
      toast(state.scopeAll?'已显示全部门户（日报会混在一起，仅供核对）':'已只看当前门户');
    };
  }

  /* ============ 登记列表（只列当前门户） ============ */
  function renderRecords(){
    var list=S('owb-list'), empty=S('owb-empty'), all=dayScoped(), rs=filterRecords(all), d=viewDay();
    if(!all.length){
      list.innerHTML='';
      empty.style.display='flex';
      var ot=otherScopeCount();
      var allN=scopedRecords().length;
      if(allN>rs.length && ot>=0){
        var otherDay=allN-rs.length;
        empty.innerHTML='<div>🗓</div><b>'+(d?(d+' 没有登记'):'还没有登记')+'</b><span>'
          +(d&&otherDay>0?('其它日期还有 '+otherDay+' 条，点「全部」或上面的日历查看'):(ot?('另有 '+ot+' 条记录属于其它门户，点标题下「看全部」查看'):'点右上角「+ 新增」记录第一条'))
          +'</span>';
      }else{
        empty.innerHTML=ot
          ? '<div>🗂</div><b>当前门户还没有登记</b><span>另有 '+ot+' 条记录属于其它门户，点标题下「看全部」查看</span>'
          : '<div>📋</div><b>还没有登记</b><span>点右上角「+ 新增」记录第一条</span>';
      }
    }
    else if(!rs.length){
      list.innerHTML='';
      empty.style.display='flex';
      empty.innerHTML='<div>🔎</div><b>这个分类下没有记录</b><span>点下面的按钮看全部 '+all.length+' 条</span>'
        +'<button class="owb-mini pri" id="owb-filter-clear" style="margin-top:7px">查看全部</button>';
    }
    else{
      empty.style.display='none';
      list.innerHTML=rs.slice().reverse().map(function(r){
        var risk=riskLine(r);
        var isTk=r.kind==='ticket';
        return '<div class="owb-card" data-id="'+esc(r.id)+'" data-jobuuid="'+esc(r.jobUuid||'')+'" data-created="'+esc(r.createdAt||'')+'">'+
          '<div class="owb-card-top"><span class="owb-cust">'+esc(r.customer||'未命名')+'</span>'+
          (isTk?'<span class="owb-badge" style="background:#eef2ff;color:#4338ca">工单</span>'
               :'<span class="owb-badge">'+esc(r.worktype||'运维')+'</span>')+
          (r.auto?'<span class="owb-badge" style="background:#fef2f2;color:#b91c1c">自动</span>'
                :(isTk?'<span class="owb-badge" style="background:#f0fdf4;color:#15803d">人工</span>':''))+
          (isTk?'':taskTypeBadge(taskTypeOf(r)))+
          (isTk
            ? (r.ticketStatus?'<span class="owb-badge" style="background:#eef2ff;color:#4338ca">'+esc(r.ticketStatus)+'</span>':'')
            : (r.ticket?'<span class="owb-badge" style="background:#eef2ff;color:#4338ca" title="'+esc(r.ticket)+'">工单'+(r.ticketStatus?(' · '+esc(r.ticketStatus)):'')+'</span>':''))+
          '<span class="owb-hours">工时 <b>'+fmtHours(r.hours)+'</b> h</span></div>'+
          '<div class="owb-content">'+esc(contentText(r)||'（未填工作内容）')+'</div>'+
          ((r.auto && !r.err)?('<div class="owb-err miss">'+(r.ticket?'已关联工单「'+(r.ticket.length>18?r.ticket.slice(0,18)+'…':r.ticket)+'」，但工单里也没有「错误详情」· 点「编辑」可手填':'报错明细接口未返回 · 点「编辑」可手填，或点「诊断」把结果发我')+'</div>'):'')+
          (risk?'<div class="owb-risk">'+esc(risk)+'</div>':'')+
          (r.note?'<div class="owb-risk" style="background:#eef7f2;border-color:#cfeade;color:#0f7a59">'+esc(r.note)+'</div>':'')+
          '<div class="owb-card-foot"><select class="owb-st owb-st-pick owb-st-'+esc(r.status)+'" data-st="'+esc(r.status)+'" title="点这里改处理状态（选项与日报一致）">'+statusOptions(r.status)+'</select>'+
          '<span class="owb-cat">'+esc(r.category)+'</span><span class="owb-ops">'+
          '<button class="edit">编辑</button><button class="del">删除</button></span></div></div>';
      }).join('');
    }
    /* 状态统计：已解决 / 未解决（待处理、处理中、待客户反馈也要算进来） */
    var st=recStats(all), line=S('owb-open-stat');
    if(line){
      if(!st.total){ line.style.display='none'; line.innerHTML=''; }
      else{
        line.style.display='flex';
        var f='';
        f+='<span class="owb-flabel">分类</span>';
        f+=filterChip('','全部',st.total);
        f+=filterChip('done','已解决',st.done,'d')+filterChip('open','未解决',st.open,'o');
        f+='<span class="owb-fsep"></span>';
        f+=filterChip('ticket','工单',st.tk)+filterChip('ops','运维',st.ops);
        f+=filterChip('tt:日常任务','日常',st.tt['日常任务'])+filterChip('tt:实时任务','实时',st.tt['实时任务'])
          +filterChip('tt:回溯任务','回溯',st.tt['回溯任务']);
        f+='<span class="owb-fsep"></span>';
        f+=filterChip('st:待处理','待处理',st.wait)+filterChip('st:处理中','处理中',st.doing)
          +filterChip('st:待客户反馈','待客户反馈',st.client)+filterChip('st:其他','其他',st.other);
        f+='<em class="owb-fnote">显示 '+rs.length+' / '+all.length+' 条</em>';
        line.innerHTML=f;
      }
    }
    refreshCustomers();
    try{ renderDayBar(); }catch(e){}
    try{ renderPortalBar(); }catch(e){}
  }

  /* ============ 工时文本 ============ */
  /* 记录归两大类：工单（工单中心里我创建的人工工单） / 运维（运行记录自动监测报错） */
  function kindOf(r){ return (r && r.kind==='ticket') ? '工单' : '运维'; }

  /* ---------- 文案整理：把「机器拼出来的字符串」写成一句人话 ---------- */
  /* 具体报错：拼成「连接器【X】；失败原因：Y」，去掉重复的「具体报错：」和各种括号混用 */
  function errClean(e){
    e=String(e==null?'':e).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    if(!e) return '';
    e=e.replace(/^具体报错\s*[:：]\s*/,'');
    var mw=/失败原因\s*[:：]\s*([\s\S]+)$/.exec(e) || /错误原因\s*[:：]\s*([\s\S]+)$/.exec(e) || /异常原因\s*[:：]\s*([\s\S]+)$/.exec(e);
    var why=mw?mw[1].trim():'';
    var head=mw?e.slice(0,mw.index):e;
    var conn='';
    var mc=/连接器\s*[:：]\s*([\[【]([^\]】]+)[\]】]|[^；;]+)/.exec(head);
    if(mc) conn=String(mc[2]||mc[1]||'').replace(/[\[\]【】]/g,'').trim();
    if(!why && !conn) return e;
    var out=[];
    if(conn) out.push('连接器【'+conn+'】');
    if(why) out.push('失败原因：'+why);
    return out.join('；');
  }
  /* 失败列：把「取数执行：运行失败；1、数据入库：失败」归一成「取数执行失败、数据入库失败」 */
  function failColTxt(risk){
    var s=String(risk==null?'':risk).replace(/\u00a0/g,' ').replace(/\r?\n+/g,'；').replace(/[ \t]+/g,' ').trim();
    if(!s) return '';
    s=s.replace(/具体报错[\s\S]*$/,'');           /* 报错明细单独放，不混在列状态里 */
    var parts=s.split(/[；;]/), out=[], seen={};
    for(var i=0;i<parts.length;i++){
      var p=parts[i].replace(/^\s*\d+\s*[、.．)）]\s*/,'').trim();
      if(!p) continue;
      var m=/^(取数执行|数据入库|取数|入库)\s*[:：]\s*(.*)$/.exec(p);
      var txt;
      if(m){
        var col=(m[1]==='取数'||m[1]==='取数执行')?'取数执行':'数据入库';
        var st=m[2].trim();
        if(!st || /失败|异常|报错|错误|超时/.test(st)) txt=col+'失败';
        else if(/运行中|执行中|处理中/.test(st)) txt=col+'处理中';
        else txt=col+st;
      }else{
        txt=p;
      }
      if(!seen[txt]){ seen[txt]=1; out.push(txt); }
    }
    return out.join('、');
  }
  /* 工作内容：写「我做了什么」，不再只是把计划名和「失败」糊在一起 */
  function contentText(r){
    if(!r) return '';
    var c=String(r.content||'');
    if(r.auto && (r.taskName||c)){
      var nm=r.taskName||'', shop=r.taskShop||'';
      if(!nm){
        var m=/计划「([^」]+)」/.exec(c); if(m) nm=m[1];
      }
      var cols=[];
      if(/取数执行/.test(r.risk||c)) cols.push('取数执行');
      if(/数据入库/.test(r.risk||c)) cols.push('数据入库');
      var colTxt=cols.length?cols.join('、'):'执行';
      return '日常运维：处理「'+(nm||'自动监测计划')+'」'+(shop?('（'+shop+'）'):'')+
             '自动监测计划「'+colTxt+'」失败，已定位报错原因并跟进重试';
    }
    return c;
  }
  /* 问题/风险：只讲具体报错，状态列合并去重，不再「失败；失败；具体报错」叠三遍 */
  function riskLine(r){
    if(!r) return '';
    var cols=failColTxt(r.risk);
    var e=errClean(r.err);
    var out=[];
    if(cols && cols!=='-') out.push(cols);
    /* 有连接器时才写「具体报错：」，只有失败原因的直接接在后面，避免「具体报错：失败原因：」 */
    if(e) out.push(/^连接器/.test(e)?('具体报错：'+e):e);
    if(!out.length && r.risk) out.push(String(r.risk).trim());
    return out.join('；');
  }

  function buildWorklog(mode){
    var rs=dayScoped();
    if(!rs.length) return '';
    if(mode==='summary'){
      var g={},order=[];
      rs.forEach(function(r){
        var c=r.customer||'未命名', kd=kindOf(r), tt=(kd==='运维'?taskTypeOf(r):''), k=c+'|'+kd+'|'+tt;
        if(!g[k]){ g[k]={cust:c,kind:kd,tt:tt,hours:0,contents:[],risks:[]}; order.push(k); }
        g[k].hours+=num(r.hours);
        var ct=contentText(r);
        if(ct) g[k].contents.push((tt&&tt!=='日常任务'?('['+tt+'] '):'')+ct);
        var rk=riskLine(r);
        if(rk) g[k].risks.push(rk);
      });
      /* 同一客户先工单，再按 日常 / 实时 / 回溯 排列 */
      order.sort(function(a,b){
        var A=g[a],B=g[b];
        if(A.cust!==B.cust) return 0;
        var ka=(A.kind==='工单'?0:1+TASK_TYPES.indexOf(A.tt)), kb=(B.kind==='工单'?0:1+TASK_TYPES.indexOf(B.tt));
        return ka-kb;
      });
      return order.map(function(k){
        var v=g[k];
        return '项目名称：【'+v.cust+'】\n工作类型：【'+v.kind+'】\n工作内容：【'+v.contents.join('；')+'】\n'+
               '工时：'+fmtHours(v.hours)+'\n问题/风险：'+v.risks.join('；');
      }).join('\n');
    }
    return rs.map(function(r){
      var rk=riskLine(r);
      var tt=(kindOf(r)==='运维'?taskTypeOf(r):'');
      return '项目名称：【'+(r.customer||'')+'】\n工作类型：【'+kindOf(r)+'】\n'+
             '工作内容：【'+(tt&&tt!=='日常任务'?('['+tt+'] '):'')+(contentText(r)||'')+'】\n工时：'+fmtHours(r.hours)+'\n问题/风险：'+rk;
    }).join('\n');
  }
  function renderWorklog(){
    var rs=dayScoped();
    var txt=buildWorklog(state.wlMode);
    S('owb-wl-text').textContent=txt||'登记工作后点「一键生成工时+日报」，这里按 5 行模板生成。';
    var total=rs.reduce(function(s,r){ return s+num(r.hours); },0);
    var st=recStats(rs);
    var top=custHourSummary().sort(function(a,b){ return b.hours-a.hours; })[0];
    var capTxt='';
    if(top && top.hours>0){
      capTxt=' · 单客户最高 '+fmtHours(top.hours)+'/'+DAY_CAP_HOURS+' 小时';
      if(top.hours>DAY_CAP_HOURS+0.001) capTxt+='（'+top.name+' 手填已超）';
    }
    S('owb-wl-meta').textContent=(viewDay()||'全部日期')+' · '+rs.length+' 条 · 合计 '+fmtHours(total)+' 小时'
      +'（工单 '+st.tk+' / 运维 '+st.ops+'：'+taskTypeBreak(st)+'）'
      +' · 已解决 '+st.done+' / 未解决 '+st.open+capTxt;
  }

  /* ============ 抓取统计 → 显示 ============ */
  function renderScrapeInfo(d){
    var box=S('owb-scrape-info'); if(!box) return;
    if(!d){
      box.innerHTML='<div style="color:#94a3b8;line-height:2">还没抓取<br>点右上角「↻ 重新抓取」直读运行记录接口的状态<br>（不翻页、不点击页面，全天一次取全）</div>';
      return;
    }
    if(!d.ok){
      box.innerHTML='<div style="color:#f59e0b;font-weight:600">⚠ '+esc(d.msg)+'</div>'
        +(d.apiErr?('<div style="font-size:11px;margin-top:6px;color:#b45309">'+esc(d.apiErr)+'（页面在前台时只读当前页、不翻动你的页面；切到后台会自动翻页补全）</div>'):'')
        +'<div style="font-size:11px;margin-top:8px;line-height:1.7">请打开「计划中心」页面再抓取，或手动填写统计。</div>'
        +(d.diag?('<div style="font-size:11px;margin-top:8px;color:#94a3b8;line-height:1.7;word-break:break-all;white-space:pre-line">诊断：'+esc(d.diag)+'</div>'):'');
      return;
    }
    var idLine='';
    if(d.tenant||d.operator){
      idLine='<div style="font-size:11px;color:#64748b;margin-bottom:8px">识别到：'
        +(d.tenant?('门户 <b style="color:#334155">'+esc(d.tenant)+'</b>'):'')
        +(d.tenant&&d.operator?' · ':'')
        +(d.operator?('运维 <b style="color:#334155">'+esc(d.operator)+'</b>'):'')
        +'</div>';
    }
    var pageLine = (d.pageTotal&&d.pageTotal>0)
      ? '<div style="font-size:11px;color:#64748b;margin-bottom:8px">'+(d.via==='api'?'接口直读':'页面读取')+' · 全量 <b style="color:#334155">'+d.pageTotal+'</b> 条 · 已统计 <b style="color:#334155">'+d.rows+'</b> 条'
        +(d.incomplete?(' <span style="color:#f59e0b">（'+(d.pageTotal-d.rows)+' 条未取到）</span>'):' <span style="color:#10b981">✓</span>')
        +'</div>'
      : '';
    if(d.apiErr) pageLine='<div style="font-size:11px;color:#f59e0b;margin-bottom:8px">⚠ '+esc(d.apiErr)+' · 页面在前台时只读当前页、不翻动你的页面</div>'+pageLine;
    /* 门户状态下拉有 9 种，全部列出来（0 条也显示灰色），不再只报四个桶 */
    var br=d.statusBreak||{}, stKeys=RUN_STATUSES.slice();
    Object.keys(br).forEach(function(k){ if(stKeys.indexOf(k)<0) stKeys.push(k); });
    var cards=['<div style="background:#f7f9fc;border:1px solid #eef1f6;border-radius:6px;padding:9px 4px;text-align:center">'+
      '<div style="font-size:10px;color:#64748b">总数</div><div style="font-size:19px;font-weight:700;color:#334155">'+d.total+'</div></div>'];
    stKeys.forEach(function(k){
      var n=br[k]||0, c=n?statusColor(k):'#cbd5e1';
      cards.push('<div style="background:#f7f9fc;border:1px solid #eef1f6;border-radius:6px;padding:9px 4px;text-align:center" title="'+esc(k)+' '+n+' 条">'+
        '<div style="font-size:10px;color:'+c+'">'+esc(k)+'</div><div style="font-size:19px;font-weight:700;color:'+c+'">'+n+'</div></div>');
    });
    box.innerHTML=idLine+pageLine
      +'<div style="font-size:10px;color:#94a3b8;margin-bottom:5px">按门户运行状态汇总（共 '+stKeys.length+' 种）</div>'
      +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:7px;margin-bottom:10px">'+cards.join('')+'</div>'
      +'<div style="font-size:11px;color:#64748b">四类汇总：成功 <b style="color:#10b981">'+d.success+'</b> · 运行中 <b style="color:#3b82f6">'+d.running+'</b> · 待运行 <b>'+d.pending+'</b> · 失败 <b style="color:#f43f5e">'+d.failed+'</b></div>'
      +'<div style="font-size:11px;color:#64748b;margin-top:3px">失败＝取数执行或数据入库任一失败；日报按这四类自动填入</div>'
      +'<button class="owb-mini" id="owb-scrape-refresh" style="margin-top:10px">↻ 重新抓取（不翻页）</button>';
    var rf=S('owb-scrape-refresh');
    if(rf) rf.onclick=function(){ doScrape(false); };
  }

  /* ============ 实时监测：失败自动登记 / 恢复自动结案 ============ */
  var MON_KEY='monitor_v1';
  state.monitor = storeGet(MON_KEY, null) || { on:true, interval:60, lastAt:0, lastRows:0, found:0, resolved:0, fails:[] };
  /* 老版本是「15 秒扫当前页」；改成全量翻页后 15 秒太密（会一直翻页），低于 30 秒的旧配置抬到 60 秒 */
  if(num(state.monitor.interval||0)<30){ state.monitor.interval=60; try{ saveMon(); }catch(e){} }

  function saveMon(){ try{ storeSet(MON_KEY, state.monitor); }catch(e){} }

  /* ============ 工时：报错时长随机 + 单客户每日 2 小时上限 ============ */
  var DAY_CAP_HOURS=2;    /* 一个客户（门户）当天投入总时长上限 */

  /* 每条报错的处理时长随机分配：12 / 18 / 24 / 30 / 36 分钟 */
  function randHandleHours(){
    var pool=[0.2,0.3,0.4,0.5,0.6];
    return pool[Math.floor(Math.random()*pool.length)];
  }

  function ymdKey(ts){
    var d=new Date(ts||Date.now());
    return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  }

  /* 按 0.1 小时（6 分钟）为单位把 total 份额度分给各项：先按权重向下取整，
     多出来的份额按小数部分从大到小补，保证总和 = 目标份数 */
  function shareUnits(weights, totalUnits, minUnit){
    var raw=weights.map(function(w){ return w; });
    var base=raw.map(function(x){ return Math.max(minUnit, Math.floor(x+1e-9)); });
    var sum=base.reduce(function(a,b){ return a+b; },0);
    if(sum>totalUnits){
      var idx=base.map(function(v,i){ return i; }).sort(function(a,b){ return base[b]-base[a]; });
      var guard=0;
      while(sum>totalUnits && guard<200){
        var moved=false;
        for(var t=0;t<idx.length && sum>totalUnits;t++){
          var i2=idx[t];
          if(base[i2]>minUnit){ base[i2]--; sum--; moved=true; }
        }
        if(!moved) break;
        guard++;
      }
      return base;
    }
    var left=totalUnits-sum;
    if(left>0){
      var frac=raw.map(function(x,i){ return {i:i, f:x-Math.floor(x+1e-9)}; })
                  .sort(function(a,b){ return b.f-a.f; });
      var j=0;
      while(left>0 && frac.length){
        base[frac[j%frac.length].i]++; left--; j++;
      }
    }
    return base;
  }

  /* 每个客户当天合计不超过 2 小时：超了只压「自动登记」的记录，手填的优先保留。
     只压当前门户的记录（各门户的额度互不占用） */
  function capHoursByCustomer(){
    var g={}, order=[];
    scopedRecords().forEach(function(r){
      var c=r.customer||'未命名';
      var k=c+'@'+ymdKey(r.createdAt);
      if(!g[k]){ g[k]={name:c, manual:0, autos:[]}; order.push(k); }
      /* 自动监测记录 + 同步登记来的工单记录都算「可压缩」，手填的才优先保留 */
      if(r.auto || r.autoGen) g[k].autos.push(r);
      else g[k].manual+=num(r.hours);
    });
    var changed=false, warn=[];
    order.forEach(function(k){
      var cell=g[k], n=cell.autos.length;
      if(!n) return;
      var autoSum=0;
      cell.autos.forEach(function(r){ autoSum+=num(r.hours); });
      if(cell.manual+autoSum<=DAY_CAP_HOURS+1e-6) return;
      /* 剩余额度，换成 0.1 小时为单位的整数份 */
      var avail=Math.floor((DAY_CAP_HOURS-cell.manual)*10+1e-9);
      if(avail<n){
        /* 手填已经把额度占满：自动记录各留 1 份（0.1 小时），并提示手填超额 */
        avail=n;
        warn.push(cell.name);
      }
      var weights=cell.autos.map(function(r){ return num(r.hours)*10; });
      var wsum=weights.reduce(function(a,b){ return a+b; },0)||1;
      var alloc=shareUnits(weights.map(function(w){ return w/wsum*avail; }), avail, 1);
      cell.autos.forEach(function(r,i){
        var v=alloc[i]/10;
        if(num(r.hours)!==v){ r.hours=String(v); changed=true; }
      });
    });
    if(changed){ try{ storeSet(KEY_R,state.records); }catch(e){} }
    return {changed:changed, warn:warn};
  }

  /* 客户当天工时合计（给界面展示用，只算当前门户 + 当前查看的那一天） */
  function custHourSummary(){
    var g={}, order=[];
    dayScoped().forEach(function(r){
      var c=r.customer||'未命名';
      if(!g[c]){ g[c]=0; order.push(c); }
      g[c]+=num(r.hours);
    });
    return order.map(function(c){ return {name:c, hours:g[c]}; });
  }

  function failTxt(t){ return colKind(t)==='fail'; }
  function okTxt(t){ return colKind(t)==='ok'; }

  /* 同一「计划+店铺」还没结案的自动记录（只在当前门户里找，绝不跨门户复用） */
  function autoOpen(tk, row){
    for(var i=state.records.length-1;i>=0;i--){
      var r=state.records[i];
      if(!r || !r.auto || r.taskKey!==tk) continue;
      if(!inScope(r)) continue;
      if(stResolved(r.status)) continue;
      return r;
    }
    /* 老记录的任务号可能是「第N行」这类不稳定值，按计划名/店铺兜底匹配，避免重复登记 */
    if(row && row.name){
      for(var j=state.records.length-1;j>=0;j--){
        var x=state.records[j];
        if(!x || !x.auto || !inScope(x) || stResolved(x.status)) continue;
        if(x.taskName===row.name || (x.content||'').indexOf(row.name)>=0) return x;
      }
    }
    /* 老记录用「第N行」当名字：这次抓到的店铺/计划名串能唯一对上时，直接接管这条老记录 */
    if(row && row.shop && row.shop.length>6 && row.shop!==row.name){
      var hits=[];
      for(var k2=state.records.length-1;k2>=0;k2--){
        var y=state.records[k2];
        if(!y || !y.auto || !inScope(y) || stResolved(y.status)) continue;
        if((y.content||'').indexOf(row.shop)>=0) hits.push(y);
      }
      if(hits.length===1) return hits[0];
    }
    return null;
  }
  function autoAny(tk){
    for(var i=state.records.length-1;i>=0;i--){
      var r=state.records[i];
      if(r && r.auto && inScope(r) && r.taskKey===tk) return r;
    }
    return null;
  }

  /* 一条行数据里哪些列失败了（两列分别看，不按整行） */
  function rowFailCols(row){
    if(!row) return [];
    /* 页面没列名、只有整行状态时的兜底 */
    if(row.merged) return colKind(row.ftxt)==='fail'?['任务状态']:[];
    return judgeCols(row.ftxt, row.stxt).failCols;
  }

  /* 新失败 → 登记一条问题；已登记过则刷新时间与失败列 */
  function monRegister(row, d){
    var tk=row.tk||row.key;
    var cols=rowFailCols(row);
    if(!cols.length) return false;
    var col=cols.join(' + ');
    var exist=autoOpen(tk, row);
    if(exist){
      exist.lastFailAt=Date.now();
      var changed=false;
      /* 老版本用「第N行」当计划名：这次抓到了真实名称就改名并把关系补上 */
      if(row.name && row.name!==exist.taskName && /^第\d+行$/.test(String(exist.taskName||''))){
        exist.taskKey=tk; exist.taskName=row.name; exist.taskShop=row.shop||exist.taskShop||'';
        exist.content='[自动监测] 计划「'+row.name+'」'+(row.shop?('· '+row.shop):'')+' '+col+'失败';
        changed=true;
      }
      /* 失败的列变了（比如取数修好、入库又挂）：同步内容与分类，避免记录和页面不一致 */
      if(exist.failCol!==col){
        exist.failCol=col;
        exist.content='[自动监测] 计划「'+(row.name||exist.taskName||'')+'」'+(row.shop?('· '+row.shop):'')+' '+col+'失败';
        exist.category=(cols.indexOf('取数执行')>=0?'连接器异常':'平台异常');
        if(!exist.taskTypeManual) exist.taskType=detectTaskType(exist);
        exist.risk='取数执行：'+(row.ftxt||'-')+'；数据入库：'+(row.stxt||'-');
        changed=true;
      }
      /* 计划分类以计划管理页签为准，哪怕失败列没变也要同步 */
      if(row.planType && exist.planType!==row.planType){
        exist.planType=row.planType; exist.jobUuid=row.jobUuid||exist.jobUuid||'';
        if(!exist.taskTypeManual) exist.taskType=row.planType;
        changed=true;
      }
      /* 拿到了更具体的失败原因 → 补进记录 */
      if(row.err && exist.err!==row.err){ exist.err=row.err; changed=true; }
      if(changed){
        try{ storeSet(KEY_R,state.records); }catch(e){}
        state.monitor.fails=(state.monitor.fails||[]).slice(0,19);
        state.monitor.fails.unshift({ t:nowTime(), name:(row.name||'')+(row.shop?('· '+row.shop):''), col:col, ok:false });
      }
      return false;
    }
    /* 防轰炸：同一任务 30 分钟内刚结过案又失败 → 复用原记录标为「复发」，不新增 */
    var prev=autoAny(tk);
    if(prev && prev.resolvedAt && (Date.now()-prev.resolvedAt)<30*60*1000){
      prev.status='处理中'; prev.note=''; prev.resolvedAt=0;
      if(prev.risk0) prev.risk=prev.risk0;
      if(row.err) prev.err=row.err;
      prev.lastFailAt=Date.now(); prev.reopen=(prev.reopen||0)+1;
      try{ storeSet(KEY_R,state.records); }catch(e){}
      state.monitor.fails=(state.monitor.fails||[]).slice(0,19);
      state.monitor.fails.unshift({ t:nowTime(), name:(row.name||'')+(row.shop?('· '+row.shop):''), col:cols.join('+')+' 复发', ok:false });
      return false;
    }
    var now=new Date();
    /* 客户 = 当前门户；绝不从旧记录里兜底（那就是切换门户后串味的根源） */
    var cust=(d&&d.tenant) || scopeTenant() || (state.report&&state.report.clientName) || '';
    if(!cust) cust='未命名';
    var rec={
      id:uid(), customer:cust, tenant:cust, worktype:'运维',
      content:'[自动监测] 计划「'+(row.name||'')+'」'+(row.shop?('· '+row.shop):'')+' '+col+'失败',
      hours:String(randHandleHours()), status:'处理中',
      category:(cols.indexOf('取数执行')>=0?'连接器异常':'平台异常'),
      risk:'取数执行：'+(row.ftxt||'-')+'；数据入库：'+(row.stxt||'-'),
      err:row.err||'',
      createdAt:now.getTime(),
      auto:true, taskKey:tk, taskName:row.name||'', taskShop:row.shop||'',
      jobUuid:row.jobUuid||'', planType:row.planType||'', runDay:String(row.start||'').slice(0,10),
      failCol:col, firstFailAt:now.getTime(), lastFailAt:now.getTime()
    };
    rec.risk0=rec.risk;
    rec.taskType=detectTaskType(rec);
    state.records.push(rec);
    try{ storeSet(KEY_R,state.records); }catch(e){}
    state.monitor.found=(state.monitor.found||0)+1;
    state.monitor.fails=(state.monitor.fails||[]).slice(0,19);
    state.monitor.fails.unshift({ t:nowTime(), name:(row.name||'')+(row.shop?('· '+row.shop):''), col:col, ok:false });
    return true;
  }

  /* 该任务恢复成功 → 把登记的状态改成「已处理」 */
  function monResolve(row){
    var tk=row.tk||row.key;
    var r=autoOpen(tk, row);
    if(!r) return false;
    /* 两列都成功才算恢复：只有一列成功、另一列还没出结果，保持「处理中」 */
    var done;
    if(row.merged) done=okTxt(row.ftxt);
    else done=okTxt(row.ftxt) && okTxt(row.stxt);
    if(!done) return false;
    r.status='已处理';
    r.resolvedAt=Date.now();
    r.note='已恢复：'+nowTime()+'（自动结案）';
    r.risk=(r.risk0||r.risk||'')+'；已于 '+nowTime()+' 恢复成功';
    try{ storeSet(KEY_R,state.records); }catch(e){}
    state.monitor.resolved=(state.monitor.resolved||0)+1;
    state.monitor.fails=(state.monitor.fails||[]).slice(0,19);
    state.monitor.fails.unshift({ t:nowTime(), name:(row.name||'')+(row.shop?('· '+row.shop):''), col:'已恢复', ok:true });
    return true;
  }

  /* 处理一批行：登记新失败 + 结案已恢复 */
  function monProcessRows(rows, d){
    var added=0, fixed=0;
    (rows||[]).forEach(function(row){
      if(!row || !row.tk) return;
      var cols=rowFailCols(row);
      if(cols.length) { if(monRegister(row, d)) added++; }
      else { if(monResolve(row)) fixed++; }
    });
    state.monitor.lastAt=Date.now();
    state.monitor.lastRows=(rows||[]).length;
    saveMon();
    /* 新登记的随机工时可能把该客户当天撑过 2 小时，统一压一次 */
    var cap=capHoursByCustomer();
    if(added||fixed||cap.changed){
      try{ renderRecords(); renderWorklog(); }catch(e){}
      try{
        toast(added?('⚠ 自动登记 '+added+' 条失败任务'+(fixed?('，恢复 '+fixed+' 条'):'')):(fixed?('✓ '+fixed+' 条任务已恢复，已改为「已处理」'):''));
      }catch(e){}
    }
    try{ monRender(); }catch(e){}
    return {added:added, fixed:fixed, capped:cap.changed, warn:cap.warn};
  }

  /* 诊断：报错抓不到时点一下，把复制到的内容发我，能直接定位表格结构 */
  function buildDiag(){
    var L=[];
    L.push('版本：'+MENU_VER);
    L.push('页面：'+location.host+location.pathname);
    L.push('门户：'+(scopeTenant()||'(未识别)')+' · 全部记录 '+((state.records||[]).length)+' 条，当前门户 '+scopedRecords().length+' 条');
    L.push('工单缓存门户：'+((state.tickets&&state.tickets.tenant)||'(未标记)'));
    var docs=allDocs();
    L.push('iframe：'+(docs.length-1));
    for(var d=0; d<docs.length && d<3; d++){
      var tabs=docs[d].querySelectorAll('table');
      for(var t=0;t<tabs.length && t<3;t++){
        var hh=tabs[t].querySelectorAll('thead th, thead td');
        if(!hh.length){ try{ hh=(tabs[t].rows&&tabs[t].rows[0])?tabs[t].rows[0].cells:[]; }catch(e){} }
        var hs=[];
        for(var h=0;h<hh.length && h<14;h++) hs.push((hh[h].innerText||hh[h].textContent||'').trim());
        if(hs.length) L.push('表'+(t+1)+'表头：'+hs.join(' | '));
      }
    }
    var d0=null;
    try{ d0=scrapePage(); }catch(e){}
    L.push('抓取：'+(d0&&d0.ok?('ok 共'+(d0.pageTotal||d0.total)+'条，失败'+d0.failed):('失败 '+((d0&&d0.msg)||'异常'))));
    if(d0 && d0.rowList && d0.rowList.length){
      var r0=d0.rowList[0];
      L.push('首行：name='+(r0.name||'')+'｜shop='+(r0.shop||'')+'｜取数='+(r0.ftxt||'')+'｜入库='+(r0.stxt||'')+'｜err='+(r0.err||'(空)'));
      try{ if(r0.el) L.push('首行HTML：'+r0.el.outerHTML.replace(/\s+/g,' ').slice(0,1000)); }catch(e){}
    }
    var pool=[];
    try{ pool=collectErrTexts(); }catch(e){}
    L.push('页面报错文本池：'+pool.length+' 条');
    for(var p=0;p<pool.length && p<5;p++) L.push(' ['+p+'] '+pool[p].txt.slice(0,140));
    var failRow=null;
    if(d0 && d0.rowList) for(var q=0;q<d0.rowList.length;q++){ if(rowFailCols(d0.rowList[q]).length){ failRow=d0.rowList[q]; break; } }
    if(failRow && failRow.el){
      try{
        var pops=failRow.el.querySelectorAll('[class*="tooltip"],[class*="popper"],[class*="popover"],[title]');
        L.push('失败行内候选元素：'+pops.length+' 个');
        for(var c=0;c<pops.length && c<4;c++){
          var cls=String(pops[c].className||'').slice(0,60);
          var ti=pops[c].getAttribute('title')||'';
          L.push('  · .'+cls+' title='+ti.slice(0,80));
        }
      }catch(e){}
    }
    /* 工单中心页：把工单抽取情况也带上，便于针对真实结构调选择器 */
    if(isTicketPage()){
      L.push('--- 工单中心 ---');
      var tks=tkScopeItems();
      L.push('本租户工单：'+tks.length+' 条（缓存共 '+((state.tickets&&state.tickets.items)||[]).length+' 条，来源 '+(state.tickets&&state.tickets.src||'-')+'）');
      try{
        var urls=tkApiUrls();
        L.push('候选接口：'+urls.length+' 个');
        for(var uu=0; uu<urls.length && uu<4; uu++) L.push('  · '+urls[uu].slice(0,180));
      }catch(e){}
      try{
        var hd=tkFindHeadRow(document);
        L.push('表头行：'+(hd?('找到，列='+Object.keys(hd.ix).filter(function(k){return hd.ix[k]>=0;}).join(',')):'没找到'));
      }catch(e){}
      try{
        var dom=tkFromDom(document);
        L.push('DOM 抽取：'+dom.items.length+' 条（'+(dom.src||'-')+'）');
        if(dom.items[0]) L.push('首条：'+JSON.stringify(dom.items[0]).slice(0,400));
      }catch(e){}
    }
    return L.join('\n');
  }

  /* 全量巡检：优先直读接口拿全天数据（不翻页）→ 逐条登记/结案。
     auto=true 表示定时器触发（不弹开始提示，避免每分钟刷一次屏） */
  var monBusy=false;
  function monScan(auto){
    if(monBusy) return;
    if(scraping) return;
    /* 手动点巡检时清掉「5 分钟内不重试」的缓存，保证每次都重新试着读报错 */
    if(!auto){ ERR_TRY={}; }
    /* 浏览器标签切到后台时不翻页，回来再补 */
    if(auto && document.hidden) return;
    /* 自动巡检时，你正在门户里填表单/搜索就先让路，别把页面翻走 */
    if(auto){
      var ae=document.activeElement;
      if(ae && ae!==document.body && ae.id!=='owb-root' && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
    }
    /* 接口直读不需要停在「运行记录」页；只有接口不可用时才看当前页有没有表格 */
    if(!jobApiReady()){
      var probe=null;
      try{ probe=scrapePage(); }catch(e){ probe=null; }
      if(!probe || !probe.ok || !probe.rows){
        monRender('standby');
        if(!auto) toast('当前页面没有「运行记录」表格，请先打开计划中心');
        return;
      }
    }
    monBusy=true;
    if(!auto) toast('开始全量巡检（直读接口，不翻页）…');
    doScrape(true, function(d){
      monBusy=false;
      if(!d || !d.ok){
        monRender('standby');
        if(!auto) toast('全量巡检失败：'+((d&&d.msg)||'未找到运行记录表格'));
        return;
      }
      state.monitor.full=1;
      var r=monProcessRows(d.rowList, d);
      if(!auto) toast('全量巡检完成：'+d.rows+' 条，新增失败 '+r.added+'，恢复 '+r.fixed);
    }, {noReport:!!auto});
  }

  /* 单页快扫：不翻页，只读当前页（给「立即扫描」用） */
  function monTick(force){
    if(monBusy) return;
    if(!state.monitor.on && !force) return;
    if(typeof scraping!=='undefined' && scraping) return;
    function use(d){
      if(!d || !d.ok || !d.rows){ monRender('standby'); return; }
      monBusy=true;
      enrichErrors(d.rowList, function(){
        try{ monProcessRows(d.rowList, d); }catch(e){}
        monBusy=false;
      }, 6);
    }
    if(jobApiReady()){ jobApiScan(use); return; }
    var d;
    try{ d=scrapePage(); }catch(e){ return; }
    use(d);
  }

  /* 监测列表里的短标签，避免「取数执行 + 数据入库」撑成两行 */
  function shortCol(s){
    s=String(s||'');
    if(!s) return '';
    if(s.indexOf('取数执行')>=0 && s.indexOf('数据入库')>=0) return '双列失败';
    if(s.indexOf('取数执行')>=0) return '取数失败';
    if(s.indexOf('数据入库')>=0) return '入库失败';
    return s;
  }

  /* 监测面板渲染 */
  function monRender(mode){
    var dot=S('owb-mon-dot'), st=S('owb-mon-state'), body=S('owb-mon-body'), on=S('owb-mon-on'), it=S('owb-mon-int');
    if(!dot || !body) return;
    if(on) on.checked=!!state.monitor.on;
    if(it) it.value=String(state.monitor.interval||60);
    var m=state.monitor;
    if(!m.on){ dot.className='owb-dot'; st.textContent='已关闭'; }
    else if(mode==='standby'){ dot.className='owb-dot'; st.textContent='待机（不在运行记录页）'; }
    else { dot.className='owb-dot on'; st.textContent='全量巡检 · 每 '+fmtIv(m.interval); }
    var last=m.lastAt?('上次全量巡检 '+nowTime()+' · '+m.lastRows+' 条'):'还没扫描过';
    var list=(m.fails||[]).slice(0,6).map(function(f){
      return '<div class="owb-mon-item"><span class="t">'+esc(f.t)+'</span><span class="n">'+esc(f.name||'')+'</span>'
        +'<span class="s'+(f.ok?' ok':'')+'">'+esc(shortCol(f.col)||(f.ok?'已恢复':'失败'))+'</span></div>';
    }).join('');
    body.innerHTML='累计自动登记 <span class="r">'+(m.found||0)+'</span> 条 · 自动结案 <span class="k">'+(m.resolved||0)+'</span> 条'
      +'<div style="color:#94a3b8;margin-top:2px">'+esc(last)+'</div>'
      +(list?('<div class="owb-mon-list">'+list+'</div>'):'<div style="color:#94a3b8;margin-top:4px">暂无失败任务</div>');
  }

  /* 间隔展示：60 → 1 分钟 */
  function fmtIv(sec){
    sec=Math.max(1, num(sec)||60);
    if(sec<60) return Math.round(sec)+' 秒';
    var m=sec/60;
    return (Math.round(m*10)%10?Math.round(m*10)/10:Math.round(m))+' 分钟';
  }

  var monTimer=null;
  /* 排障用：控制台可 __OWB_DEBUG.scan() 手动跑一轮全量巡检 */
  try{
    window.__OWB_DEBUG={ ver:VER, scan:function(){ monScan(false); }, tick:function(){ monTick(true); },
      cap:capHoursByCustomer, cust:custHourSummary, recs:function(){ return state.records; },
      portal:function(){ return state.portal; }, scope:scopedRecords, all:function(){ return state.records; },
      diag:buildDiag, errs:collectErrTexts,
      tickets:function(){ return state.tickets; }, syncTk:function(){ syncTickets(true); },
      tkUrl:tkUrl, tkBase:function(){ return tkBase(); },
      setTkBase:function(u){ state.tkBase=String(u||''); try{ storeSet(KEY_TKB,state.tkBase); }catch(e){} return tkUrl(); },
      tkDom:function(){ return tkFromDom(document); }, tkApi:tkApiUrls,
      applyTk:function(){ return applyTicketsToRecords(tkScopeItems()); } };
  }catch(e){}
  function startMonitor(){
    if(monTimer){ clearInterval(monTimer); monTimer=null; }
    var sec=Math.max(30, num(state.monitor.interval)||60);
    monTimer=setInterval(function(){ monScan(true); }, sec*1000);
    try{ monRender(); }catch(e){}
    setTimeout(function(){ monScan(true); }, 1500);
  }

  function doScrape(silent, cb, opts){
    opts=opts||{};
    scraping=true; scrapeAbort=false;
    var box=S('owb-scrape-info');
    if(box) box.innerHTML='<div style="color:#64748b;font-size:12px">正在直读运行记录接口（不翻页、不动你的页面）…</div>';
    var bn=S('owb-banner');
    if(bn){ bn.className='owb-banner'; bn.innerHTML='正在直读运行记录接口（不翻页、不动你的页面）…'; }
    scrapeAll(function(d){
      if(scrapeAbort) return;
      function finish(){
        scraping=false;
        renderScrapeInfo(d);
        renderBanner(d);
        if(!silent) toast(d.ok ? ('已汇总 '+d.rows+'/'+(d.pageTotal||d.total)+' 条运行记录') : d.msg);
        if(d.ok){
          state.lastScrape=d; state.lastScrapeAt=Date.now();
          /* 定时巡检不重建日报预览，免得你在日报页改内容时被每分钟刷一次 */
          if(!opts.noReport){ try{ applyScrapeToReport(d); }catch(e){} }
        }
        if(cb) cb(d);
      }
      /* 有失败行时顺手把「连接器 / 失败原因」读出来，巡检和关键日报里直接带具体报错 */
      var hasFail=false;
      if(d && d.ok && d.rowList){
        for(var i=0;i<d.rowList.length;i++){ if(rowFailCols(d.rowList[i]).length){ hasFail=true; break; } }
      }
      function done(){
        try{ backfillErrDetails(finish); }catch(e){ finish(); }
      }
      if(hasFail) enrichErrors(d.rowList, done, 8); else done();
    });
    return null;
  }


  /* 把抓取结果直接落入日报配置与预览 */
  function applyScrapeToReport(d){
    if(!d || !d.ok) return;
    var rp = state.report || defReport();
    rp.total=d.total; rp.success=d.success; rp.running=d.running; rp.pending=d.pending;
    rp.intercept=d.failed;
    rp.systemStatus = d.failed>0 ? 'warning' : 'normal';
    var rst=recStats(dayScoped());
    rp.issueTotal=rst.total; rp.resolvedCnt=rst.done; rp.openCnt=rst.open; rp.openBreak=openBreakTxt(rst);
    rp.clientName = scopeTenant() || d.tenant || rp.clientName;
    if(d.operator) rp.reporter=d.operator;
    rp.endDate=viewDay()||todayStr(); rp.reportTime=nowTime();
    if(!rp.startDate) rp.startDate=todayStr();
    state.report=rp; storeSet(KEY_RP,rp);
    fillReportForm(); renderPreview();
  }

  /* ============ 一键生成 ============ */
  function toTag(st){ return st==='待客户反馈'?'client_assistance':(st==='已完成'||st==='已处理')?'resolved':st==='未开始'||st==='阻塞暂停'?'observing':'ops_processing'; }
  function guessCat(r){
    var s=(r.risk||'')+(r.content||'');
    if(/连接器|授权|登录失效|验证码|扫码/.test(s)) return '连接器异常';
    if(/店铺|权限/.test(s)) return '店铺异常';
    if(/平台|滑块|风控|页面崩溃|页面加载|超时/.test(s)) return '平台异常';
    return r.category||'连接器异常';
  }
  function shortName(s){ s=String(s||''); return s.length>34?s.slice(0,34)+'…':s; }

  function generate(){
    /* 30 秒内已抓过就直接复用，避免重复翻页 */
    if(state.lastScrape && state.lastScrape.ok && (Date.now()-(state.lastScrapeAt||0))<30000){
      generateWith(state.lastScrape); return;
    }
    toast('正在汇总页面全部运行记录…');
    scrapeAll(function(d){ generateWith(d); });
  }

  function generateWith(d){
    d=d||{ok:false};
    /* 只生成当前门户的工时/日报；别的门户的记录不参与；日历切到某天时只出那天的 */
    var rs=dayScoped();
    /* 生成前再兜一次客户 2 小时上限，保证工时文本/日报里的数字不超 */
    try{ if(capHoursByCustomer().changed){ renderRecords(); } }catch(e){}
    var total=0,success=0,running=0,pending=0;
    if(d.ok){ total=d.total; success=d.success; running=d.running; pending=d.pending; }
    else{
      total=rs.length;
      rs.forEach(function(r){
        if(stResolved(r.status)) success++;
        else if(r.status==='处理中'||r.status==='待客户反馈') running++;
        else if(r.status==='未开始'||r.status==='待处理') pending++;
      });
    }
    // 既没抓到页面数据、又没登记任何工作 → 才提示
    if(!d.ok && !rs.length){ toast('没抓到页面统计，也没登记工作'); switchTab('reg'); return; }
    var failed=(d.ok && d.failed!=null) ? d.failed : Math.max(0,total-success-running-pending);
    var customers=[]; rs.forEach(function(r){ if(r.customer&&customers.indexOf(r.customer)<0) customers.push(r.customer); });
    var todos=[],issues=[];
    rs.forEach(function(r){
      var st=r.status||'处理中';
      if(st==='待客户反馈') todos.push({shop:r.customer||'',content:(r.risk||r.content||'')});
      else{
        var reason=[]; var rl=riskLine(r); if(rl) reason.push(rl);
        /* 自动记录的内容是「计划+失败列」，名字里已经带了，不再重复塞进详情 */
        if(!r.auto && r.content && r.content!==r.risk) reason.push(r.content);
        var nm=r.auto?((r.taskName||'')+(r.taskShop?(' · '+r.taskShop):''))
             :(r.kind==='ticket'?String(r.content||'').replace(/^\[工单\]\s*/,''):(r.content||r.customer||''));
        issues.push({category:guessCat(r),name:shortName(nm||r.customer||''),reason:reason.join('；'),
                     tagStatus:toTag(st), kind:kindOf(r), taskType:(kindOf(r)==='运维'?taskTypeOf(r):'')});
      }
    });
    /* 未解决的排前面，「已处理/已完成」按已解决计入、排后面 */
    issues.sort(function(a,b){ return (a.tagStatus==='resolved'?1:0)-(b.tagStatus==='resolved'?1:0); });
    var rst=recStats(rs);
    var rp=defReport();
    // 客户名称：优先用当前门户，其次用页面识别的租户/登记里的客户
    rp.clientName = scopeTenant() || d.tenant || (customers.length===1?customers[0]:customers.join('、')) || '';
    // 汇报人：优先用页面识别的当前登录人，其次保留原值
    rp.reporter = d.operator || (state.report && state.report.reporter) || '';
    rp.startDate=viewDay()||todayStr(); rp.endDate=viewDay()||todayStr(); rp.reportTime=nowTime();
    rp.systemStatus=failed>0?'warning':'normal';
    rp.total=total; rp.success=success; rp.running=running; rp.pending=pending;
    rp.intercept=failed; rp.hasTodo=todos.length>0; rp.todos=todos; rp.issues=issues;
    rp.issueTotal=rst.total; rp.resolvedCnt=rst.done; rp.openCnt=rst.open; rp.openBreak=openBreakTxt(rst);
    state.report=rp; storeSet(KEY_RP,rp);
    fillReportForm(); renderPreview(); renderWorklog();
    /* 一键生成时也把顶部状态条与「页面运行统计」刷新掉，避免数据填进日报了还显示「还没抓取」 */
    if(d.ok){
      state.lastScrape=d; state.lastScrapeAt=Date.now();
      try{ renderBanner(d); renderScrapeInfo(d); }catch(e){}
    } else if(state.lastScrape) renderScrapeInfo(state.lastScrape);
    state.generated=true;
    switchTab('report');
    toast('已生成：'+(d.ok?('页面统计 '+d.total+' 条'+(d.incomplete?'（未取全）':'')):'登记 '+rs.length+' 条')
      +(scopeTenant()?' · 门户 '+scopeTenant():'')+(d.operator?' · 运维 '+d.operator:''));
  }

  /* ============ 配置 ⇄ 数据 ============ */
  function fillReportForm(){
    var r=state.report;
    ['clientName','reporter','startDate','endDate','reportTime','systemStatus','dimension','total','success','running','pending','intercept','response','emotional'].forEach(function(k){
      var el=S('r-'+k); if(el) el.value=r[k]==null?'':r[k];
    });
    S('r-hasTodo').checked=!!r.hasTodo;
    renderTodos(); renderIssues(); updateFailed();
  }
  function readReportForm(){
    var r=state.report;
    ['clientName','reporter','startDate','endDate','reportTime','systemStatus','dimension','total','success','running','pending','intercept','response','emotional'].forEach(function(k){
      var el=S('r-'+k); if(el) r[k]=(k==='total'||k==='success'||k==='running'||k==='pending'||k==='intercept')?num(el.value):el.value;
    });
    r.hasTodo=S('r-hasTodo').checked;
  }
  function updateFailed(){
    var r=state.report;
    var f=num(r.total)-num(r.success)-num(r.running)-num(r.pending);
    S('r-failed').textContent=f; storeSet(KEY_RP,r);
  }
  function renderTodos(){
    S('r-todos').innerHTML=(state.report.todos||[]).map(function(t,i){
      return '<div class="owb-item" data-i="'+i+'"><button class="owb-item-del" data-act="del-todo" data-i="'+i+'">×</button>'+
        '<label class="owb-fld"><span>店铺名称</span><input data-todo="shop" data-i="'+i+'" value="'+esc(t.shop)+'"></label>'+
        '<label class="owb-fld"><span>具体内容</span><textarea data-todo="content" data-i="'+i+'" rows="2">'+esc(t.content)+'</textarea></label></div>';
    }).join('');
  }
  function renderIssues(){
    var cats=['连接器异常','店铺异常','平台异常'];
    var sts=[['client_assistance','客户协助处理中'],['ops_processing','实在运维处理中'],['resolved','已处理'],['observing','观察中']];
    S('r-issues').innerHTML=(state.report.issues||[]).map(function(it,i){
      return '<div class="owb-item" data-i="'+i+'"><button class="owb-item-del" data-act="del-issue" data-i="'+i+'">×</button>'+
        '<div style="display:flex;gap:7px"><select data-issue="category" data-i="'+i+'" style="flex:1">'+cats.map(function(c){return '<option'+(it.category===c?' selected':'')+'>'+c+'</option>';}).join('')+'</select>'+
        '<select data-issue="tagStatus" data-i="'+i+'" style="flex:1.3">'+sts.map(function(p){return '<option value="'+p[0]+'"'+(it.tagStatus===p[0]?' selected':'')+'>'+p[1]+'</option>';}).join('')+'</select></div>'+
        '<input data-issue="name" data-i="'+i+'" value="'+esc(it.name)+'">'+
        '<textarea data-issue="reason" data-i="'+i+'" rows="2">'+esc(it.reason)+'</textarea></div>';
    }).join('');
  }

  /* ============ 预览 ============ */
  function fcnt(){ var r=state.report; return num(r.total)-num(r.success)-num(r.running)-num(r.pending); }
  function pct(v){ return state.report.total>0?Math.max(0,num(v)/num(state.report.total)*100):0; }
  function dateRange(){ var r=state.report; return r.startDate===r.endDate?r.startDate:(r.startDate+' 至 '+r.endDate); }
  function stLabel(s){ return {client_assistance:'客户协助处理中',ops_processing:'实在运维处理中',resolved:'已处理',observing:'观察中'}[s]||s; }
  function stCls(s){ return 'rp-st-'+({client_assistance:'client',ops_processing:'ops',resolved:'resolved',observing:'observing'}[s]||'ops'); }

  function renderPreview(){
    var r=state.report, fail=fcnt(), warn=r.systemStatus==='warning';
    var sp=num(r.total)?Math.round(num(r.success)/num(r.total)*100):0;
    /* 已解决 / 未解决（未解决含待处理、处理中、待客户反馈） */
    var rcnt=(r.resolvedCnt==null)?(r.issues||[]).filter(function(x){return x.tagStatus==='resolved';}).length:num(r.resolvedCnt);
    var ocnt=(r.openCnt==null)?Math.max(0,(r.issues||[]).length-rcnt):num(r.openCnt);
    var todoHtml;
    if(r.hasTodo&&(r.todos||[]).length){
      todoHtml='<div class="rp-card rp-todo"><div class="hd"><div class="rp-todo-icon">🔔</div><h3>今日需您协助 ('+r.todos.length+')</h3></div><div class="rp-todos">'+
        r.todos.map(function(t){return '<div class="rp-trow"><strong>'+esc(t.shop||'未命名店铺')+'</strong>'+esc(t.content||'')+'</div>';}).join('')+'</div></div>';
    }else{
      todoHtml='<div class="rp-card rp-clear"><div class="hd"><div class="rp-clear-icon">✅</div><div><h3>今日运维正常，无须您介入</h3><p>所有运行风险已由售后团队闭环处理。</p></div></div></div>';
    }
    var issueHtml=(r.issues||[]).map(function(it){
      var kc=it.kind==='ticket'
        ? '<span class="rp-icat" style="background:#eef2ff;color:#4338ca">工单</span>'
        : '<span class="rp-icat" style="background:#ecfdf5;color:#047857">运维</span>'
          +(it.taskType?'<span class="rp-icat" style="background:#f1f5f9;color:#475569">'+esc(it.taskType)+'</span>':'');
      return '<div class="rp-irow"><div class="rp-im"><div class="rp-itags">'+kc+'<span class="rp-icat">'+esc(it.category)+'</span><span class="rp-iname">'+esc(it.name)+'</span></div>'+
        '<div class="rp-idetail"><span>异常详情：</span>'+esc(it.reason)+'</div></div><span class="rp-ist '+stCls(it.tagStatus)+'">'+esc(stLabel(it.tagStatus))+'</span></div>';
    }).join('');
    var quote=r.emotional?'<div class="rp-quote"><p><span class="q1">“</span>'+esc(r.emotional)+'<span class="q2">”</span></p></div>':'';

    var tkn=(r.issues||[]).filter(function(x){ return x.kind==='ticket'; }).length;
    var opn=(r.issues||[]).length-tkn;
    S('owb-preview').innerHTML=
      '<div class="rp-header'+(warn?' warn':'')+'"><div class="rp-glow"></div><div class="rp-hi">'+
        '<div class="rp-hm"><h1><span class="rp-shield">🛡</span>实在智能电商取数宝 · 运维日报</h1>'+
        '<div class="rp-meta"><p>日期：'+esc(dateRange())+'</p><p>客户：<strong>'+esc(r.clientName||'—')+'</strong></p></div></div>'+
        '<span class="rp-badge '+(warn?'risk':'ok')+'"><span class="dot"></span>'+(warn?'存在风险':'系统平稳')+'</span>'+
      '</div></div>'+
      '<div class="rp-main">'+
        '<div class="rp-g2"><div class="rp-card rp-dist">'+
          '<div class="rp-dh"><div><span class="rp-dl">'+esc(r.dimension)+'运行分布</span><span class="rp-dt">Total: '+num(r.total)+'</span></div>'+
          '<div class="rp-pct'+(sp===100?' good':'')+'">'+sp+'<small>%</small></div></div>'+
          '<div><div class="rp-bar"><i class="b-ok" style="width:'+pct(r.success)+'%"></i><i class="b-run" style="width:'+pct(r.running)+'%"></i>'+
          '<i class="b-pending" style="width:'+pct(r.pending)+'%"></i><i class="b-fail" style="width:'+pct(fail)+'%"></i></div>'+
          '<div class="rp-stats"><div class="rp-stat"><div class="lb ok">成功</div><div class="val">'+num(r.success)+'</div></div>'+
          '<div class="rp-stat split"><div class="lb run">运行</div><div class="val">'+num(r.running)+'</div></div>'+
          '<div class="rp-stat split"><div class="lb pending">待跑</div><div class="val">'+num(r.pending)+'</div></div>'+
          '<div class="rp-stat split"><div class="lb fail">失败</div><div class="val '+(fail>0?'on':'off')+'">'+fail+'</div></div></div></div>'+
        '</div><div class="rp-card rp-ic'+(num(r.intercept)===0?' clean':'')+'"><span class="lb">取数宝运维风险拦截</span>'+
          (num(r.intercept)>0?'<div class="big">'+num(r.intercept)+'<small>次</small></div><span class="tag">⛨ 人工介入处理</span>':'<div class="ct">✓ 0 异常</div>')+
          '<p class="sub">已保障数据按时入库</p></div></div>'+
        '<div class="rp-card rp-guard"><div class="rp-gh"><div class="l"><div class="rp-gi">⚡</div><span class="t">运维监控保障</span></div><span class="on">全程值守中</span></div>'+
          '<div class="rp-gb"><div class="rp-gitem"><div class="lb">当日巡检</div><div class="val">✓ 已完成核查</div></div>'+
          '<div class="rp-gitem split"><div class="lb">故障响应速度</div><div class="val">⚡ '+esc(r.response)+'</div></div></div></div>'+
        todoHtml+
        '<div class="rp-card rp-iss"><div class="rp-ish"><h3>处理记录（工单 / 运维）</h3><span class="cnt">工单 '+tkn+' · 运维 '+opn+'</span></div>'+
          '<div class="rp-issum">已解决 <b class="ok">'+rcnt+'</b> 条 · 未解决 <b class="open">'+ocnt+'</b> 条'
            +(r.openBreak?'<span>（'+esc(r.openBreak)+'）</span>':'')+'</div><div>'+
          (issueHtml||'<div class="rp-irow" style="color:#94a3b8">暂无处理记录</div>')+'</div>'+
          '<div class="rp-isf">✓ 其余 '+num(r.success)+' 个'+esc(r.dimension)+'均运行正常，数据已更新</div></div>'+
        '<div class="rp-foot">'+quote+'<div class="rp-fl"><div class="rp-rep"><div class="rp-av">'+esc((r.reporter||'运').charAt(0))+'</div>'+
          '<div><div class="nm">'+esc(r.reporter||'售后负责人')+' (售后负责人)</div><div class="sub">今日巡检确认</div></div></div>'+
          '<div class="rp-fr">电商取数宝 · 售后服务团队<br>'+esc(r.endDate)+' '+esc(r.reportTime)+'</div></div></div>'+
      '</div>';
  }

  /* ============ 日报文本 ============ */
  function reportText(){
    var r=state.report, fail=fcnt(), L=[];
    var rcnt=(r.resolvedCnt==null)?(r.issues||[]).filter(function(x){return x.tagStatus==='resolved';}).length:num(r.resolvedCnt);
    var ocnt=(r.openCnt==null)?Math.max(0,(r.issues||[]).length-rcnt):num(r.openCnt);
    L.push('实在智能电商取数宝 · 运维日报');
    L.push('日期：'+dateRange()+'　客户：'+r.clientName);
    L.push('系统状态：'+(r.systemStatus==='warning'?'🔴 存在风险':'🟢 系统平稳')); L.push('');
    L.push('【'+r.dimension+'运行分布】总数 '+num(r.total)+'，成功 '+num(r.success)+'，运行中 '+num(r.running)+'，待运行 '+num(r.pending)+'，失败 '+fail);
    L.push('【风险拦截】'+num(r.intercept)+' 次人工介入；故障响应速度 '+r.response); L.push('');
    if(r.hasTodo&&r.todos.length){ L.push('今日需您协助（'+r.todos.length+'）：'); r.todos.forEach(function(t){L.push('  · '+t.shop+'：'+t.content);}); }
    else L.push('今日运维正常，无须您介入。');
    L.push(''); L.push('处理记录（'+r.issues.length+' 条）：已解决 '+rcnt+' 条，未解决 '+ocnt+' 条'
      +(r.openBreak?('（'+r.openBreak+'）'):''));
    var tkIss=(r.issues||[]).filter(function(x){ return x.kind==='ticket'; });
    var opIss=(r.issues||[]).filter(function(x){ return x.kind!=='ticket'; });
    L.push('一、工单（我创建的人工工单 '+tkIss.length+' 条）');
    if(tkIss.length) tkIss.forEach(function(it){L.push('  · ['+it.category+'] '+it.name+' — '+stLabel(it.tagStatus)+'；'+it.reason);});
    else L.push('  · 当天没有自己创建的人工工单');
    L.push('二、运维（运行记录自动监测 '+opIss.length+' 条）');
    if(opIss.length){
      TASK_TYPES.forEach(function(tt){
        var arr=opIss.filter(function(x){ return (x.taskType||'日常任务')===tt; });
        if(!arr.length) return;
        L.push('  【'+tt+'】'+arr.length+' 条');
        arr.forEach(function(it){L.push('    · ['+it.category+'] '+it.name+' — '+stLabel(it.tagStatus)+'；'+it.reason);});
      });
    }
    else L.push('  · 运行记录无异常');
    if(r.emotional){L.push('');L.push('“'+r.emotional+'”');}
    L.push(''); L.push('汇报人：'+r.reporter+'　'+r.endDate+' '+r.reportTime);
    return L.join('\n');
  }

  /* ============ 复制 ============ */
  function copy(txt,msg){
    if(navigator.clipboard&&window.isSecureContext){
      navigator.clipboard.writeText(txt).then(function(){toast(msg);},function(){fb(txt,msg);});
    }else fb(txt,msg);
  }
  function fb(txt,msg){
    var ta=document.createElement('textarea'); ta.value=txt; ta.style.cssText='position:fixed;left:-9999px';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); toast(msg); }catch(e){ toast('复制失败，请手动选择'); }
    document.body.removeChild(ta);
  }

  /* ============ Tab ============ */
  function switchTab(name){
    sr.querySelectorAll('.owb-tab').forEach(function(b){ b.classList.toggle('active', b.dataset.tab===name); });
    ['reg','worklog','report'].forEach(function(k){ S('owb-p-'+k).classList.toggle('active', k===name); });
    var bd=sr.querySelector('.owb-body'); if(bd) bd.scrollTop=0;
    state.tab=name;
    try{ storeSet('owb_tab_v1', name); }catch(e){}
  }

  /* ============ 编辑弹窗 ============ */
  function openEdit(rec){
    state.editId=rec.id;
    ['customer','worktype','content','hours','status','category','risk','err'].forEach(function(k){ S('e-'+k).value=rec[k]==null?'':rec[k]; });
    S('e-taskType').value=taskTypeOf(rec);
    S('owb-mask').classList.add('show');
  }
  function closeEdit(){ state.editId=null; S('owb-mask').classList.remove('show'); }

  /* ============ 事件绑定 ============ */
  function bind(){
    S('owb-fab').onclick=function(){ togglePage(); };
    S('owb-x').onclick=function(){ closePage(); };
    S('owb-scrape').onclick=function(){ doScrape(false); };
    S('owb-scrape2').onclick=function(){ doScrape(false); };
    S('owb-gen').onclick=generate;

    /* 实时监测 */
    var monOn=S('owb-mon-on');
    if(monOn) monOn.onchange=function(){
      state.monitor.on=!!this.checked; saveMon(); startMonitor(); monRender();
      if(this.checked){ monScan(true); toast('已开启全量巡检'); }
      else toast('已关闭实时监测');
    };
    var monInt=S('owb-mon-int');
    if(monInt) monInt.onchange=function(){
      state.monitor.interval=parseInt(this.value,10)||60; saveMon(); startMonitor(); monRender();
      toast('巡检间隔：'+fmtIv(state.monitor.interval));
    };
    var monNow=S('owb-mon-now');
    if(monNow) monNow.onclick=function(){ monTick(true); toast('已扫描当前页（'+((state.monitor.lastRows)||0)+' 条）'); };
    var monFull=S('owb-mon-full');
    if(monFull) monFull.onclick=function(){ monScan(false); };
    var planBtn=S('owb-plan-refresh');
    if(planBtn) planBtn.onclick=function(){
      loadPlanMap(function(m){
        try{ if(reclassifyFromPlanMap(m)){ renderRecords(); renderWorklog(); } }catch(e){}
        toast('已按计划管理重新分类');
      }, true);
    };
    var diagBtn=S('owb-diag');
    if(diagBtn) diagBtn.onclick=function(){ copy(buildDiag(),'诊断信息已复制，发给我即可'); };

    /* 工单中心 */
    var tkSync=S('owb-tk-sync');
    if(tkSync) tkSync.onclick=function(){ syncTickets(true); };
    var tkMeIn=S('owb-tk-me');
    if(tkMeIn) tkMeIn.value=tkMe();
    var tkMeSv=S('owb-tk-me-save');
    if(tkMeSv) tkMeSv.onclick=function(){
      var v=String((S('owb-tk-me')||{}).value||'').trim();
      tkSetMe(v);
      toast('创建者已设为「'+(v||tkMe()||'自动识别')+'」，点「同步工单」按这个名字重取');
    };
    var tkOpen=S('owb-tk-open');
    if(tkOpen) tkOpen.onclick=function(){
      var u='';
      try{ u=tkUrl(); }catch(e){ u=TK_BASE_DEF+'/tickets'; }
      try{ window.open(u,'_blank'); }catch(e){}
      toast('已打开工单中心：'+u.replace(/^https?:\/\//,''));
    };
    var tkBaseIn=S('owb-tk-base');
    if(tkBaseIn){
      tkBaseIn.value=state.tkBase||'';
      tkBaseIn.onchange=function(){
        var v=String(this.value||'').trim();
        state.tkBase=v; try{ storeSet(KEY_TKB, v); }catch(e){}
        this.value=v;
        tkOpenBtnRefresh();
        toast(v?('工单中心地址已保存：'+tkUrl().replace(/^https?:\/\//,'')):'已恢复默认工单中心地址');
      };
      /* 回填默认地址的灰字提示 */
      if(!state.tkBase) tkBaseIn.setAttribute('placeholder', tkUrl().replace(/^https?:\/\//,''));
    }
    function tkOpenBtnRefresh(){
      if(!tkOpen) return;
      tkOpen.title='在新窗口打开：'+tkUrl();
    }
    tkOpenBtnRefresh();
    var tkAdd=S('owb-tk-add');
    if(tkAdd) tkAdd.onclick=addOpenTickets;
    var tkFill=S('owb-tk-fill');
    if(tkFill){
      tkFill.checked=state.tkFill!==false;
      tkFill.onchange=function(){
        state.tkFill=!!this.checked;
        try{ storeSet('tickets_fill_v1', state.tkFill); }catch(e){}
        if(this.checked){
          var n=applyTicketsToRecords(tkScopeItems());
          renderRecords(); renderWorklog();
          toast(n?('已按工单补全 '+n+' 条报错'):'暂无可补全的记录');
        }else toast('已关闭自动补全');
      };
    }
    var tkList=S('owb-tk-list');
    if(tkList) tkList.onclick=function(e){
      var b=e.target.closest('button'); if(!b || !b.classList.contains('tk-add')) return;
      var title=b.dataset.tk||'';
      var t=tkScopeItems().filter(function(x){ return x.title===title; })[0];
      if(!t){ toast('这条工单已不在缓存里，请重新同步'); return; }
      if(addTicketRecord(t)){
        storeSet(KEY_R,state.records);
        var cp=capHoursByCustomer();
        renderRecords(); renderWorklog(); renderTickets();
        toast('已登记：'+t.title+(cp.changed?'（已按 2 小时上限重算工时）':''));
      }
    };

    sr.querySelectorAll('.owb-tab').forEach(function(b){ b.onclick=function(){ switchTab(b.dataset.tab); }; });
    sr.querySelectorAll('[data-wl]').forEach(function(b){
      b.onclick=function(){ sr.querySelectorAll('[data-wl]').forEach(function(x){x.classList.remove('active');}); b.classList.add('active'); state.wlMode=b.dataset.wl; renderWorklog(); };
    });

    /* 日期条 / 日历 */
    if(S('owb-day-prev')) S('owb-day-prev').onclick=function(){ setViewDay(addDay(viewDay()||todayStr(),-1)); };
    if(S('owb-day-next')) S('owb-day-next').onclick=function(){ setViewDay(addDay(viewDay()||todayStr(),1)); };
    if(S('owb-day-today')) S('owb-day-today').onclick=function(){ setViewDay(todayStr()); hideCal(); };
    if(S('owb-day-all')) S('owb-day-all').onclick=function(){ setViewDay(''); hideCal(); };
    if(S('owb-day-open')) S('owb-day-open').onclick=function(e){
      e.stopPropagation();
      var el=calNode();
      if(el && el.classList.contains('show')) hideCal(); else showCal();
    };
    /* 点别处 / 按 Esc 收起日历（只绑一次，重挂 DOM 时不重复绑定） */
    if(!window.__OWB_CAL_DOC){
      window.__OWB_CAL_DOC=1;
      document.addEventListener('click', function(e){
        var el=S('owb-cal'); if(!el || !el.classList.contains('show')) return;
        var path=(e.composedPath&&e.composedPath())||[];
        if(path.indexOf(el)>=0) return;
        var btn=S('owb-day-open'); if(btn && path.indexOf(btn)>=0) return;
        hideCal();
      }, true);
      document.addEventListener('keydown', function(e){
        if(e.key==='Escape') hideCal();
      }, true);
    }

    // 登记表单
    S('owb-toggle-form').onclick=function(){
      S('owb-form').classList.toggle('show');
      /* 客户默认填当前门户，省得切了门户又登记到上一个门户去 */
      var ci=S('o-customer');
      if(ci && !ci.value.trim() && scopeTenant()) ci.value=scopeTenant();
    };
    S('owb-cancel-form').onclick=function(){ S('owb-form').classList.remove('show'); };
    S('owb-form').onsubmit=function(e){
      e.preventDefault();
      var cust0=S('o-customer').value.trim() || scopeTenant();
      var rec={ id:uid(), customer:cust0, tenant:cust0, worktype:S('o-worktype').value.trim()||'运维',
        content:S('o-content').value.trim(), hours:S('o-hours').value, status:S('o-status').value,
        category:S('o-category').value, risk:S('o-risk').value.trim(),
        taskType:S('o-taskType').value, taskTypeManual:true, createdAt:Date.now() };
      if(!rec.customer){ toast('请填客户/项目'); return; }
      state.records.push(rec); storeSet(KEY_R,state.records);
      /* 正在看历史某天时新增记录：切回今天，免得刚存就不见了 */
      if(viewDay() && viewDay()!==dayOf(rec.createdAt)) state.viewDay=todayStr();
      var cp0=capHoursByCustomer();
      S('o-content').value=''; S('o-hours').value=''; S('o-risk').value='';
      renderRecords(); renderWorklog(); S('owb-form').classList.remove('show'); state.recFilter=''; scrollRegTop();
      toast('已登记：'+rec.customer+(cp0.changed?'（已按客户 2 小时上限重算工时）':''));
    };
    /* 分类按钮：真的按条件筛选登记列表；再点一次同一个分类＝回到「全部」 */
    var sl=S('owb-open-stat');
    if(sl) sl.onclick=function(e){
      var b=e.target && e.target.closest ? e.target.closest('[data-filter]') : null;
      if(!b) return;
      var f=b.getAttribute('data-filter')||'';
      state.recFilter=(f===(state.recFilter||''))?'':f;
      renderRecords(); scrollRegTop();
    };
    var em=S('owb-empty');
    if(em) em.onclick=function(e){
      if(e.target && e.target.id==='owb-filter-clear'){ state.recFilter=''; renderRecords(); scrollRegTop(); }
    };
    S('owb-list').onclick=function(e){
      var btn=e.target.closest('button'); if(!btn) return;
      var card=e.target.closest('.owb-card'); if(!card) return;
      var rec=state.records.filter(function(x){return x.id===card.dataset.id;})[0]; if(!rec) return;
      if(btn.classList.contains('edit')) openEdit(rec);
      else if(btn.classList.contains('del')){
        if(confirm('删除「'+rec.customer+'」这条登记？')){
          state.records=state.records.filter(function(x){return x.id!==rec.id;});
          storeSet(KEY_R,state.records); renderRecords(); renderWorklog(); toast('已删除');
        }
      }
    };
    /* 状态徽标下拉直接改状态：选项与日报一致（处理中/待处理/待客户反馈/已处理/已完成/未开始/阻塞暂停） */
    S('owb-list').onchange=function(e){
      var sel=e.target && e.target.closest ? e.target.closest('select.owb-st-pick') : null; if(!sel) return;
      var card=sel.closest('.owb-card'); if(!card) return;
      var rec=state.records.filter(function(x){return x.id===card.dataset.id;})[0]; if(!rec) return;
      var v=sel.value; if(!v || v===rec.status) return;
      rec.status=v; rec.edited=true;
      if(stResolved(v)){ if(!rec.resolvedAt) rec.resolvedAt=Date.now(); }
      else { rec.resolvedAt=0; delete rec.histDoneSeen; }
      storeSet(KEY_R,state.records);
      renderRecords(); renderWorklog();
      toast('状态已改为「'+v+'」');
    };
    S('owb-edit-x').onclick=closeEdit; S('owb-edit-cancel').onclick=closeEdit;
    S('owb-mask').onclick=function(e){ if(e.target===this) closeEdit(); };
    S('owb-edit-form').onsubmit=function(e){
      e.preventDefault(); var id=state.editId; if(!id) return;
      var rec=state.records.filter(function(x){return x.id===id;})[0]; if(!rec) return;
      var oldCust=rec.customer||'';
      ['customer','worktype','content','hours','status','category','risk','err'].forEach(function(k){ rec[k]=S('e-'+k).value; });
      rec.edited=true;
      if(!stResolved(rec.status)) delete rec.histDoneSeen;
      var ttv=S('e-taskType').value; rec.taskType=ttv; rec.taskTypeManual=(ttv!==detectTaskType(rec));
      /* 客户名就是门户归属：改了客户名，就等于把这条记录移到那个门户，不再混在当前门户里 */
      if((rec.customer||'').trim() && rec.customer!==oldCust) rec.tenant=rec.customer.trim();
      else if(!rec.tenant) rec.tenant=rec.customer||'';
      storeSet(KEY_R,state.records);
      var cp1=capHoursByCustomer();
      closeEdit(); renderRecords(); renderWorklog();
      toast('已保存'+(cp1.changed?'（已按客户 2 小时上限重算工时）':''));
    };

    // 复制
    S('owb-copy-wl').onclick=function(){ var txt=buildWorklog(state.wlMode); if(!txt){toast('暂无工时文本');return;} copy(txt,'已复制工时文本'); };
    S('owb-copy-rp').onclick=function(){ readReportForm(); copy(reportText(),'已复制日报文本'); };

    // 配置实时预览
    ['clientName','reporter','startDate','endDate','reportTime','systemStatus','dimension','total','success','running','pending','intercept','response','emotional'].forEach(function(k){
      var el=S('r-'+k); if(!el) return;
      el.oninput=function(){ readReportForm(); updateFailed(); renderPreview(); };
      el.onchange=function(){
        readReportForm(); updateFailed(); renderPreview();
        /* 改了日报日期：工单同步也跟着那天走（不改就是当天） */
        if(k==='endDate'){
          try{
            var v=String((S('r-endDate')||{}).value||'').trim();
            storeSet('tk_day_v1', (v && tkDayOf(v)!==todayStr()) ? (tkDayOf(v)||'') : '');
          }catch(e){}
        }
      };
    });
    S('r-hasTodo').onchange=function(){ readReportForm(); renderPreview(); };
    S('owb-add-todo').onclick=function(){ state.report.todos.push({shop:'',content:''}); renderTodos(); renderPreview(); storeSet(KEY_RP,state.report); };
    S('owb-add-issue').onclick=function(){ state.report.issues.push({category:'连接器异常',name:'',reason:'',tagStatus:'ops_processing'}); renderIssues(); renderPreview(); storeSet(KEY_RP,state.report); };
    S('r-todos').onclick=function(e){
      var b=e.target.closest('button[data-act]'); if(!b) return;
      state.report.todos.splice(parseInt(b.dataset.i),1); renderTodos(); renderPreview(); storeSet(KEY_RP,state.report);
    };
    S('r-issues').onclick=function(e){
      var b=e.target.closest('button[data-act]'); if(!b) return;
      state.report.issues.splice(parseInt(b.dataset.i),1); renderIssues(); renderPreview(); storeSet(KEY_RP,state.report);
    };
    S('r-todos').oninput=function(e){
      var el=e.target; if(!el.dataset.todo) return;
      state.report.todos[parseInt(el.dataset.i)][el.dataset.todo]=el.value; renderPreview(); storeSet(KEY_RP,state.report);
    };
    S('r-issues').oninput=function(e){
      var el=e.target; if(!el.dataset.issue) return;
      state.report.issues[parseInt(el.dataset.i)][el.dataset.issue]=el.value; renderPreview(); storeSet(KEY_RP,state.report);
    };

    // 导入导出
    S('owb-export').onclick=function(){
      var blob=new Blob([JSON.stringify({records:state.records,report:state.report},null,2)],{type:'application/json'});
      var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='运维工作台_'+todayStr()+'.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); toast('已导出');
    };
    S('owb-import').onclick=function(){ S('owb-file').click(); };
    S('owb-file').onchange=function(){
      var f=this.files[0]; if(!f) return; var rd=new FileReader();
      rd.onload=function(e){
        try{
          var d=JSON.parse(e.target.result);
          if(!d.records||!Array.isArray(d.records)) throw 0;
          if(confirm('导入 '+d.records.length+' 条登记？将覆盖当前数据。')){
            state.records=d.records; if(d.report) state.report=d.report;
            storeSet(KEY_R,state.records); storeSet(KEY_RP,state.report);
            try{ migrateTenants(); }catch(e){}
            renderRecords(); renderPortalBar(); renderWorklog(); fillReportForm(); renderPreview(); toast('导入成功');
          }
        }catch(err){ toast('文件格式不正确'); }
      };
      rd.readAsText(f); this.value='';
    };

    // 油猴菜单
    if(typeof GM_registerMenuCommand==='function' && !window.__OWB_MENU_REG){
      window.__OWB_MENU_REG=1;
      GM_registerMenuCommand('打开/关闭 运维日报工作台', function(){ togglePage(); });
      GM_registerMenuCommand('检查脚本更新', function(){ checkUpdate(true); });
      GM_registerMenuCommand('设置更新检查地址', function(){
        var cur=updateSourceUrl();
        var v=window.prompt('脚本更新检查地址（.user.js 的网址）；留空则自动用安装来源：', cur||'');
        if(v==null) return;
        var nv=String(v).trim();
        storeSet(KEY_UPDATE_URL, nv);
        if(nv && isDeadLocalSource(nv)) toast('这是本机/局域网的临时地址，已忽略，仍用公网地址检查');
        else toast(nv?('已设置更新检查地址'):('已恢复用安装来源地址'));
        checkUpdate(true);
      });
      GM_registerMenuCommand('诊断侧栏结构（复制弹窗内容发我）', function(){
        try{
          var list=findSidebarList();
          if(!list){ window.prompt('没找到侧栏容器，把这段发我：','findSidebarList=null'); return; }
          var lines=[], nodes=list.querySelectorAll('*'), lim=0;
          for(var i=0;i<nodes.length && lim<70;i++){
            var el=nodes[i], r=el.getBoundingClientRect();
            if(r.width<40 || r.height<10) continue;
            var cs=getComputedStyle(el), t=normTxt(el).slice(0,10);
            lines.push(el.tagName.toLowerCase()
              +'.'+String(el.className||'').trim().replace(/\s+/g,'.').slice(0,44)
              +' ['+Math.round(r.width)+'x'+Math.round(r.height)+']'
              +(el.getAttribute('aria-expanded')!=null?(' ae='+el.getAttribute('aria-expanded')):'')
              +(t?(' "'+t+'"'):'')
              +' bg='+cs.backgroundColor);
            lim++;
          }
          window.prompt('侧栏结构（Ctrl+A → Ctrl+C 后发我）：', lines.join('\n'));
        }catch(e){ window.prompt('诊断出错：', String(e&&e.message||e)); }
      });
    }
  }

  /* ============ 页面级监听：点侧边菜单 / 换路由 时自动收起 ============ */
  function watchPageExit(){
    // 最优先：入口的点击在 document 捕获阶段接手，避免被门户路由吞掉
    document.addEventListener('click', function(e){
      var path=(e.composedPath&&e.composedPath())||[];
      var hit=false;
      for(var i=0;i<path.length;i++){
        var el=path[i];
        if(el && el.id===MENU_ID){ hit=true; break; }
      }
      if(!hit) return;
      e.preventDefault(); e.stopPropagation();
      if(typeof e.stopImmediatePropagation==='function') e.stopImmediatePropagation();
      if(pageState.open) closePage();
      else{
        try{ collapseOpenSubmenus(); }catch(err){}
        openPage();
      }
    }, true);
    document.addEventListener('pointerdown', function(e){
      var path=(e.composedPath&&e.composedPath())||[];
      for(var i=0;i<path.length;i++){
        if(path[i] && path[i].id===MENU_ID){ e.stopPropagation(); return; }
      }
    }, true);

    // 点到左侧导航（非本页面）就退回原页面
    document.addEventListener('click', function(e){
      if(!pageState.open) return;
      if(Date.now()<OWB_SUPPRESS_EXIT) return;   /* 脚本自己点门户折叠菜单，不是用户在切模块 */
      /* 自动巡检翻页是脚本模拟的点击（isTrusted=false），不能当成「用户点了导航」把工作台关掉 */
      if(e.isTrusted===false) return;
      if(Date.now()-(pageState.openedAt||0)<900) return;   // 刚打开时不判，避免被同一次点击关掉
      var path=(e.composedPath&&e.composedPath())||[];
      for(var i=0;i<path.length;i++){
        var el=path[i];
        if(el && el.id==='owb-root') return;   // 点在工作台内
        if(el && el.id===MENU_ID) return;      // 点在自己的菜单项
      }
      var t=e.target;
      if(!t || !t.closest) return;
      var side=t.closest('aside, nav, [class*="side" i], [class*="menu" i], ul');
      if(side){
        var r=side.getBoundingClientRect();
        if(r.left<360 && r.width<360) closePage();
      }
    }, true);

    // 路由变化（SPA）时收起；窗口尺寸变化时重排
    window.addEventListener('resize', function(){ if(pageState.open) applyPageRect(); });
    /* Esc 也能退回原页面（在输入框里按 Esc 不算） */
    document.addEventListener('keydown', function(e){
      if(!pageState.open) return;
      if(e.key!=='Escape' && e.keyCode!==27) return;
      var tg=e.target;
      if(tg && (tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT')) return;
      closePage();
    }, true);
    setInterval(function(){
      /* URL 变化：以前一律不收起，怕抓取翻页时把工作台关掉。
         现在改按「路径」判断——翻页只改 query / hash，pathname 不变，不会误关；
         真正切到别的模块（pathname 变了）才收起，避免工作台盖在新页面上。
         抓取进行中一律不收起（翻页可能写路径）。 */
      pageState.lastHref=location.href;
      var pn=location.pathname;
      if(pageState.lastPath!==pn){
        pageState.lastPath=pn;
        if(pageState.open && !scraping){ try{ closePage(); }catch(e){} }
        /* 换页后门户可能整块重建侧栏，300ms 后补一次入口 */
        setTimeout(function(){ try{ injectSideEntry(); }catch(e){} }, 300);
      }
      /* 入口被门户重渲染冲掉、或被塞进折叠子菜单里看不见 → 重建 */
      if(!entryUsable()){
        injectSideEntry();
        if(pageState.open) setEntryActive(true);
      }
      remountIfLost();
      if(pageState.open){
        applyPageRect();
        /* 门户 SPA 重渲染会把入口和原生选中态一起重置：同步重做一次（内部先撤再压）。
           撤和做都在同一个同步块里，中间不会绘制，所以看不到闪烁。
           NATIVE_SEL_CACHE 不清空：采不到原生行时继续用上次采到的完整样式。 */
        setEntryActive(true);
      }
    }, 1000);
  }

  /* 菜单区域被 Vue 重建时立刻补回来（不做全量扫描，只监听侧栏容器） */
  function watchMenuDom(){
    try{
      var mo=new MutationObserver(function(){
        if(entryUsable()) return;
        clearTimeout(watchMenuDom.t);
        watchMenuDom.t=setTimeout(function(){ injectSideEntry(); }, 220);
      });
      mo.observe(document.body, {childList:true, subtree:true});
    }catch(e){}
  }

  /* ============ 启动 ============ */
  function refreshAll(){
    try{ renderRecords(); renderWorklog(); fillReportForm(); renderPreview(); }catch(e){}
    try{ renderBanner(state.lastScrape); renderScrapeInfo(state.lastScrape||null); }catch(e){}
    try{ renderTickets(); }catch(e){}
    try{ renderPortalBar(); }catch(e){}
  }
  function remountIfLost(){
    if(document.getElementById('owb-root') && sr) return false;
    mountRoot(); bind(); refreshAll();
    try{ startMonitor(); }catch(e){}
    if(pageState.open){
      var p=S('owb-page'); if(p) p.classList.add('open');
      try{ switchTab(state.tab||'reg'); }catch(e){}
      raiseHost(); applyPageRect(); setEntryActive(true);
    }
    return true;
  }
  mountRoot();
  bind();
  watchPageExit();
  /* 打开工作台一律先落到「今天」：以前会恢复上次翻到的旧日期（例如停在 12-07），
     让人误以为当天的登记没了。现在登录、刷新、重新打开都是当天；
     本次使用里用户自己点过日期才保留（state.dayPicked）。 */
  try{ storeSet('owb_day_v1', todayStr()); setViewDay(todayStr(), true); }catch(e){}
  /* 刚更新完脚本：先弹更新说明（本地判断，不联网、不操作页面） */
  setTimeout(function(){ checkInstalledUpdate(); }, 1200);
  /* 常驻监听：不管是否点过「前往更新」，只要本页开着时被别的页面写入了更新后的版本，就自动刷新 */
  startInstallWatch();
  /* 新版本提示：进页面 1 秒就查（不再等 8 秒），之后每 5 分钟查一次；只弹窗，不动你的页面 */
  setTimeout(function(){ checkUpdate(false); }, 1000);
  setInterval(function(){ if(!document.hidden) checkUpdate(false); }, UPDATE_TTL);
  /* 从别的标签页切回来时立刻复查：你刚在那边更新完，回到门户马上就能收到提示 */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden) return;
    startInstallWatch();
    /* 兜底：有些浏览器不会在 .user.js 原文页里注入脚本，装完切回本页时
       直接用远端版本号判断；只要远端比本页新，就自动刷新一次。 */
    if(storeGet(KEY_UPDATE_PENDING,0)){
      var u=updateSourceUrl();
      if(u) readRemoteVersion(u,function(info){
        if(info && info.version && verGreater(info.version,VER)){
          storeSet(KEY_UPDATE_PENDING,0);
          toast('正在加载最新版 v'+info.version+'…');
          setTimeout(function(){ try{ location.reload(); }catch(e){} }, 300);
        }
      });
    }
    checkUpdate(false);
  });
  /* 打开工作台就把缓存里「我的人工工单」补登记成「工单」类（别一刷新就回到没登记的状态） */
  try{ var __tk0=tkScopeItems(); if(__tk0.length){ autoRegisterTickets(__tk0); } }catch(e){}
  /* 工单也占客户额度：进来先按 2 小时上限压一次，避免叠加后超标 */
  try{ capHoursByCustomer(); }catch(e){}
  refreshAll();
  try{ renderPortalBar(); }catch(e){}
  /* 实时监测：默认开启，定时全量巡检；发现失败自动登记、恢复自动结案 */
  startMonitor();
  /* 历史未闭环提醒：进工作台提示一次（同一批未闭环一天只提示一次） */
  setTimeout(function(){ try{ remindUnclosed(); }catch(e){} }, 1600);
  /* 门户看护：每 8 秒确认一次「当前登录客户」，切门户后记录/报错/工时立即隔离 */
  try{ startPortalWatch(); }catch(e){}
  /* 工单中心：在 /tickets 页停留时自动抓一次（3 秒后），之后每 90 秒刷新一次；
     其它页面不动，只用工单卡片上的「同步工单」手动拉 */
  if(isTicketPage()){
    setTimeout(function(){ syncTickets(false); }, 3000);
    setInterval(function(){
      if(document.hidden) return;
      if(state.monitor && state.monitor.on===false) return;
      syncTickets(false);
    }, 90000);
  }
  // 不在页面加载时自动抓取：避免在「运行记录」页莫名其妙自己翻页；只有打开工作台或点「重新抓取」才抓
  // 注入左侧菜单文本入口：菜单是异步渲染的，前 30 秒每 400ms 试一次，之后交给 1s 轮询和 DOM 监听
  watchMenuDom();
  var menuRetry=0;
  var menuTimer=setInterval(function(){
    if(injectSideEntry() || ++menuRetry>=75){ clearInterval(menuTimer); }
  }, 400);
  setTimeout(function(){ injectSideEntry(); }, 200);
})();
