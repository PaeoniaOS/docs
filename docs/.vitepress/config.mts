// SPDX-License-Identifier: Apache-2.0
import { defineConfig, type DefaultTheme } from 'vitepress'
import { tokenizeBilingual } from './searchTokenizer'
import { generateLlmsArtifacts } from '../../scripts/gen_llms_artifacts.mjs'

const siteBase = process.env.VITEPRESS_BASE || '/'

const enGuideSidebar: DefaultTheme.SidebarItem[] = [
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
      { text: 'Troubleshooting, Known Issues & FAQ', link: '/guide/faq' }
    ]
  }
]

const enPortingSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. Porting Overview',
    collapsed: false,
    items: [
      { text: 'Port a Device (Overview & Intake)', link: '/porting/' },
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
    text: '3. Adapt Subsystems',
    collapsed: false,
    items: [
      { text: 'Cross-Device Subsystem Porting', link: '/porting/subsystems' }
    ]
  }
]

const enDevicesSidebar: DefaultTheme.SidebarItem[] = [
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

const enReferenceSidebar: DefaultTheme.SidebarItem[] = [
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
      { text: 'Changelog (v0.2.0 / 2026-12)', link: '/community/changelog' }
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

const zhGuideSidebar: DefaultTheme.SidebarItem[] = [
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
      { text: '常见问题、已知限制与排障', link: '/zh/guide/faq' }
    ]
  }
]

const zhPortingSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '1. 移植总览与准备',
    collapsed: false,
    items: [
      { text: '移植新设备（总览与准入）', link: '/zh/porting/' },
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
    text: '3. 跨机型子系统适配',
    collapsed: false,
    items: [
      { text: '子系统移植入口', link: '/zh/porting/subsystems' }
    ]
  }
]

