---
title: 构建与上手总览
description: 从工作区初始化、路线 A/B 与存储规划，到安全刷写、热挂载调试与常见问题排障的四阶段上手路径。
---

# 构建与上手总览

按以下四个阶段准备 Linux 宿主机、选择构建路线与分区布局、执行安全刷写并定位故障。项目定位与零闭源规则统一归口于 [开源合规与 BYOF 政策](/zh/legal/compliance)。

## 阅读顺序

| 阶段 | 目标 | 页面 |
| :--- | :--- | :--- |
| 1. 环境与入门 | 拉取 `./paeonia` 工作区并核验宿主工具 | [快速开始与工作区](/zh/guide/getting-started) |
| 1. CI 与本地 | 厘清 GitHub Actions CI 与本机合成边界 | [CI 自编译与本地构建](/zh/guide/ci-and-building) |
| 2. 构建路线 | 对比路线 A（纯开源）与路线 B（本地 BYOF） | [路线 A 与路线 B](/zh/guide/byof-workflow) |
| 2. 存储分区 | 规划 A/B 启动分区与 `super` 动态几何 | [存储布局与 super 分区](/zh/guide/storage-and-partitions) |
| 3. 刷写防砖 | 先小分区后 `super` 与重启刷盘屏障 | [通用刷机与防砖指南](/zh/ops/) |
| 3. 侧载日志 | 本地自签名侧载与 `hilog` / `dmesg` 脱敏 | [应用侧载与诊断日志](/zh/ops/sideload-and-logs) |
| 3. 热挂载调试 | 单文件 `MS_BIND` 热替换，免重打 `super` | [MS_BIND 热挂载调试](/zh/guide/hotbind-iteration) |
| 4. 故障排障 | 查询启动、ABI、刷机与机型已知限制 | [常见问题与排障](/zh/guide/faq) |

## 下一步

- 适配新机型或新芯片平台：前往 [移植设备](/zh/porting/)。
- 查看 11 个芯片平台与 15 台设备进展：前往 [设备支持](/zh/devices/)。
- 按改动目标反查源码路径与验收命令：前往 [技术参考](/zh/reference/)。
