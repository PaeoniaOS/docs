import { defineConfig } from 'vitepress'
import { tokenizeBilingual } from './searchTokenizer'

const siteBase = process.env.VITEPRESS_BASE || '/docs/'

export default defineConfig({
  base: siteBase,
  title: 'PaeoniaOS',
  description: 'Porting HarmonyOS & OpenHarmony to non-native hardware (not a standalone OS)',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://paeoniaos.github.io/docs/'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${siteBase}logo.svg` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '64x64', href: `${siteBase}favicon.png` }],
    ['meta', { name: 'theme-color', content: '#D62846' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'PaeoniaOS Documentation' }],
    ['meta', { property: 'og:title', content: 'PaeoniaOS Documentation Portal' }],
    ['meta', { property: 'og:description', content: 'Porting HarmonyOS & OpenHarmony to non-native hardware (not a standalone operating system; open-source BSP, verification, recovery & tooling across 20 public repos, zero proprietary binaries)' }],
    ['meta', { property: 'og:url', content: 'https://paeoniaos.github.io/docs/' }],
    ['meta', { property: 'og:image', content: 'https://paeoniaos.github.io/docs/og-card.png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'PaeoniaOS Documentation Portal' }],
    ['meta', { name: 'twitter:description', content: 'Porting HarmonyOS & OpenHarmony to non-native hardware (not a standalone OS: open-source BSP, GKI 6.x verification, graphical recovery & tooling)' }],
    ['meta', { name: 'twitter:image', content: 'https://paeoniaos.github.io/docs/og-card.png' }]
  ],

  markdown: {
    config(md) {
      const origTableOpen =
        md.renderer.rules.table_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      const origTableClose =
        md.renderer.rules.table_close ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.table_open = (tokens, idx, options, env, self) =>
        `<div class="paeonia-table-wrap">${origTableOpen(tokens, idx, options, env, self)}`
      md.renderer.rules.table_close = (tokens, idx, options, env, self) =>
        `${origTableClose(tokens, idx, options, env, self)}</div>`
    }
  },

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      title: 'PaeoniaOS',
      description: 'Porting HarmonyOS & OpenHarmony to non-native hardware (not a standalone OS)',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/getting-started', activeMatch: '^/guide/' },
          { text: 'Architecture', link: '/architecture/overview', activeMatch: '^/architecture/' },
          { text: 'Devices', link: '/devices/', activeMatch: '^/devices/' },
          { text: 'Tools', link: '/tools/core', activeMatch: '^/tools/' },
          {
            text: 'Community',
            activeMatch: '^/(legal|community)/',
            items: [
              { text: 'Compliance & BYOF Policy', link: '/legal/compliance' },
              { text: 'Changelog (v0.2.0 / 2026-12)', link: '/community/changelog' },
              { text: 'Engineering Roadmap', link: '/community/roadmap' },
              { text: 'Contributing & DCO', link: '/community/contributing' },
              { text: 'Troubleshooting & FAQ', link: '/community/faq' },
              { text: 'Community & Acknowledgements', link: '/community/acknowledgements' },
              { text: 'PaeoniaOS-Devices Org', link: 'https://github.com/PaeoniaOS-Devices' }
            ]
          },
          {
            text: 'v0.2.0 / 2026-12',
            items: [
              { text: 'Changelog (v0.2.0 / 2026-12)', link: '/community/changelog' },
              { text: 'Engineering Roadmap', link: '/community/roadmap' },
              { text: 'Core Releases', link: 'https://github.com/PaeoniaOS/core/releases' }
            ]
          }
        ],
        outline: {
          level: [2, 3],
          label: 'On this page'
        },
        editLink: {
          pattern: 'https://github.com/PaeoniaOS/docs/edit/main/docs/:path',
          text: 'Edit this page on GitHub'
        },
        sidebar: [
          {
            text: 'Getting Started & Porting',
            collapsed: false,
            items: [
              { text: 'Quickstart & Repo Map', link: '/guide/getting-started' },
              { text: 'Storage & super Partitions', link: '/guide/storage-and-partitions' },
              { text: 'Device Porting Guide (Stage 0-4)', link: '/guide/porting-guide' },
              { text: 'Approach A vs Approach B (BYOF)', link: '/guide/byof-workflow' },
              { text: 'Inner-Loop Hotbind Testing', link: '/guide/hotbind-iteration' }
            ]
          },
          {
            text: 'Architecture',
            collapsed: false,
            items: [
              { text: 'Architecture Overview', link: '/architecture/overview' },
              { text: 'Boot Chain & Storage', link: '/architecture/boot-and-storage' },
              { text: 'Graphics Bridge & Sidecar', link: '/architecture/graphics-and-sidecar' },
              { text: 'Security, SELinux & Standby', link: '/architecture/security-and-power' },
              { text: 'Recovery & Plugin Isolation', link: '/architecture/recovery-and-plugins' },
              { text: 'Open-Silicon K/U/F Tracks', link: '/architecture/open-silicon-tracks' }
            ]
          },
          {
            text: 'Supported Devices',
            collapsed: false,
            items: [
              { text: 'Device Support Matrix', link: '/devices/' },
              { text: 'Xiaomi 15S Pro (dijun)', link: '/devices/xiaomi-dijun' },
              { text: 'Huawei Qingyun L420x', link: '/devices/huawei-qingyun-l420x' },
              { text: 'Device Manifest Schema', link: '/devices/manifest-schema' }
            ]
          },
          {
            text: 'Tools, SDK & Recovery',
            collapsed: false,
            items: [
              { text: 'Core Runtime (PaeoniaOS/core)', link: '/tools/core' },
              { text: 'Builder CLI & fs-tools (paeonia-builder)', link: '/tools/builder' },
              { text: 'GKI 6.x Verification SDK', link: '/tools/gki-sdk' },
              { text: 'PaeoniaOS Graphical Recovery', link: '/tools/recovery' },
              { text: 'UnioDeck Device Platform', link: '/tools/uniodeck' },
              { text: 'Optional Plugins (PaeoniaOS/plugin)', link: '/tools/plugins' }
            ]
          },
          {
            text: 'Compliance & Community',
            collapsed: false,
            items: [
              { text: 'Compliance & BYOF Policy', link: '/legal/compliance' },
              { text: 'Changelog (v0.2.0 / 2026-12)', link: '/community/changelog' },
              { text: 'Engineering Roadmap', link: '/community/roadmap' },
              { text: 'Contributing, DCO & Governance', link: '/community/contributing' },
              { text: 'Troubleshooting & FAQ', link: '/community/faq' },
              { text: 'Community & Acknowledgements', link: '/community/acknowledgements' }
            ]
          }
        ],
        footer: {
          message: 'Not a standalone operating system. Independent open-source project porting HarmonyOS & OpenHarmony to non-native hardware (CC-BY-4.0). Not affiliated with Huawei, HiSilicon, OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, or Arm.',
          copyright: 'Copyright (c) 2026 PaeoniaOS Contributors'
        }
      }
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'PaeoniaOS',
      description: '并非独立操作系统：将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目',
      themeConfig: {
        nav: [
          { text: '入门与移植', link: '/zh/guide/getting-started', activeMatch: '^/zh/guide/' },
          { text: '系统架构', link: '/zh/architecture/overview', activeMatch: '^/zh/architecture/' },
          { text: '设备矩阵', link: '/zh/devices/', activeMatch: '^/zh/devices/' },
          { text: '工具与恢复', link: '/zh/tools/core', activeMatch: '^/zh/tools/' },
          {
            text: '社区与合规',
            activeMatch: '^/zh/(legal|community)/',
            items: [
              { text: '开源合规与 BYOF 政策', link: '/zh/legal/compliance' },
              { text: '版本演进与更新日志', link: '/zh/community/changelog' },
              { text: '公开工程路线图', link: '/zh/community/roadmap' },
              { text: '参与贡献与 DCO 治理', link: '/zh/community/contributing' },
              { text: '常见问题与排障参考', link: '/zh/community/faq' },
              { text: '社区渠道与开源致谢', link: '/zh/community/acknowledgements' },
              { text: '设备移植组织', link: 'https://github.com/PaeoniaOS-Devices' }
            ]
          },
          {
            text: 'v0.2.0 / 2026-12',
            items: [
              { text: '版本演进（2026-12 / v0.2.0）', link: '/zh/community/changelog' },
              { text: '公开工程路线图', link: '/zh/community/roadmap' },
              { text: 'Core Releases 发布页', link: 'https://github.com/PaeoniaOS/core/releases' }
            ]
          }
        ],
        outline: {
          level: [2, 3],
          label: '本页目录'
        },
        lastUpdated: {
          text: '最后更新于'
        },
        docFooter: {
          prev: '上一页',
          next: '下一页'
        },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '文档导航',
        darkModeSwitchLabel: '外观主题',
        lightModeSwitchTitle: '切换至浅色模式',
        darkModeSwitchTitle: '切换至深色模式',
        langMenuLabel: '切换语言',
        editLink: {
          pattern: 'https://github.com/PaeoniaOS/docs/edit/main/docs/:path',
          text: '在 GitHub 上编辑此页'
        },
        sidebar: [
          {
            text: '入门与移植指南',
            collapsed: false,
            items: [
              { text: '快速开始与仓库总览', link: '/zh/guide/getting-started' },
              { text: '存储布局与 super 分区编排', link: '/zh/guide/storage-and-partitions' },
              { text: '设备移植指南（Stage 0-4）', link: '/zh/guide/porting-guide' },
              { text: '方式 A 与方式 B（BYOF）工作流', link: '/zh/guide/byof-workflow' },
              { text: '单文件热挂载调试（MS_BIND）', link: '/zh/guide/hotbind-iteration' }
            ]
          },
          {
            text: '系统架构详解',
            collapsed: false,
            items: [
              { text: '系统架构总览', link: '/zh/architecture/overview' },
              { text: '启动链、动态分区与存储', link: '/zh/architecture/boot-and-storage' },
              { text: '双引擎图形桥接与 Sidecar', link: '/zh/architecture/graphics-and-sidecar' },
              { text: '安全模型、SELinux 与低功耗', link: '/zh/architecture/security-and-power' },
              { text: '跨芯片恢复与插件隔离', link: '/zh/architecture/recovery-and-plugins' },
              { text: '芯片级纯开源 K/U/F 替代轨', link: '/zh/architecture/open-silicon-tracks' }
            ]
          },
          {
            text: '设备支持矩阵',
            collapsed: false,
            items: [
              { text: '活跃设备支持矩阵', link: '/zh/devices/' },
              { text: '小米 15S Pro（dijun）', link: '/zh/devices/xiaomi-dijun' },
              { text: '华为擎云 L420x（PC）', link: '/zh/devices/huawei-qingyun-l420x' },
              { text: '设备清单规范（device.yaml）', link: '/zh/devices/manifest-schema' }
            ]
          },
          {
            text: '工具链、SDK 与恢复环境',
            collapsed: false,
            items: [
              { text: '核心运行态（PaeoniaOS/core）', link: '/zh/tools/core' },
              { text: 'Builder 工具链与 fs-tools', link: '/zh/tools/builder' },
              { text: 'GKI 6.x 内核验证工具包', link: '/zh/tools/gki-sdk' },
              { text: 'PaeoniaOS 跨芯片图形恢复', link: '/zh/tools/recovery' },
              { text: 'UnioDeck 真机测试平台', link: '/zh/tools/uniodeck' },
              { text: '可选扩展插件（PaeoniaOS/plugin）', link: '/zh/tools/plugins' }
            ]
          },
          {
            text: '开源合规与社区治理',
            collapsed: false,
            items: [
              { text: '开源合规与 BYOF 政策', link: '/zh/legal/compliance' },
              { text: '版本演进与更新日志', link: '/zh/community/changelog' },
              { text: '公开工程路线图', link: '/zh/community/roadmap' },
              { text: '参与贡献、DCO 与治理', link: '/zh/community/contributing' },
              { text: '常见问题与排障参考', link: '/zh/community/faq' },
              { text: '社区渠道与开源致谢', link: '/zh/community/acknowledgements' }
            ]
          }
        ],
        footer: {
          message: '并非独立操作系统，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的独立开源项目（CC-BY-4.0），与华为、海思、开放原子开源基金会、小米、高通、联发科及 Arm 无隶属或背书关系。',
          copyright: 'Copyright (c) 2026 PaeoniaOS Contributors'
        }
      }
    }
  },

  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: tokenizeBilingual
          },
          searchOptions: {
            fuzzy: 0.15,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 }
          }
        },
        locales: {
          zh: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档'
              },
              modal: {
                noResultsText: '未找到匹配的文档内容',
                resetButtonTitle: '清空搜索词',
                displayDetails: '显示详细列表',
                backButtonTitle: '关闭搜索',
                footer: {
                  selectText: '跳转',
                  navigateText: '切换',
                  closeText: '关闭'
                }
              }
            }
          }
        }
      }
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/PaeoniaOS' }
    ]
  }
})
