# Crisp File Explorer

Crisp File Explorer adds an animated rail, a draggable spring orb, and an optional lightweight dual-pane browser to Obsidian's native file explorer. It keeps Obsidian's own file tree and adds motion on top of it.

Crisp File Explorer 给 Obsidian 原生文件树加一条动效轨道和一个可以拖动的弹簧小球，另有可选的轻量双栏浏览。文件树本身仍是 Obsidian 原生的，插件只在旁边加轨道和交互。

更新记录见 [CHANGELOG.md](CHANGELOG.md)。

## 功能

### 轨道与小球

- 文件树左侧一条竖向轨道，每个可见条目对应一个刻度，当前文件所在的刻度会亮起。
- 小球可以沿轨道拖动，经过的刻度按高斯波浪展开；松开时打开最近的文件，或展开 / 收起最近的文件夹。
- 拖动时在文件夹上停留会自动展开；拖到侧栏边缘会自动滚动，可旋转的小球在滚动期间继续转动。
- 可选开启原生文件树连接线，显示文件夹与子项的层级关系，并描出当前文件所在的一枝；点竖线可收起它所属的文件夹。默认关闭。
- 「跟随当前文件」：切换到另一个文件时，文件树可以不自动展开、只展开所在文件夹（默认），或展开所在文件夹并收起其他文件夹。
- 智能磁吸点：固定文件优先，其余按近期使用和打开频率给出轻微的磁吸。
- 今日轨迹：在轨道上用淡点标出今天打开过的文件。
- 小球造型 40 多种，也可以选「每日随机」。

### 文件排序

- 把文件或文件夹拖到两行之间放下，即可调整顺序；也能跨文件夹拖到指定位置。拖到文件夹中间仍是 Obsidian 原生的移入文件夹。
- 右键「在文件列表置顶」，条目固定在所在文件夹最前；右键「恢复文件夹默认顺序」清除该文件夹的自定义顺序。
- 改名、移动、删除后顺序自动跟随；没排过的新条目可设为放在最前或最后。
- 用过 Flexplorer 的话，停用它后会自动导入一次它的顺序和置顶，也可以在设置里手动导入。Flexplorer 启用期间本插件不接管排序。
- 双栏浏览按同样的顺序和置顶显示；选「最近修改优先」时只保留置顶。
- 顺序存在插件的 `data.json` 里，仅桌面端生效。

### 音效

- 拖动经过刻度时播放短促的滴答声，可关闭。
- 8 种音色（轻型切音、八音盒音阶、木鱼、机械青轴、水滴、8-Bit、发条、气泡），或选「跟随小球造型」。
- 音高滑动：沿文件树向下拖，音高随之升高。
- 落定音效：小球停在某个条目上时播放确认音。

### 铅笔圈注

- 右键文件或文件夹「用铅笔圈出」，名称外会画一个手绘圈；右键「擦掉铅笔圈」取消。
- 收起的文件夹里有圈出的项目时，文件夹名下会出现一小段铅笔线。
- 改名或移动后标记跟着走。标记存在插件设置里，不改笔记内容。
- 设置页可以看到圈出的数量，并一次全部擦掉。

### 显示笔记标题

- 在设置里填一些文件名（如 `article`），这些笔记会在文件树、双栏、标签页和正文上方显示 `title` 属性。留空则关闭。
- 只改显示，文件名不变；重命名时仍显示真实文件名。

### 轻量双栏浏览

- 左栏浏览文件夹，右栏显示当前目录。用文件浏览器顶栏按钮或命令切换。
- 大目录的文件夹行和刻度按视口渲染，减少全部展开与收起时的等待；方向键、Home / End 和定位仍覆盖完整目录。
- 左右 / 上下 / 自动三种布局，侧栏较窄时自动改成上下排列。
- 准星定位当前文件；是否自动跟随当前文件与原生文件树共用「跟随当前文件」设置，右键菜单里也能开关。
- 键盘操作：方向键移动、`Tab` 跨栏、`Enter` 打开、`⌘/Ctrl + Enter` 在新标签页打开、`F2` 重命名、`⌘ + Backspace` / `Delete` 调用 Obsidian 原生的删除确认。
- 右键菜单、在当前目录新建、单文件跨栏拖动（同名冲突会拦下）。
- 子文件夹平铺汇总模式，包含 `.canvas` 白板文件。

