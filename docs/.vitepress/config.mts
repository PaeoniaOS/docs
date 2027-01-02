// SPDX-License-Identifier: Apache-2.0
import { defineConfig } from 'vitepress'
import { tokenizeBilingual } from './searchTokenizer'
import { generateLlmsArtifacts } from '../../scripts/gen_llms_artifacts.mjs'
import {
  enDevicesSidebar,
  enGuideSidebar,
  enPortingSidebar,
  enReferenceSidebar,
  zhDevicesSidebar,
  zhGuideSidebar,
  zhPortingSidebar,
  zhReferenceSidebar
} from './sidebar.mts'

const siteBase = process.env.VITEPRESS_BASE || '/'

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
    let route = rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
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
    const ogTitle = rawTitle && rawTitle !== 'PaeoniaOS' ? `${rawTitle} | PaeoniaOS` : defaultTitle
    const fmDesc = typeof pageData.frontmatter?.description === 'string' ? pageData.frontmatter.description : ''
    const heroTagline =
      typeof pageData.frontmatter?.hero?.tagline === 'string' ? pageData.frontmatter.hero.tagline : ''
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
          message:
            'Not a standalone operating system. Independent open-source project porting HarmonyOS & OpenHarmony to non-native hardware (CC-BY-4.0; zero proprietary blobs). See Compliance & BYOF Policy.',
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
          message:
            '并非独立操作系统，而是面向非原生硬件的 HarmonyOS / OpenHarmony 开源移植项目（CC-BY-4.0，零闭源固件托管）。详见合规与 BYOF 政策。',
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
    socialLinks: [{ icon: 'github', link: 'https://github.com/PaeoniaOS' }]
  }
})
