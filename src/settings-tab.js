import { t } from "./i18n.js";
import { clearLicenseVerificationCache, normalizeLicenseCode, UNLICENSED_STATUS, describeLicenseStatus } from "./license.js";
import { fileExplorerEntitled } from "./entitlement.js";
import { PluginSettingTab, Setting, Notice } from "./obsidian.js";
import { normalizeOrbStyle, normalizeSoundStyle } from "./orb/styles.js";
import { normalizeExplorerOrder } from "./order/helpers.js";

function renderAboutCard(container, pluginName, description) {
  const document = container.ownerDocument;
  const card = document.createElement("section");
  card.className = "crisp-fe-about";

  const title = document.createElement("h3");
  title.className = "crisp-fe-about__title";
  title.textContent = t(`关于 ${pluginName}`, `About ${pluginName}`);

  const copy = document.createElement("p");
  copy.className = "crisp-fe-about__description";
  copy.textContent = description;

  const byline = document.createElement("p");
  byline.className = "crisp-fe-about__author";
  const label = document.createElement("span");
  label.textContent = t("作者：", "Author: ");
  const author = document.createElement("a");
  author.className = "crisp-fe-about__author-link";
  author.textContent = t("小红书 letschips", "letschips on Xiaohongshu");
  author.href = "https://xhslink.cn/m/3MwtKu4822b";
  author.target = "_blank";
  author.rel = "noopener noreferrer";
  byline.append(label, author);

  card.append(title, copy, byline);
  container.append(card);
}

