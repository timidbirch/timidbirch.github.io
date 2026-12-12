---
title: 消失的 352GB
description: 一台 1TB 的 MacBook 只剩 16GiB，系统数据却超过 500GB。沿着文件系统一层层找下去，最后发现是 ToDesk 留下的近四十万个崩溃文件。
pubDate: 2026-12-12
category: 技术与 AI
tags:
  - macOS
  - 磁盘空间
  - 故障排查
  - 软件工程
language: zh
draft: false
---

最近几个月，这台 1TB 的 MacBook 可用空间一直在掉。

平时开着 Codex、OpenCode，跑 Docker、构建、训练模型，硬盘被吃掉一些不算意外，所以一直没太管。直到今天打开 macOS 的存储空间管理，才发现「系统数据」这一项已经超过 500GB，整台机器只剩 16GiB 可用。

第一反应是 AI。

存储开始变紧的时间，恰好和我高频使用 AI 编程工具的时间重合。会话记录、上下文、终端输出、依赖缓存，还有 Agent 跑任务时留下的临时文件，听起来完全能把一块硬盘塞满。

这个猜测很合理。但不对。

## 500GB 的「系统数据」

macOS 把大量没法归类的文件都塞进「系统数据」：缓存、日志、应用支持文件、虚拟机、开发环境、临时文件。它只告诉你空间被占了，不告诉你是谁占的。

与其继续猜，不如直接从文件系统看。先扫一遍 Data 卷：

```bash
sudo du -x -h -d 1 /System/Volumes/Data 2>/dev/null | sort -hr
```

| 目录 | 占用空间 |
|---|---:|
| /Library | 360G |
| /Users | 338G |
| /Applications | 83G |
| /opt | 17G |
| /System | 15G |
| /usr | 9.7G |
| /private | 9.1G |

系统级的 `/Library` 占了 360G，比整个个人目录还大。这个数字值得单独看，但在那之前，我还是想先验证一下关于 AI 的猜测。

## 先给 AI 工具做一次审计

```bash
du -h -d 1 ~/.codex 2>/dev/null | sort -hr
du -h -d 1 ~/.local/share/opencode 2>/dev/null | sort -hr
```

顺手也查了开发项目、Docker、应用数据和 Time Machine 本地快照。

| 工具或目录 | 占用空间 |
|---|---:|
| Codex | 5G |
| Codex 历史会话 | 2.3G（包含在上项中） |
| OpenCode | 713M |
| Antigravity Cockpit | 3.5G |
| Docker | 24G |
| 开发项目 | 123G |
| 开发工具缓存 `~/.cache` | 7.4G |
| Time Machine 本地快照 | 未发现 |

结果比预想的好很多。

AI 工具攒了大量对话和开发记录，但 Codex 和 OpenCode 本身占的空间并不夸张。开发项目确实最大，123G，主要是几个大型应用和机器学习项目，这部分还有优化空间，但和我的使用情况基本对得上。

这些数字加起来，解释不了那 500GB。于是注意力又回到 `/Library`。

## 一个意料之外的名字

macOS 里，`/Library` 和 `~/Library` 是两个不同的地方。前者放系统级的应用支持文件，后者放当前用户的数据。我之前一直在看个人目录，把系统级这块忽略了。

继续往下拆：

```bash
sudo du -x -h -d 1 /Library 2>/dev/null | sort -hr
```

```text
360G    /Library
355G    /Library/Application Support
2.2G    /Library/Frameworks
1.3G    /Library/Developer
```

几乎全部异常都集中在 `Application Support` 里。再进一层：

```bash
sudo du -x -h -d 1 "/Library/Application Support" 2>/dev/null | sort -hr
```

```text
355G    /Library/Application Support
352G    /Library/Application Support/Todesk
```

ToDesk。

一个远程控制软件，占了 352GiB。看到这个数字时，我一度怀疑是 `du` 统计错了。它既不是大型游戏，也没有理由在本地保存几百 GB 的业务数据。

答案在下一层：

```bash
sudo du -x -h -d 1 "/Library/Application Support/Todesk" 2>/dev/null | sort -hr
```

```text
352G    /Library/Application Support/Todesk/dumps
352G    /Library/Application Support/Todesk
1.9M    /Library/Application Support/Todesk/ToDeskUninstaller.app
```

整个 352GiB，几乎都来自一个叫 `dumps` 的文件夹。

## 近四十万个崩溃文件

`dumps` 是存崩溃转储的地方。程序异常时，系统会把一部分运行状态写进 `.dmp` 文件，方便开发者定位问题。

这本身没问题。问题在于，如果一个程序持续异常，历史文件又没人清理，诊断机制自己就会变成故障源。

先看最近生成的文件：