## 命令

| 命令 | 作用 |
| --- | --- |
| 切换轻量双栏浏览 | 打开或关闭双栏 |
| 用铅笔圈出或擦掉当前文件 | 在当前文件的名称外画圈，再执行一次擦掉 |
| 切换文件夹刻度 | 轨道上是否显示文件夹行 |
| 切换拖动音效 | 打开或关闭滴答声 |

## 安装

### BRAT（推荐）

1. 在 Obsidian 社区插件中安装并启用 [BRAT](https://github.com/TfTHacker/obsidian42-brat)。
2. 运行 **BRAT: Add a beta plugin for testing**，输入 `letschips/crisp-file-explorer`。
3. 在「第三方插件」中启用 **Crisp File Explorer**。

### 手动安装

1. 从 [Releases](https://github.com/letschips/crisp-file-explorer/releases) 下载 `main.js`、`manifest.json`、`styles.css`。
2. 放进 `<你的库>/.obsidian/plugins/crisp-file-explorer/`。
3. 重启 Obsidian，在「第三方插件」中启用。

更新时只替换这三个文件，保留原文件夹；不要用 GitHub 的 Source code 压缩包安装，它每个版本都是新文件夹。文件夹换了，启动时会从旧文件夹或本机备份自动接回手动排序、铅笔圈、置顶和设置。

## 激活

插件需要激活后才能使用。未激活时不挂载轨道、小球和双栏，设置页只显示授权区，命令会提示先激活。

在 **设置 → Crisp File Explorer** 粘贴 Crisp Suite 授权码即可，粘贴有效授权码后立即生效。

## 授权校验与隐私

- 授权码先在本地做 Ed25519 签名校验。
- 激活和重新验证时，插件会向 `https://license.letschips.xyz/api/verify-device` 发送授权码、插件 ID、库标识（可用时）和本机标识，用于验证授权和核对名额。结果在当前会话缓存 15 分钟。
- 首次激活需要联网，核验通过后本机可离线使用最长 45 天，之后联网一次即可续期；网络较慢时首次核验最多等 10 秒并自动重试一次。只有服务端明确拒绝才会停用。
- 除授权校验外不发起网络请求，不收集笔记内容，没有统计或遥测。
- 设置和授权码存在当前库的插件 `data.json`；除授权码外，本机另存一份备份（IndexedDB，不上传）。`data.json` 损坏读不出来时，会先另存为 `data.json.unreadable-<时间>`，再从本机备份或旧文件夹找回，都没有才用默认设置；保存后会读回核对，没写进磁盘会提示。

## 兼容性

- 最低 Obsidian `1.6.0`，仅桌面端。
- 主要在 macOS 上测试，包括半透明窗口。Windows 上没有 macOS 那样的系统级透明效果。

## License

Crisp Proprietary License © 2026 letschips. See [LICENSE](LICENSE).

## 多设备与授权名额 / Vault seats and devices

同一授权下，同一个库在多台设备上共用一个名额。请同步库标识后在新设备上联网验证。过去 30 天内，同一个库有 6 台或更多设备联网验证时只显示提醒，不会因此锁定授权。

库标识保存在库配置目录的 `crisp-vault-id.json`（默认目录为 `.obsidian`）。如果没有同步这个文件，不同设备可能被当作不同的库。无法读取或创建库标识时，兼容验证可能按旧的设备方式计数。请勿把授权码粘贴到公开反馈里。

Devices that share the same vault ID use one seat on the same license. Sync the vault ID before verifying on a new device. Six or more devices using that vault in the last 30 days trigger a warning, not a lock.

The vault ID lives in the vault configuration folder in `crisp-vault-id.json` (under `.obsidian` by default). If this file does not sync, devices may count as separate vaults. When a vault ID cannot be read or created, compatibility checks can still count by device. Never paste your license key into a public issue.