export class CrispFileExplorerSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    const brandHeader = containerEl.createDiv({ cls: "crisp-brand-header" });
    brandHeader.createEl("h2", { text: "Crisp File Explorer" });
    containerEl.createEl("p", { text: t("文件再多，也找得到", "Find any file, however many you have"), cls: "crisp-brand-slogan" });

    const createGroup = (title, description, open = false) => {
      const details = containerEl.createEl("details", {
        cls: `crisp-fe-setting-card${open ? " is-open" : ""}`,
      });
      if (open) {
        details.open = true;
      }
      const summary = details.createEl("summary", {
        cls: "crisp-fe-setting-card__header",
      });

      const titleEl = summary.createDiv("crisp-fe-setting-card__title-group");
      titleEl.createDiv({ cls: "crisp-fe-setting-card__title", text: title });
      if (description) {
        titleEl.createDiv({ cls: "crisp-fe-setting-card__desc", text: description });
      }

      summary.createDiv({ cls: "crisp-fe-setting-card__chevron" });

      const contentWrapper = details.createDiv("crisp-fe-setting-card__content-wrapper");
      const body = contentWrapper.createDiv("crisp-fe-setting-card__body");

      summary.addEventListener("click", (evt) => {
        evt.preventDefault();
        details.open = !details.open;
        details.classList.toggle("is-open", details.open);
      });

      return body;
    };

    const licenseGroup = createGroup(
      t("软件授权", "License"),
      t("本地 Ed25519 签名验证与在线设备校验", "Local Ed25519 signature check and online device verification"),
      true,
    );

    const statusSetting = new Setting(licenseGroup)
      .setName(t("当前激活状态", "License status"))
      .setDesc(t("正在验证授权状态...", "Checking license status..."));

    if (this.plugin.settings.licenseCode) {
      const wasLicensed = fileExplorerEntitled(this.plugin);
      this.plugin.refreshLicense({ online: true }).then((verifyRes) => {
        if (wasLicensed !== fileExplorerEntitled(this.plugin)) {
          this.display();
          return;
        }
        statusSetting.setDesc(describeLicenseStatus(verifyRes));
      }).catch(() => {
        statusSetting.setDesc(t("❌ 未激活（授权状态读取失败，请重新验证）", "❌ Not activated (could not read license status. Verify again.)"));
      });
    } else {
      statusSetting.setDesc(UNLICENSED_STATUS);
    }

    new Setting(licenseGroup)
      .setName(t("输入授权码", "Enter license key"))
      .setDesc(t("粘贴购买获取的 Crisp Suite 授权码。激活时会联网校验设备数量，网络不可用时降级为本地签名验证；结果在当前会话缓存 15 分钟。", "Paste the Crisp Suite license key you purchased. Activation checks the device count online and falls back to local signature verification when offline. Results are cached for 15 minutes per session."))
      .addText((text) => text
        .setPlaceholder(t("粘贴 Crisp 授权码...", "Paste your Crisp license key..."))
        .setValue(this.plugin.settings.licenseCode)
        .onChange(async (value) => {
          clearLicenseVerificationCache();
          this.plugin.settings.licenseCode = normalizeLicenseCode(value);
          await this.plugin.saveSettings();
          const wasLicensed = fileExplorerEntitled(this.plugin);
          await this.plugin.refreshLicense({ online: false });
          if (wasLicensed !== fileExplorerEntitled(this.plugin)) this.display();
        }))
      .addButton((button) => button
        .setButtonText(t("激活 / 重新验证", "Activate / re-verify"))
        .setCta()
        .onClick(async () => {
          clearLicenseVerificationCache();
          const result = await this.plugin.refreshLicense({ online: true });
          if (result.valid && result.payload) {
            new Notice(result.payload.userName
              ? t(`🎉 Crisp File Explorer 激活成功！欢迎使用，${result.payload.userName}`, `🎉 Crisp File Explorer activated! Welcome, ${result.payload.userName}`)
              : t("🎉 Crisp File Explorer 激活成功！", "🎉 Crisp File Explorer activated!"));
            this.display();
          } else {
            new Notice(t(`❌ 激活失败: ${result.reason}`, `❌ Activation failed: ${result.reason}`));
            this.display();
          }
        }));

    if (!fileExplorerEntitled(this.plugin)) {
      renderAboutCard(
        containerEl,
        "Crisp File Explorer",
        t("用更清晰、更有质感的文件导航，让笔记库浏览轻快而有序。", "Clearer, more refined file navigation that keeps browsing your vault light and orderly.")
      );
      return;
    }

    // 1. Orb & Visual Appearance Group (Open by default)
    const orbBody = createGroup(
      t("小球与视觉", "Orb and visuals"),
      t("选择人物、运动球、表情或齿轮等小球样式。", "Choose an orb style such as a character, sports ball, emoji, or gear."),
      true,
    );

    new Setting(orbBody)
      .setName(t("小球样式", "Orb style"))
      .setDesc(t("选择可拖动小球的样式。", "Choose the style of the draggable orb."))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("default", t("默认", "Default"))
          .addOption("randomDaily", t("每日随机", "Random daily"))
          .addOption("soccer", "Soccer")
          .addOption("basketball", "Basketball")
          .addOption("redball", "Red ball")
          .addOption("tennis", "Tennis")
          .addOption("clown", "Clown")
          .addOption("dragonball", "Dragon Ball")
          .addOption("christmasball", "Christmas Ball")
          .addOption("orangeball", "Orange Ball")
          .addOption("blueball", "Blue Ball")
          .addOption("character1", "Character 1")
          .addOption("character2", "Character 2")
          .addOption("character3", "Character 3")
          .addOption("character4", "Character 4")
          .addOption("character5", "Character 5")
          .addOption("character6", "Character 6 (Labubu Chucky)")
          .addOption("character7", "Character 7 (Hello Kitty)")
          .addOption("character8", "Character 8 (Stitch)")
          .addOption("character9", "Character 9 (Labubu)")
          .addOption("character10", "Character 10 (Grey Labubu)")
          .addOption("shutup", "Shut Up")
          .addOption("snorlax", "Snorlax")
          .addOption("pikachu", "Pikachu")
          .addOption("pokeball", "Poke Ball")
          .addOption("bracelet", "Bracelet")
          .addOption("snorlaxface", "Snorlax Face")
          .addOption("fear", "Fear")
          .addOption("devil", "Devil")
          .addOption("fan", "Ventilation fan")
          .addOption("gear", "Gear")
          .addOption("alfresco", "Alfresco")
          .addOption("mercedes", "Mercedes-Benz")
          .addOption("taiga", "Taiga")
          .addOption("angry", "Angry")
          .addOption("squint", "Squint")
          .addOption("facemask", "Face Mask")
          .addOption("pokerface", "Poker Face")
          .addOption("captainshield", "Captain America Shield")
          .addOption("batman", "Batman")
          .addOption("superman", "Superman")
          .addOption("spiderman", "Spider-Man")
          .addOption("dizzy", "Dizzy Emoji")
          .addOption("vinyl", "Vinyl")
          .setValue(normalizeOrbStyle(this.plugin.settings.orbStyle))
          .onChange(async (value) => {
            const selectedStyle = normalizeOrbStyle(value);
            this.plugin.settings.orbStyle = selectedStyle;
            this.plugin.updateOrbStyles();
            await this.plugin.saveSettings();
          })
      );

    // 2. Audio & Sound Feedback Group
    const audioBody = createGroup(
      t("音效反馈", "Sound feedback"),
      t("设置小球经过轨道刻度和落定时的声音。", "Set the sounds for the orb passing rail marks and settling."),
      false,
    );

    new Setting(audioBody)
      .setName(t("拖动音效", "Drag sound"))
      .setDesc(t("小球经过文件树标记点时播放短促滴答声。", "Play a short tick as the orb passes marks in the file tree."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.soundEnabled).onChange(async (value) => {
          this.plugin.settings.soundEnabled = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(audioBody)
      .setName(t("音效风格", "Sound style"))
      .setDesc(t("选择拖动与落定确认音效。", "Choose the drag and settle sounds."))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("soft", t("Soft tick (经典轻型切音)", "Soft tick"))
          .addOption("scale", t("Marimba Music Box Scale (八音盒音阶)", "Marimba music box scale"))
          .addOption("wooden", t("Crisp Muyu Wooden Block (清脆木鱼)", "Wooden block"))
          .addOption("mechanical", t("Mechanical Blue Switch (机械青轴)", "Mechanical blue switch"))
          .addOption("raindrop", t("Crystal Water Drop (清透水滴)", "Crystal water drop"))
          .addOption("retro8bit", t("Retro 8-Bit Game (8-Bit 像素风)", "Retro 8-bit game"))
          .addOption("watchgear", t("Vintage Watch Gear (名表发条)", "Vintage watch gear"))
          .addOption("bubble", t("Bubble Pop (轻柔气泡)", "Bubble pop"))
          .addOption("matchOrb", t("Match orb (跟随小球造型)", "Match orb"))
          .setValue(normalizeSoundStyle(this.plugin.settings.soundStyle))
          .onChange(async (value) => {
            this.plugin.settings.soundStyle = normalizeSoundStyle(value);
            await this.plugin.saveSettings();
          })
      );

    new Setting(audioBody)
      .setName(t("音高滑动", "Pitch slide"))
      .setDesc(t("沿文件树向下拖动时，音高随之升高。", "Raise the pitch as you drag down the file tree."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.pitchScaleEnabled).onChange(async (value) => {
          this.plugin.settings.pitchScaleEnabled = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(audioBody)
      .setName(t("落定音效", "Settle sound"))
      .setDesc(t("小球落在某个项目上时播放确认音。", "Play a confirmation sound when the orb settles on an item."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.releaseSoundEnabled).onChange(async (value) => {
          this.plugin.settings.releaseSoundEnabled = value;
          await this.plugin.saveSettings();
        })
      );

    // 3. Activity & Heatmap Group
    const activityBody = createGroup(
      t("活动与磁吸", "Activity and magnets"),
      t("显示今日使用轨迹，并为固定或近期常用文件提供磁吸。", "Show today's trail and add magnets for pinned and frequently used files."),
      false,
    );

    new Setting(activityBody)
      .setName(t("今日轨迹", "Today's trail"))
      .setDesc(t("在轨道上用淡点标记今日打开过的文件。", "Mark files opened today with faint dots on the rail."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.todayTrailEnabled).onChange(async (value) => {
          this.plugin.settings.todayTrailEnabled = value;
          await this.plugin.saveSettings();
          this.plugin.scheduleRefresh();
        })
      );

    new Setting(activityBody)
      .setName(t("智能磁吸点", "Smart magnets"))
      .setDesc(t("固定文件优先，其余根据近期使用和打开频率提供轻柔磁吸。", "Pinned files come first; the rest get gentle magnets based on recent use and open frequency."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.frequentMagnetsEnabled).onChange(async (value) => {
          this.plugin.settings.frequentMagnetsEnabled = value;
          await this.plugin.saveSettings();
          this.plugin.scheduleRefresh();
        })
      );

    // 4. Drag & File Tree Interaction Group
    const interactionBody = createGroup(
      t("拖动与文件树", "Drag and file tree"),
      t("设置轨道项目显示、松开行为和文件夹自动展开。", "Set which items the rail shows, what happens on release, and folder auto-expand."),
      false,
    );

    new Setting(interactionBody)
      .setName(t("包含文件夹", "Include folders"))
      .setDesc(t("在动效轨道中同时显示文件夹行。", "Show folder rows on the rail too."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.includeFolders).onChange(async (value) => {
          this.plugin.settings.includeFolders = value;
          await this.plugin.saveSettings();
          this.plugin.scheduleRefresh();
        })
      );

    new Setting(interactionBody)
      .setName(t("树形连接线", "Tree guide lines"))
      .setDesc(t("用连接线标出文件夹层级，轨道作为最外一层。只用于原生文件树，双栏浏览中不显示。", "Mark folder levels with connector lines, with the rail as the outermost level. Native file tree only; not shown in dual-pane browsing."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.treeGuidesEnabled).onChange(async (value) => {
          this.plugin.settings.treeGuidesEnabled = value;
          await this.plugin.saveSettings();
          this.plugin.scheduleRefresh();
        })
      );

    new Setting(interactionBody)
      .setName(t("松开打开项目", "Open item on release"))
      .setDesc(t("松开小球时打开最近的文件，或展开/收起最近的文件夹。", "When you release the orb, open the nearest file or expand/collapse the nearest folder."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.openOnDragRelease).onChange(async (value) => {
          this.plugin.settings.openOnDragRelease = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(interactionBody)
      .setName(t("自动展开文件夹", "Auto-expand folders"))
      .setDesc(t("拖动时小球停留在文件夹上自动展开。", "Expand a folder when the orb rests on it while dragging."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoExpandFoldersOnDrag).onChange(async (value) => {
          this.plugin.settings.autoExpandFoldersOnDrag = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(interactionBody)
      .setName(t("跟随当前文件", "Follow current file"))
      .setDesc(t("切换到另一个文件时，文件树如何显示它的位置。双栏浏览只区分跟随与不跟随，右键菜单里也能开关。", "How the file tree shows the file's location when you switch files. Dual-pane browsing only distinguishes follow or not; you can also toggle it from the context menu."))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("off", t("不自动展开", "Don't expand"))
          .addOption("reveal", t("展开所在文件夹", "Expand its folder"))
          .addOption("focus", t("展开所在文件夹，收起其他", "Expand its folder, collapse others"))
          .setValue(this.plugin.settings.followActiveFile)
          .onChange(async (value) => {
            this.plugin.settings.followActiveFile = value;
            await this.plugin.saveSettings();
          })
      );

    const orderBody = createGroup(
      t("文件排序", "File order"),
      t("拖到两行之间调整顺序，右键可以置顶。", "Drag between two rows to reorder; right-click to pin to the top."),
      false,
    );
    const order = this.plugin.explorerOrder;
    order.sync();
    const orderData = this.plugin.settings.explorerOrder;

    if (order.isFlexplorerEnabled()) {
      orderBody.createDiv({
        cls: "setting-item-description",
        text: t("Flexplorer 还在启用，文件顺序暂由它管理。在「第三方插件」里停用 Flexplorer 后，这里会自动接管，并导入一次它的顺序和置顶。", "Flexplorer is still enabled and manages file order for now. Disable it under Community plugins and this takes over, importing its order and pins once."),
      });
    }

    new Setting(orderBody)
      .setName(t("拖动调整顺序", "Drag to reorder"))
      .setDesc(t("拖到两行之间放下即可调整顺序；拖到文件夹中间仍是移入文件夹。关闭后恢复 Obsidian 默认排序，已保存的顺序会保留。", "Drop between two rows to reorder; dropping onto a folder still moves into it. Turning this off restores Obsidian's default order and keeps the saved order."))
      .addToggle((toggle) =>
        toggle.setValue(orderData.enabled).onChange(async (value) => {
          this.plugin.settings.explorerOrder = normalizeExplorerOrder({ ...this.plugin.settings.explorerOrder, enabled: value });
          order.requestSort();
          await this.plugin.saveSettings();
        })
      );

    new Setting(orderBody)
      .setName(t("新条目位置", "New item position"))
      .setDesc(t("还没排过的新文件和新文件夹放在哪一端。", "Where new files and folders that haven't been ordered go."))
      .addDropdown((dropdown) => dropdown
        .addOption("top", t("最前", "Top"))
        .addOption("bottom", t("最后", "Bottom"))
        .setValue(orderData.newItems)
        .onChange(async (value) => {
          this.plugin.settings.explorerOrder = normalizeExplorerOrder({ ...this.plugin.settings.explorerOrder, newItems: value });
          order.requestSort();
          await this.plugin.saveSettings();
        }));

    const folderCount = Object.keys(orderData.folders).length;
    new Setting(orderBody)
      .setName(t("从 Flexplorer 导入", "Import from Flexplorer"))
      .setDesc(t(`当前保存了 ${folderCount} 个文件夹的顺序、${orderData.pinned.length} 个置顶。导入会用 Flexplorer 的顺序和置顶替换这些。`, `Saved order for ${folderCount} folder(s) and ${orderData.pinned.length} pin(s). Importing replaces them with Flexplorer's order and pins.`))
      .addButton((button) => button
        .setButtonText(t("导入", "Import"))
        .onClick(async () => {
          button.setDisabled(true);
          try {
            await order.importFromFlexplorer();
          } finally {
            this.display();
          }
        }));

    new Setting(containerEl)
      .setName(t("轻量双栏浏览", "Dual-pane browsing"))
      .setDesc(t("左侧浏览文件夹，右侧显示当前目录。也可用文件浏览器顶栏按钮切换。", "Browse folders on the left and show the current folder on the right. You can also toggle it from the file explorer header button."))
      .addToggle(toggle => toggle
        .setValue(Boolean(this.plugin.settings.dualPaneEnabled))
        .onChange(value => this.plugin.setDualPaneEnabled(value)));

    renderAboutCard(
      containerEl,
      "Crisp File Explorer",
      t("用更清晰、更有质感的文件导航，让笔记库浏览轻快而有序。", "Clearer, more refined file navigation that keeps browsing your vault light and orderly.")
    );
  }
}
