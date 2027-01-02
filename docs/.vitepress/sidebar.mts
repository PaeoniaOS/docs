// SPDX-License-Identifier: Apache-2.0
import type { DefaultTheme } from 'vitepress'

export const enGuideSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. Prepare & Quickstart',
    collapsed: false,
    items: [
      { text: 'Build & Setup Overview', link: '/guide/' },
      { text: 'Quickstart & Workspace', link: '/guide/getting-started' },
      { text: 'CI Builds & Local Compilation', link: '/guide/ci-and-building' }
    ]
  },
  {
    text: '2. Routes & Storage',
    collapsed: false,
    items: [
      { text: 'Route A vs Route B (Local BYOF)', link: '/guide/byof-workflow' },
      { text: 'Storage & super Partitions', link: '/guide/storage-and-partitions' }
    ]
  },
  {
    text: '3. Flashing & Debugging',
    collapsed: false,
    items: [
      { text: 'Flashing & Anti-Brick Guide', link: '/ops/' },
      { text: 'Sideload & Diagnostic Logs', link: '/ops/sideload-and-logs' },
      { text: 'MS_BIND Hot-Mount Debugging', link: '/guide/hotbind-iteration' }
    ]
  },
  {
    text: '4. Troubleshooting & FAQ',
    collapsed: false,
    items: [
      { text: 'Known Limitations Summary', link: '/ops/known-issues' },
      { text: 'Troubleshooting, Known Issues & FAQ', link: '/guide/faq' }
    ]
  }
]

export const enPortingSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. Porting Overview',
    collapsed: false,
    items: [
      { text: 'Port a Device (Overview & Roadmap)', link: '/porting/' },
      { text: '2+2 Code Sync & Placement Guide', link: '/porting/sync-guide' },
      { text: 'Stage 0 to Stage 4 Workflow', link: '/porting/stages' }
    ]
  },
  {
    text: '2. Describe Hardware',
    collapsed: false,
    items: [
      { text: 'Device Manifest Schema (device.yaml)', link: '/porting/manifest-schema' }
    ]
  },
  {
    text: '3. Adapt Subsystems & Chapters',
    collapsed: false,
    items: [
      { text: 'Cross-Device Subsystem Porting', link: '/porting/subsystems' },
      { text: 'Ch.00: Route Selection & Anti-Brick', link: '/porting/recon-and-baseline' },
      { text: 'Ch.01: Kernel, GKI/KMI & OHOS Drivers', link: '/porting/kernel-and-abi' },
      { text: 'Ch.02: UART-Less Logs & Stage-1 Bring-Up', link: '/porting/early-bringup-stage1' },
      { text: 'Ch.03: Storage, super & First Desktop', link: '/porting/storage-and-first-boot' },
      { text: 'Ch.04: Display VDI & Graphics Stack', link: '/porting/display-and-graphics' },
      { text: 'Ch.05: Bionic Sidecar & Peripheral HALs', link: '/porting/sidecar-and-hals' },
      { text: 'Ch.06: Userspace .para & Donor Config', link: '/porting/userspace-params' },
      { text: 'Ch.07: Day-0 SELinux Enforcing & Security', link: '/porting/selinux-and-security' },
      { text: 'Ch.08: Recovery, A/B Anti-Brick & Release', link: '/porting/recovery-and-release' },
      { text: 'Ch.09: Decoupling, Tests & Graduation', link: '/porting/testing-and-graduation' },
      { text: 'App.A: Cross-Silicon Delta Matrix', link: '/porting/silicon-delta-matrix' },
      { text: 'App.B: Boot & Runtime Diagnostic Tree', link: '/porting/troubleshooting-tree' }
    ]
  }
]

export const enDevicesSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Device Catalog',
    collapsed: false,
    items: [
      { text: 'Supported & Incubating Devices', link: '/devices/' }
    ]
  },
  {
    text: 'Maintained Hardware',
    collapsed: false,
    items: [
      { text: 'Xiaomi 15S Pro (dijun)', link: '/devices/xiaomi-dijun' },
      { text: 'Huawei Qingyun L420x', link: '/devices/huawei-qingyun-l420x' }
    ]
  }
]