```bash
sudo ls -lht "/Library/Application Support/Todesk/dumps" | head -20
```

最新的文件大小都在 916KiB 到 938KiB 之间，全是 `.dmp`。更离谱的是，我排查的这几分钟里，新文件还在不断冒出来，时间戳显示刚刚又生成了近二十个。

再数一下数量：

```bash
sudo find "/Library/Application Support/Todesk/dumps" -type f | wc -l
```

```text
399952
```

399,952 个文件。

单个不到 1MiB，攒在一起就是 350 多 GiB。

按当时观察到的生成速度粗略估算，如果一直这样，一天能产生约 6GiB，一个月接近 200GiB。当然，这不代表它过去一年都是这个速度，只能说明此刻的异常还在持续。

再看后台进程：

```bash
pgrep -ifl todesk
```

ToDesk 的后台服务、音频驱动和崩溃报告程序都还在。比较可能的情况是，某个组件反复崩溃，不断写转储，而旧文件从来没有被清理。具体是哪个组件的问题，要再分析才能确定。

整个过程都在后台发生，没有提示，我几乎一无所知。

## 清理

确认这些只是不再需要的崩溃转储之后，清理本身反而很简单：

```bash
sudo find "/Library/Application Support/Todesk/dumps" -type f -name '*.dmp' -delete
```

这条命令只删除指定目录下的 `.dmp` 文件，不碰个人文件、开发项目，也不碰 AI 的历史会话。如果要复现，建议先停掉相关后台服务，确认文件确实不需要，必要时留一两个样本用于诊断。

近四十万个文件，最后全部清掉了。

```bash
df -h /System/Volumes/Data
```

| 指标 | 清理前 | 清理后 |
|---|---:|---:|
| 已用空间 | 880 GiB | 528 GiB |
| 可用空间 | 16 GiB | 368 GiB |
| 磁盘使用率 | 99% | 59% |
| 崩溃转储文件数量 | 399,952 | 0 |
| 崩溃转储占用 | 352 GiB | 0 B |

没有重装系统，没有删开发环境，没有清 AI 历史，也没有迁移照片。只是删掉了一个软件自己产生的异常文件，就找回了 352GiB。

事情到这里还没完全结束。我试着用 ToDesk 自带的卸载程序把它卸掉，弹出一句：

```text
ToDesk is not deleted
```

文件是清掉了，但怎么让那个反复崩溃的后台服务彻底停下来，是另一件事。

## 一次错误的归因

回头看，这次经历里最有意思的不是找回了多少空间，而是我最初的判断。

开始高频使用 AI 工具之后，磁盘消耗确实加快了，所以我很自然地把两件事连在一起。AI Agent 会产生大量数据，会自动装依赖，会反复执行任务，这些都是真的。正因如此，那个猜测才显得特别合理。

但一个合理的解释，不等于正确的解释。

如果我当时没有继续往下查，而是照着最初的判断去清理 Codex 会话、删依赖，甚至重装开发环境，真正的问题不会消失，还会丢掉很多有用的历史记录。

时间上的相关性，不能直接证明因果。这句话在统计和数据里听过无数次，真落到自己身上，还是会犯同样的错。

## 软件会老

这次也让我重新想到一个平时容易忽略的问题：软件的资源管理。

做一个功能时，我们通常关心它能不能跑、能不能满足需求、交互顺不顺畅、性能够不够好。但一个软件跑了一天、一周、一年之后是什么样子？

日志会不会无限增长，缓存有没有过期机制，异常进程会不会陷入无限重启，临时文件什么时候删，卸载时后台服务会不会一起清掉。这些问题在开发阶段都不显眼，却决定了软件长期运行的可靠性。

一个崩溃文件不到 1MiB，看起来微不足道。四十万个不到 1MiB 的文件，足以让一台 1TB 的电脑只剩 16GiB。

对自己在写的几个系统，这几件事该认真补上了：日志轮转和保留期限、缓存生命周期、临时文件清理、异常重试的上限和退避、磁盘占用监控，以及一个能真正把后台服务停干净的卸载流程。

软件工程不只是让程序成功跑起来，也包括让它长期稳定地跑，以及在出问题时，别给用户添更大的麻烦。

最后说回这次排查本身。没有用什么复杂的工具，也没有装磁盘清理软件，靠的就是 `du`、`df`、`find`、`pgrep`，加上不断缩小范围的笨办法。这些命令看起来平平无奇，真遇到问题时，比一个漂亮的存储管理界面可靠得多。

整个过程里 AI 也确实帮了忙：从提出可能的原因，到根据终端输出调整判断，再到定位到具体的目录。有点讽刺的是，我一开始怀疑它是元凶，最后是它陪我把问题找了出来。

至于那消失的 352GB，算是回来了。
