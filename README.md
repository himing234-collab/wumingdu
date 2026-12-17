# 无名渡 · 双卷

[在线试玩](https://himing234-collab.github.io/wumingdu/) ｜ [离线包](https://github.com/himing234-collab/wumingdu/releases/tag/dual-v1)

## 当前试玩与宣传预览

- [正篇首章 · 从回雁桥出发](https://himing234-collab.github.io/wumingdu/ten/story.html)
- [满修演武](https://himing234-collab.github.io/wumingdu/ten/arena.html)
- [手机横屏试玩](https://himing234-collab.github.io/wumingdu/ten/mobile.html)
- [三渲二武学篇 · 79.5 秒](https://himing234-collab.github.io/wumingdu/preview.html)：展示三大流派、十大名剑和护身修罗，提供 720P 与 1080P 网页播放。宣传动画与二维实机画面分别展示。

网页从 `docs/` 发布；视频与封面集中在 `docs/media/`。原始高清成片保存在本地制作目录，仓库仅收录适合网页播放的版本。以下为保留的双卷历史版本。

### 原创配乐

《回雁渡》是为十剑降神制作的 60 秒器乐循环曲，古琴、笛、二胡与低鼓均由 `src/audio/compose.py` 合成，没有使用外部音乐或采样。网页文件为 `docs/ten/huiyandu.mp3`（约 0.87 MB）。正篇、满修演武与回雁桥在玩家首次操作后开声；页顶“♫ 配乐”可单独关闭，游戏原有静音与音量设置也会控制它。手机浏览器仍须用户触摸后才允许播放。

- [归名夜 · 墨行](https://himing234-collab.github.io/wumingdu/story/) 保留原版六折主线、三个结局、论剑、六侠、34 件武装。需要 WebGL。进度留在当前浏览器，换网址或设备前先在行囊备份，到新网址选择读入存档。
- [十剑降神](https://himing234-collab.github.io/wumingdu/divine/) 是独立实战版。按 V 选化身试招。WASD 移动，空格闪避，J 五连，K 格挡后接 J 反击，Q 突进，E 蓄力，R 化身十秒，F 满剑意绝技，G 门派技能。3 围攻，4 首领。墨守保留本相。与剧情版进度独立。

## 归档

离线包解压后打开 docs/index.html。src/story 与 src/divine 各自用 Node 22、npm install、npm run build 生成 index.html。前者运行 node story_test.mjs，后者运行 npm test 和 node rig-test.mjs。docs 发布时保留剧情成品，战斗版将本地动效参考链接替换为双卷导航。第三方许可随源码保存，参考视频与个人进度不进入公开包。