export const enReferenceSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Reference Hub',
    items: [
      { text: 'Task & File Lookup Index', link: '/reference/' }
    ]
  },
  {
    text: 'Contracts & Ledgers',
    collapsed: true,
    items: [
      { text: 'Cross-Repo ABI Contracts', link: '/reference/contracts' },
      { text: 'Negative Results Ledger', link: '/reference/negative-results' }
    ]
  },
  {
    text: 'Core Concepts',
    collapsed: true,
    items: [
      { text: 'Architecture Overview', link: '/reference/concepts/overview' },
      { text: 'Boot Chain & Storage', link: '/reference/concepts/boot-and-storage' },
      { text: 'Graphics Bridge & Sidecar', link: '/reference/concepts/graphics-and-sidecar' },
      { text: 'Security, SELinux & Standby', link: '/reference/concepts/security-and-power' },
      { text: 'Recovery & Plugin Isolation', link: '/reference/concepts/recovery-and-plugins' },
      { text: 'Open-Silicon K/U/F Tracks', link: '/reference/concepts/open-silicon-tracks' }
    ]
  },
  {
    text: 'Tools & SDK',
    collapsed: true,
    items: [
      { text: 'Core Runtime (PaeoniaOS/core)', link: '/tools/core' },
      { text: 'Builder CLI & fs-tools', link: '/tools/builder' },
      { text: 'GKI 6.x Verification SDK', link: '/tools/gki-sdk' },
      { text: 'PaeoniaOS Recovery', link: '/tools/recovery' },
      { text: 'Optional Plugins (PaeoniaOS/plugin)', link: '/tools/plugins' }
    ]
  },
  {
    text: 'Upstream & Community',
    collapsed: true,
    items: [
      { text: 'Upstream References (52 Links)', link: '/community/references' },
      { text: 'Acknowledgements & Channels', link: '/community/acknowledgements' },
      { text: 'Contributing, DCO & Sync Policy', link: '/community/contributing' },
      { text: 'Engineering Roadmap', link: '/community/roadmap' },
      { text: 'Changelog & Releases', link: '/community/changelog' }
    ]
  },
  {
    text: 'Compliance & Legal',
    collapsed: true,
    items: [
      { text: 'Compliance & BYOF Policy', link: '/legal/compliance' }
    ]
  }
]

export const zhGuideSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. 环境与入门',
    collapsed: false,
    items: [
      { text: '构建与上手总览', link: '/zh/guide/' },
      { text: '快速开始与工作区', link: '/zh/guide/getting-started' },
      { text: 'CI 自编译与本地构建', link: '/zh/guide/ci-and-building' }
    ]
  },
  {
    text: '2. 路线 A/B 与存储',
    collapsed: false,
    items: [
      { text: '路线 A 与路线 B（本地 BYOF）', link: '/zh/guide/byof-workflow' },
      { text: '存储布局与 super 分区', link: '/zh/guide/storage-and-partitions' }
    ]
  },
  {
    text: '3. 刷写与热挂载调试',
    collapsed: false,
    items: [
      { text: '通用刷机与防砖指南', link: '/zh/ops/' },
      { text: '应用侧载与诊断日志', link: '/zh/ops/sideload-and-logs' },
      { text: 'MS_BIND 热挂载调试', link: '/zh/guide/hotbind-iteration' }
    ]
  },
  {
    text: '4. 常见问题与排障',
    collapsed: false,
    items: [
      { text: '公开已知限制摘要', link: '/zh/ops/known-issues' },
      { text: '常见问题、已知限制与排障', link: '/zh/guide/faq' }
    ]
  }
]

