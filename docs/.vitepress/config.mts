import { defineConfig } from 'vitepress'

const siteBase = process.env.VITEPRESS_BASE || '/docs/'

export default defineConfig({
  base: siteBase,
  title: 'UniOHOS',
  description: 'OpenHarmony Ecosystem Porting & Multi-Platform Adaptation Community',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${siteBase}logo.svg` }]
  ],

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      title: 'UniOHOS',
      description: 'OpenHarmony Ecosystem Porting & Multi-Platform Adaptation Community',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/' },
          { text: 'Device Matrix', link: '/devices/' },
          { text: 'Porting Guide', link: '/guide/porting-guide' },
          { text: 'Architecture', link: '/architecture/overview' },
          { text: 'Compliance & BYOF', link: '/legal/compliance' },
          { text: 'Devices Org', link: 'https://github.com/UniOHOS-Devices' }
        ],
        editLink: {
          pattern: 'https://github.com/UniOHOS/docs/edit/main/docs/:path',
          text: 'Edit this page on GitHub'
        },
        sidebar: [
          {
            text: 'Overview & Devices',
            items: [
              { text: 'Device Support Matrix', link: '/devices/' },
              { text: 'Device Porting Guide', link: '/guide/porting-guide' }
            ]
          },
          {
            text: 'Core Engineering',
            items: [
              { text: 'Architecture Overview', link: '/architecture/overview' },
              { text: 'Compliance & BYOF', link: '/legal/compliance' }
            ]
          }
        ],
        footer: {
          message: 'Independent Open-Source Community (CC-BY-4.0). Not affiliated with Huawei, HiSilicon, OpenAtom, Xiaomi, Qualcomm, MediaTek, or Arm.',
          copyright: 'Copyright (c) 2026 UniOHOS Contributors'
        }
      }
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'UniOHOS',
      description: '面向开源鸿蒙生态的跨平台移植与多硬件适配社区',
      themeConfig: {
        nav: [
          { text: '首页', link: '/zh/' },
          { text: '设备支持矩阵', link: '/zh/devices/' },
          { text: '设备移植指南', link: '/zh/guide/porting-guide' },
          { text: '架构说明', link: '/zh/architecture/overview' },
          { text: '合规与构建指南', link: '/zh/legal/compliance' },
          { text: '设备移植组织', link: 'https://github.com/UniOHOS-Devices' }
        ],
        outline: {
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
        sidebarMenuLabel: '目录',
        darkModeSwitchLabel: '外观',
        langMenuLabel: '切换语言',
        editLink: {
          pattern: 'https://github.com/UniOHOS/docs/edit/main/docs/:path',
          text: '在 GitHub 上编辑此页'
        },
        sidebar: [
          {
            text: '设备矩阵与移植指南',
            items: [
              { text: '设备支持矩阵', link: '/zh/devices/' },
              { text: '新设备移植指南', link: '/zh/guide/porting-guide' }
            ]
          },
          {
            text: '核心架构与合规说明',
            items: [
              { text: '系统架构说明', link: '/zh/architecture/overview' },
              { text: '开源合规与 BYOF 构建指南', link: '/zh/legal/compliance' }
            ]
          }
        ],
        footer: {
          message: '独立开源技术社区（CC-BY-4.0），与华为、海思、开放原子基金会、小米、高通、联发科及 Arm 无隶属或背书关系。',
          copyright: 'Copyright (c) 2026 UniOHOS Contributors'
        }
      }
    }
  },

  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/UniOHOS' },
      { icon: 'telegram', link: 'https://t.me/UniOHOS' }
    ]
  }
})
