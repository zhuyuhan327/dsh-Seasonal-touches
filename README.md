# 输入框四季天气 · DeepSeek Harness 插件

插件默认开启，并按设备本地月份在输入框上方显示四季动效，同时在输入框本体呈现打字联动效果。

![四季输入框天气与打字联动效果预览](assets/preview-dark-typing.png)

| 月份 | 动效 |
| --- | --- |
| 3–5 月 | 春风樱花瓣与微光花尘；输入框四角枝头含苞，打字时层层绽放成五瓣樱花 |
| 6–8 月 | 斜落夏雨、顶沿水花与涟漪；输入框窗边凝结雨珠，打字微震滑落拭清 |
| 9–11 月 | 枫叶、银杏与秋叶随风滑翔；输入框四角映叶影，打字点亮绕框流金灯晕 |
| 12–2 月 | 多层飞雪、六瓣雪晶与柔和积雪；输入框由雪夜银蓝月色随打字渐暖为小屋炉火微光 |

把鼠标移到输入框附近，右上角会出现「隐藏春花」「隐藏夏雨」「隐藏秋叶」或「隐藏冬雪」。点击后，四季效果都会关闭，退出应用后设置仍会保留。要恢复，打开「设置 → 常规」，在「外观」下方开启「输入框四季天气」。键盘聚焦隐藏按钮时，按钮也会显示。

启用系统的减少动态效果时，插件只绘制静态画面。月份切换会在窗口重新获得焦点时刷新，或在窗口保持打开时于一分钟内刷新。效果由本地时间和 Canvas 绘制。

## 安装

可直接从 [GitHub Releases](https://github.com/zhuyuhan327/dsh-Seasonal-touches/releases) 下载打包好的 `.tgz` 安装包，或参考下方步骤从源码打包。

使用 DeepSeek Harness `0.2.2-rc.5`。先启动桌面应用一次，再从托盘完全退出。用桌面应用自带的 `dsh` 命令安装本地包，然后重新打开应用。

```powershell
dsh plugin --profile desktop add "D:\dsh-weather\dist\dsh-seasonal-touches-0.1.1.tgz"
```

本机的桌面命令位于 `D:\dsh\resources\runtime\cli\bin\dsh.cmd`。若终端找不到 `dsh`，可直接在 PowerShell 运行以下命令。

```powershell
& 'D:\dsh\resources\runtime\cli\bin\dsh.cmd' plugin --profile desktop add 'D:\dsh-weather\dist\dsh-seasonal-touches-0.1.1.tgz'
```

使用 Web 版时，将命令中的 `desktop` 改为 `web`，再启动或重启 `dsh web`。两个 profile 的插件安装独立。

## 从源码打包

```powershell
npm run check
New-Item -ItemType Directory -Force dist | Out-Null
npm pack --pack-destination dist
```

发布包名为 `dsh-seasonal-touches`，插件在 profile 补丁层里的 `id` 与 `name` 同名。插件通过 `conversation.input.overlay` 和 `settings.general.item` 注册动效与设置入口。[Harness 插槽文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/slots.md)

## 开源协议与贡献说明

本项目采用 [MIT License](./LICENSE) 开源。本仓库仅由作者个人维护，不接受外部代码提交（Pull Request）；如需定制或二次开发，欢迎基于 MIT 协议自行 Fork 使用。