export const zhPortingSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. 移植总览与准备',
    collapsed: false,
    items: [
      { text: '移植新设备（总览与路线）', link: '/zh/porting/' },
      { text: '2+2 代码同步落位一页纸指南', link: '/zh/porting/sync-guide' },
      { text: 'Stage 0 至 Stage 4 移植流程', link: '/zh/porting/stages' }
    ]
  },
  {
    text: '2. 描述硬件清单',
    collapsed: false,
    items: [
      { text: '设备清单规范（device.yaml）', link: '/zh/porting/manifest-schema' }
    ]
  },
  {
    text: '3. 跨机型子系统与章节',
    collapsed: false,
    items: [
      { text: '子系统移植入口', link: '/zh/porting/subsystems' },
      { text: 'Ch.00 路线选型与防砖基线', link: '/zh/porting/recon-and-baseline' },
      { text: 'Ch.01 内核移植、GKI/KMI 与 OHOS 子系统', link: '/zh/porting/kernel-and-abi' },
      { text: 'Ch.02 无串口观测与 Stage-1 早期引导', link: '/zh/porting/early-bringup-stage1' },
      { text: 'Ch.03 存储、super 打包与首启桌面', link: '/zh/porting/storage-and-first-boot' },
      { text: 'Ch.04 显示 VDI 与图形栈', link: '/zh/porting/display-and-graphics' },
      { text: 'Ch.05 Bionic Sidecar 与外设 HAL', link: '/zh/porting/sidecar-and-hals' },
      { text: 'Ch.06 用户态 .para 与供体配置', link: '/zh/porting/userspace-params' },
      { text: 'Ch.07 SELinux 首启 Enforcing 与安全', link: '/zh/porting/selinux-and-security' },
      { text: 'Ch.08 图形 Recovery、双槽防砖与发布', link: '/zh/porting/recovery-and-release' },
      { text: 'Ch.09 工程解耦、自动化验收与毕业准入', link: '/zh/porting/testing-and-graduation' },
      { text: 'App.A 跨芯片平台差异速查矩阵', link: '/zh/porting/silicon-delta-matrix' },
      { text: 'App.B 启动与运行期故障诊断树', link: '/zh/porting/troubleshooting-tree' }
    ]
  }
]

export const zhDevicesSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '设备目录',
    collapsed: false,
    items: [
      { text: '已支持与孵化设备总览', link: '/zh/devices/' }
    ]
  },
  {
    text: '主力实机维护',
    collapsed: false,
    items: [
      { text: '小米 15S Pro（dijun）', link: '/zh/devices/xiaomi-dijun' },
      { text: '华为擎云 L420x', link: '/zh/devices/huawei-qingyun-l420x' }
    ]
  }
]

export const zhReferenceSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '参考枢纽',
    items: [
      { text: '改动、源码与验收反查表', link: '/zh/reference/' }
    ]
  },
  {
    text: '跨仓契约与台账',
    collapsed: true,
    items: [
      { text: '跨仓 ABI 契约', link: '/zh/reference/contracts' },
      { text: '负结果台账（已排除路径）', link: '/zh/reference/negative-results' }
    ]
  },
  {
    text: '核心原理',
    collapsed: true,
    items: [
      { text: '架构总览与仓拓扑', link: '/zh/reference/concepts/overview' },
      { text: '启动链与存储架构', link: '/zh/reference/concepts/boot-and-storage' },
      { text: '图形桥接与 Bionic Sidecar', link: '/zh/reference/concepts/graphics-and-sidecar' },
      { text: '安全模型、SELinux 与待机', link: '/zh/reference/concepts/security-and-power' },
      { text: '恢复环境与插件隔离', link: '/zh/reference/concepts/recovery-and-plugins' },
      { text: '芯片级纯开源 K/U/F 替代轨', link: '/zh/reference/concepts/open-silicon-tracks' }
    ]
  },
  {
    text: '工具链与 SDK',
    collapsed: true,
    items: [
      { text: '核心运行时（PaeoniaOS/core）', link: '/zh/tools/core' },
      { text: 'Builder 工具链与 fs-tools', link: '/zh/tools/builder' },
      { text: 'GKI 6.x 内核验证工具包', link: '/zh/tools/gki-sdk' },
      { text: '图形恢复环境（PaeoniaOS Recovery）', link: '/zh/tools/recovery' },
      { text: '可选扩展插件（PaeoniaOS/plugin）', link: '/zh/tools/plugins' }
    ]
  },
  {
    text: '上游参考与社区',
    collapsed: true,
    items: [
      { text: '公共上游参考资料（52 条实链）', link: '/zh/community/references' },
      { text: '开源致谢与社区渠道', link: '/zh/community/acknowledgements' },
      { text: '参与贡献、DCO 与联动规范', link: '/zh/community/contributing' },
      { text: '公开工程路线图', link: '/zh/community/roadmap' },
      { text: '版本演进与更新日志', link: '/zh/community/changelog' }
    ]
  },
  {
    text: '开源合规',
    collapsed: true,
    items: [
      { text: '开源合规与 BYOF 政策', link: '/zh/legal/compliance' }
    ]
  }
]
