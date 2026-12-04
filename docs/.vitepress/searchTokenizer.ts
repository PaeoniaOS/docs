// SPDX-License-Identifier: Apache-2.0
// Bilingual English + CJK tokenizer shared between build-time MiniSearch indexing
// and client-side query tokenization in VitePress local search.

const CJK_RUN_RE = /[\u4e00-\u9fff]+/g
const LATIN_TOKEN_RE = /[a-z0-9]+(?:[._/-][a-z0-9]+)*/gi

type SegmenterLike = {
  segment(input: string): Iterable<{ segment: string; isWordLike?: boolean }>
}

let zhSegmenter: SegmenterLike | null | undefined

function getZhSegmenter(): SegmenterLike | null {
  if (zhSegmenter !== undefined) return zhSegmenter
  try {
    const Seg = (
      Intl as unknown as {
        Segmenter?: new (locale: string, options: { granularity: string }) => SegmenterLike
      }
    ).Segmenter
    zhSegmenter = Seg ? new Seg('zh-CN', { granularity: 'word' }) : null
  } catch {
    zhSegmenter = null
  }
  return zhSegmenter
}

export function tokenizeBilingual(text: string, fieldName?: string): string[] {
  if (!text) return []
  const tokens = new Set<string>()
  const isIndexing = fieldName !== undefined

  const latinMatches = text.match(LATIN_TOKEN_RE)
  if (latinMatches) {
    for (const raw of latinMatches) {
      const low = raw.toLowerCase()
      tokens.add(low)
      if (isIndexing && /[._/-]/.test(low)) {
        for (const part of low.split(/[._/-]+/)) {
          if (part.length >= 2) tokens.add(part)
        }
      }
    }
  }

  const seg = getZhSegmenter()
  const cjkRuns = text.match(CJK_RUN_RE)
  if (cjkRuns) {
    for (const run of cjkRuns) {
      if (seg) {
        for (const item of seg.segment(run)) {
          const piece = item.segment.trim()
          if (item.isWordLike !== false && piece) {
            tokens.add(piece)
          }
        }
      }
      if (isIndexing) {
        if (run.length === 1) {
          tokens.add(run)
        } else {
          for (let i = 0; i < run.length - 1; i++) {
            tokens.add(run.slice(i, i + 2))
          }
          for (let i = 0; i < run.length - 2; i++) {
            tokens.add(run.slice(i, i + 3))
          }
        }
      } else if (!seg) {
        if (run.length <= 2) {
          tokens.add(run)
        } else {
          for (let i = 0; i < run.length - 1; i++) {
            tokens.add(run.slice(i, i + 2))
          }
        }
      }
    }
  }

  return Array.from(tokens)
}
