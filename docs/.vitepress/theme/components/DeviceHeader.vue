<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StageBadge from './StageBadge.vue'

export interface DeviceSpecItem {
  label: string
  value: string
}

export interface DeviceLinkItem {
  label: string
  href: string
}

const props = defineProps<{
  model: string
  codename: string
  vendor: string
  soc: string
  formFactor: string
  arch: string
  stage: 'stage-0' | 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4'
  stageText?: string
  summary?: string
  specs: DeviceSpecItem[]
  links: DeviceLinkItem[]
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href)
}

function resolveHref(href: string): string {
  return isExternal(href) ? href : withBase(href)
}
</script>

<template>
  <div class="device-hero-card">
    <div class="device-hero-bar">
      <div class="device-meta-row">
        <span class="device-vendor-pill">{{ vendor }}</span>
        <code class="device-code-pill">{{ codename }}</code>
        <span class="device-form-pill">{{ formFactor }} / {{ arch }}</span>
      </div>
      <StageBadge :type="stage" :text="stageText" />
    </div>

    <div class="device-soc-block">
      <div class="device-card-model">{{ model }}</div>
      <p class="device-soc-line">{{ soc }}</p>
    </div>

    <p v-if="summary" class="device-summary">{{ summary }}</p>

    <div class="device-spec-grid">
      <div v-for="item in specs" :key="item.label" class="device-spec-cell">
        <div class="device-spec-label">{{ item.label }}</div>
        <div class="device-spec-value">{{ item.value }}</div>
      </div>
    </div>

    <div class="device-links-row">
      <span class="device-links-heading">{{ isZh ? '相关仓库与矩阵' : 'Repositories & Matrix' }}</span>
      <div class="device-links-list">
        <a
          v-for="lnk in links"
          :key="lnk.href"
          :href="resolveHref(lnk.href)"
          :target="isExternal(lnk.href) ? '_blank' : undefined"
          :rel="isExternal(lnk.href) ? 'noopener noreferrer' : undefined"
          class="device-link-btn"
        >
          {{ lnk.label }}
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.device-hero-card {
  background: var(--paeonia-surface);
  border: 1px solid var(--paeonia-border);
  border-radius: 16px;
  padding: 20px 22px;
  margin: 18px 0 28px;
  box-shadow: var(--paeonia-shadow-sm);
}

.device-hero-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.device-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.device-vendor-pill,
.device-form-pill {
  font-size: 0.78rem;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 6px;
  background: var(--paeonia-surface-soft);
  border: 1px solid var(--paeonia-border);
  color: var(--vp-c-text-2);
}

.device-code-pill {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid rgba(214, 40, 70, 0.24);
  padding: 2px 8px;
  border-radius: 6px;
}

.device-soc-block {
  margin-bottom: 16px;
}

.device-card-model {
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.3;
}

.device-soc-line {
  margin: 4px 0 0;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.device-summary {
  margin: 0 0 18px;
  color: var(--vp-c-text-1);
  font-size: 0.93rem;
  line-height: 1.65;
}

.device-spec-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

@media (max-width: 720px) {
  .device-spec-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .device-spec-grid {
    grid-template-columns: 1fr;
  }
}

.device-spec-cell {
  background: var(--paeonia-surface-soft);
  border: 1px solid var(--paeonia-border);
  border-radius: 10px;
  padding: 10px 12px;
}

.device-spec-label {
  font-size: 0.74rem;
  color: var(--vp-c-text-2);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  margin-bottom: 4px;
}

.device-spec-value {
  font-size: 0.87rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.45;
  overflow-wrap: break-word;
}

.device-links-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--paeonia-border);
}

.device-links-heading {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.device-links-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.device-link-btn {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  font-size: 0.82rem;
  font-weight: 600;
  border-radius: 8px;
  text-decoration: none !important;
  color: var(--vp-c-brand-1) !important;
  background: var(--vp-c-brand-soft);
  border: 1px solid rgba(214, 40, 70, 0.24);
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.device-link-btn:hover {
  border-color: var(--vp-c-brand-1);
}
</style>
