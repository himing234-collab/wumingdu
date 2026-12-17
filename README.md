# 无名渡 · 双卷

[在线试玩](https://himing234-collab.github.io/wumingdu/) ｜ [离线包](https://github.com/himing234-collab/wumingdu/releases/tag/dual-v1)

## 当前试玩与宣传预览

- [正篇首章 · 从回雁桥出发](https://himing234-collab.github.io/wumingdu/ten/story.html)
- [满修演武](https://himing234-collab.github.io/wumingdu/ten/arena.html)
- [手机横屏试玩](https://himing234-collab.github.io/wumingdu/ten/mobile.html)
- [三渲二武学篇 · 79.5 秒](https://himing234-collab.github.io/wumingdu/preview.html)：展示三大流派、十大名剑和护身修罗，提供 720P 与 1080P 网页播放。宣传动画与二维实机画面分别展示。

网页从 `docs/` 发布；视频与封面集中在 `docs/media/`。原始高清成片保存在本地制作目录，仓库仅收录适合网页播放的版本。以下为保留的双卷历史版本。

### 原创配乐

当前配乐复用《墨境 0.1 竹林遭遇》的《茉莉花》1804 年刊谱改编，保留原项目琴笛音色与编曲。来源曲谱：John Barrow, Travels in China (1804), p.316。原项目代码保存在 src/audio/bamboo-source.js，网页通过 bgm.js 实时合成。原《回雁渡》已停用。

- [归名夜 · 墨行](https://himing234-collab.github.io/wumingdu/story/) 保留原版六折主线、三个结局、论剑、六侠、34 件武装。需要 WebGL。进度留在当前浏览器，换网址或设备前先在行囊备份，到新网址选择读入存档。
- [十剑降神](https://himing234-collab.github.io/wumingdu/divine/) 是独立实战版。按 V 选化身试招。WASD 移动，空格闪避，J 五连，K 格挡后接 J 反击，Q 突进，E 蓄力，R 化身十秒，F 满剑意绝技，G 门派技能。3 围攻，4 首领。墨守保留本相。与剧情版进度独立。

## 归档

离线包解压后打开 docs/index.html。src/story 与 src/divine 各自用 Node 22、npm install、npm run build 生成 index.html。前者运行 node story_test.mjs，后者运行 npm test 和 node rig-test.mjs。docs 发布时保留剧情成品，战斗版将本地动效参考链接替换为双卷导航。第三方许可随源码保存，参考视频与个人进度不进入公开包。
