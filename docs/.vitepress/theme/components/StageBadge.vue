<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  type:
    | 'stage-0'
    | 'stage-1'
    | 'stage-2'
    | 'stage-3'
    | 'stage-4'
    | 'working'
    | 'partial'
    | 'planned'
    | 'unsupported'
    | 'apache'
    | 'mit'
    | 'gpl'
    | 'cc'
    | 'multi'
  text?: string
  dot?: boolean
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const defaultLabels: Record<string, { en: string; zh: string }> = {
  'stage-0': { en: 'Stage 0: Early Bring-up', zh: 'Stage 0 早期调试' },
  'stage-1': { en: 'Stage 1: Minimal Boot', zh: 'Stage 1 基础启动' },
  'stage-2': { en: 'Stage 2: Graphical Bring-up', zh: 'Stage 2 图形交互' },
  'stage-3': { en: 'Stage 3: Hardware Adaptation', zh: 'Stage 3 硬件适配中' },
  'stage-4': { en: 'Stage 4: Daily-Driver Ready', zh: 'Stage 4 日常可用' },
  working: { en: 'Working', zh: '已验证可用' },
  partial: { en: 'Partial', zh: '部分正常' },
  planned: { en: 'Planned', zh: '规划中' },
  unsupported: { en: 'Unsupported', zh: '硬件受限' },
  apache: { en: 'Apache-2.0', zh: 'Apache-2.0' },
  mit: { en: 'MIT', zh: 'MIT' },
  gpl: { en: 'GPL-2.0-only', zh: 'GPL-2.0-only' },
  cc: { en: 'CC-BY-4.0', zh: 'CC-BY-4.0' },
  multi: { en: 'Multi-license', zh: '多协议隔离' }
}

const label = computed(() => {
  if (props.text) return props.text
  const entry = defaultLabels[props.type]
  return entry ? (isZh.value ? entry.zh : entry.en) : props.type
})
</script>

<template>
  <span :class="['paeonia-badge', type]">
    <span v-if="dot !== false" class="paeonia-badge-dot" />
    <span>{{ label }}</span>
  </span>
</template>
