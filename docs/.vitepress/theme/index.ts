// SPDX-License-Identifier: Apache-2.0
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'
import { tokenizeBilingual } from '../searchTokenizer'
import StageBadge from './components/StageBadge.vue'
import DeviceHeader from './components/DeviceHeader.vue'
import DeviceCatalog from './components/DeviceCatalog.vue'
import ArchitectureDiagram from './components/ArchitectureDiagram.vue'
import RepoGrid from './components/RepoGrid.vue'
import HomeShowcase from './components/HomeShowcase.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app, siteData }) {
    // Re-attach the bilingual CJK tokenizer on the client after JSON siteData hydration.
    const search = siteData.value.themeConfig?.search
    if (search && search.provider === 'local') {
      search.options = search.options || {}
      search.options.miniSearch = search.options.miniSearch || {}
      search.options.miniSearch.options = {
        ...(search.options.miniSearch.options || {}),
        tokenize: tokenizeBilingual
      }
    }

    app.component('StageBadge', StageBadge)
    app.component('DeviceHeader', DeviceHeader)
    app.component('DeviceCatalog', DeviceCatalog)
    app.component('ArchitectureDiagram', ArchitectureDiagram)
    app.component('RepoGrid', RepoGrid)
    app.component('HomeShowcase', HomeShowcase)
  }
} satisfies Theme