const zhDevicesSidebar: DefaultTheme.SidebarItem[] = [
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

const zhReferenceSidebar: DefaultTheme.SidebarItem[] = [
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

export default defineConfig({
  base: siteBase,
  title: 'PaeoniaOS',
  description: 'Bringing HarmonyOS to more devices (not a standalone OS: HarmonyOS & OpenHarmony porting)',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://paeoniaos.com/'
  },
  async buildEnd(siteConfig) {
    await generateLlmsArtifacts({
      docsDir: siteConfig.srcDir,
      outDir: siteConfig.outDir
    })
  },
  transformHead({ pageData }) {
    if (pageData.relativePath === '404.md') return []
    const rel = pageData.relativePath.replace(/\\/g, '/')
    let route = rel
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    if (route && !route.startsWith('/')) route = '/' + route
    const normalizedRoute = route || '/'
    const canonicalUrl = `https://paeoniaos.com${normalizedRoute}`
    const isZh = normalizedRoute === '/zh/' || normalizedRoute.startsWith('/zh/')
    const enRoute = isZh ? (normalizedRoute.replace(/^\/zh(?=\/|$)/, '') || '/') : normalizedRoute
    const zhRoute = enRoute === '/' ? '/zh/' : `/zh${enRoute}`
    const enUrl = `https://paeoniaos.com${enRoute}`
    const zhUrl = `https://paeoniaos.com${zhRoute}`
    const siteName = isZh ? 'PaeoniaOS 文档站' : 'PaeoniaOS Documentation'
    const defaultTitle = isZh ? 'PaeoniaOS 文档站' : 'PaeoniaOS Documentation Portal'
    const defaultDesc = isZh
      ? '把鸿蒙带到更多设备（并非独立操作系统）：面向 HarmonyOS 与 OpenHarmony 移植的开源硬件适配层（BSP）、GKI 6.x 内核校验、跨芯片图形恢复与测试工具链，社区零闭源固件托管。'
      : 'Bringing HarmonyOS to more devices (not a standalone OS): open-source BSP adaptation layers, GKI 6.x verification, graphical recovery, and testing tooling for HarmonyOS & OpenHarmony with zero proprietary binaries.'
    const rawTitle = (pageData.title || '').trim()
    const ogTitle = rawTitle && rawTitle !== 'PaeoniaOS'
      ? `${rawTitle} | PaeoniaOS`
      : defaultTitle
    const fmDesc = typeof pageData.frontmatter?.description === 'string'
      ? pageData.frontmatter.description
      : ''
    const heroTagline = typeof pageData.frontmatter?.hero?.tagline === 'string'
      ? pageData.frontmatter.hero.tagline
      : ''
    const ogDescription = (pageData.description || fmDesc || heroTagline || '').trim() || defaultDesc
    const ogLocale = isZh ? 'zh_CN' : 'en_US'
    const ogLocaleAlternate = isZh ? 'en_US' : 'zh_CN'
    const mdAlternateHref = `${siteBase}${rel}`
    return [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['link', { rel: 'alternate', type: 'text/markdown', href: mdAlternateHref }],
      ['link', { rel: 'alternate', hreflang: 'en-US', href: enUrl }],
      ['link', { rel: 'alternate', hreflang: 'zh-CN', href: zhUrl }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: enUrl }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:site_name', content: siteName }],
      ['meta', { property: 'og:locale', content: ogLocale }],
      ['meta', { property: 'og:locale:alternate', content: ogLocaleAlternate }],
      ['meta', { property: 'og:title', content: ogTitle }],
      ['meta', { property: 'og:description', content: ogDescription }],
      ['meta', { name: 'twitter:title', content: ogTitle }],
      ['meta', { name: 'twitter:description', content: ogDescription }]
    ]
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${siteBase}logo.svg` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '64x64', href: `${siteBase}favicon.png` }],
    ['meta', { name: 'theme-color', content: '#D62846' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: 'https://paeoniaos.com/og-card.png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: 'https://paeoniaos.com/og-card.png' }]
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
      description: 'Bringing HarmonyOS to more devices (not a standalone OS: HarmonyOS & OpenHarmony porting)',
      themeConfig: {
        nav: [
          { text: 'Build & Guide', link: '/guide/', activeMatch: '^/(guide|ops)/' },
          { text: 'Port a Device', link: '/porting/', activeMatch: '^/porting/' },
          { text: 'Devices', link: '/devices/', activeMatch: '^/devices/' },
          { text: 'Reference', link: '/reference/', activeMatch: '^/(reference|architecture|tools|community|legal)/' }
        ],
        outline: {
          level: [2, 3],
          label: 'On this page'
        },
        editLink: {
          pattern: 'https://github.com/PaeoniaOS/docs/edit/main/docs/:path',
          text: 'Edit this page on GitHub'
        },
        sidebar: {
          '/guide/': enGuideSidebar,
          '/ops/': enGuideSidebar,
          '/porting/': enPortingSidebar,
          '/devices/': enDevicesSidebar,
          '/reference/': enReferenceSidebar,
          '/architecture/': enReferenceSidebar,
          '/tools/': enReferenceSidebar,
          '/community/': enReferenceSidebar,
          '/legal/': enReferenceSidebar
        },
        footer: {
          message: 'Not a standalone operating system. Independent open-source project porting HarmonyOS & OpenHarmony to non-native hardware (CC-BY-4.0; zero proprietary blobs). See Compliance & BYOF Policy.',
          copyright: 'Copyright (c) 2026 PaeoniaOS Contributors'
        }
      }
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'PaeoniaOS',
      description: '把鸿蒙带到更多设备（并非独立操作系统：面向 HarmonyOS 与 OpenHarmony 的开源移植项目）',
      themeConfig: {
        nav: [
          { text: '构建与上手', link: '/zh/guide/', activeMatch: '^/zh/(guide|ops)/' },
          { text: '移植设备', link: '/zh/porting/', activeMatch: '^/zh/porting/' },
          { text: '设备支持', link: '/zh/devices/', activeMatch: '^/zh/devices/' },
          { text: '技术参考', link: '/zh/reference/', activeMatch: '^/zh/(reference|architecture|tools|community|legal)/' }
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
        sidebar: {
          '/zh/guide/': zhGuideSidebar,
          '/zh/ops/': zhGuideSidebar,
          '/zh/porting/': zhPortingSidebar,
          '/zh/devices/': zhDevicesSidebar,
          '/zh/reference/': zhReferenceSidebar,
          '/zh/architecture/': zhReferenceSidebar,
          '/zh/tools/': zhReferenceSidebar,
          '/zh/community/': zhReferenceSidebar,
          '/zh/legal/': zhReferenceSidebar
        },
        footer: {
          message: '并非独立操作系统，而是面向非原生硬件的 HarmonyOS / OpenHarmony 开源移植项目（CC-BY-4.0，零闭源固件托管）。详见合规与 BYOF 政策。',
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
