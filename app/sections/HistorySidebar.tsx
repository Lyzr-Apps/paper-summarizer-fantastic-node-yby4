'use client'

import { useState } from 'react'
import { FiSearch, FiClock, FiTrash2, FiX } from 'react-icons/fi'

interface SummaryResult {
  content_type: string
  title: string
  main_points: string[]
  key_statistics: string[]
  important_quotes: string[]
  word_count: number
  summary_sentence: string
}

interface HistoryItem {
  id: string
  summary: SummaryResult
  inputType: 'text' | 'file' | 'url'
  timestamp: number
  processingTime: number
}

interface HistorySidebarProps {
  open: boolean
  onClose: () => void
  history: HistoryItem[]
  onSelectItem: (item: HistoryItem) => void
  onDeleteItem: (id: string) => void
  onClearHistory: () => void
}

function getContentBadgeColor(type: string): { bg: string; text: string } {
  const t = (type ?? '').toLowerCase()
  if (t.includes('paper') || t.includes('research'))
    return { bg: 'hsl(0,80%,45%)', text: 'hsl(0,0%,100%)' }
  if (t.includes('news') || t.includes('article'))
    return { bg: 'hsl(0,0%,8%)', text: 'hsl(0,0%,100%)' }
  return { bg: 'hsl(0,0%,85%)', text: 'hsl(0,0%,8%)' }
}

function getContentLabel(type: string): string {
  const t = (type ?? '').toLowerCase()
  if (t.includes('paper') || t.includes('research')) return 'Paper'
  if (t.includes('news') || t.includes('article')) return 'Article'
  if (t.includes('blog')) return 'Blog'
  return 'Document'
}

function formatDate(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function HistorySidebar({
  open,
  onClose,
  history,
  onSelectItem,
  onDeleteItem,
  onClearHistory,
}: HistorySidebarProps) {
  const [search, setSearch] = useState('')

  const filtered = (Array.isArray(history) ? history : []).filter((item) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      (item?.summary?.title ?? '').toLowerCase().includes(q) ||
      (item?.summary?.summary_sentence ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:relative z-50 top-0 left-0 h-full border-r flex flex-col transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{
          width: 300,
          backgroundColor: 'hsl(0,0%,96%)',
          borderColor: 'hsl(0,0%,85%)',
          borderRadius: 0,
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'hsl(0,0%,85%)' }}>
          <div className="flex items-center gap-2">
            <FiClock className="w-4 h-4" style={{ color: 'hsl(0,0%,40%)' }} />
            <span className="text-sm font-medium tracking-tight font-sans" style={{ color: 'hsl(0,0%,8%)' }}>
              History
            </span>
            <span
              className="text-xs px-1.5 py-0.5 font-sans"
              style={{ backgroundColor: 'hsl(0,0%,85%)', color: 'hsl(0,0%,30%)', borderRadius: 0 }}
            >
              {filtered.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="p-1.5 text-xs transition-colors hover:bg-[hsl(0,0%,90%)]"
                style={{ borderRadius: 0 }}
                title="Clear all"
              >
                <FiTrash2 className="w-3.5 h-3.5" style={{ color: 'hsl(0,0%,50%)' }} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 transition-colors hover:bg-[hsl(0,0%,90%)] lg:hidden"
              style={{ borderRadius: 0 }}
            >
              <FiX className="w-4 h-4" style={{ color: 'hsl(0,0%,40%)' }} />
            </button>
          </div>
        </div>

        <div className="px-3 py-2 border-b" style={{ borderColor: 'hsl(0,0%,85%)' }}>
          <div className="relative">
            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'hsl(0,0%,50%)' }} />
            <input
              type="text"
              placeholder="Search summaries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs font-sans border outline-none transition-colors focus:border-[hsl(0,0%,60%)]"
              style={{
                borderColor: 'hsl(0,0%,85%)',
                backgroundColor: 'hsl(0,0%,100%)',
                color: 'hsl(0,0%,8%)',
                borderRadius: 0,
              }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <FiClock className="w-8 h-8 mx-auto mb-2" style={{ color: 'hsl(0,0%,80%)' }} />
              <p className="text-xs font-sans" style={{ color: 'hsl(0,0%,50%)' }}>
                {search ? 'No matching summaries' : 'No summaries yet'}
              </p>
            </div>
          ) : (
            <div className="py-1">
              {filtered.map((item) => {
                const badge = getContentBadgeColor(item?.summary?.content_type ?? '')
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className="w-full text-left px-4 py-3 border-b transition-colors hover:bg-[hsl(0,0%,92%)] group"
                    style={{ borderColor: 'hsl(0,0%,90%)', borderRadius: 0 }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className="text-sm font-medium tracking-tight leading-snug line-clamp-2 font-sans"
                        style={{ color: 'hsl(0,0%,8%)' }}
                      >
                        {item?.summary?.title ?? 'Untitled'}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteItem(item.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 transition-opacity hover:bg-[hsl(0,0%,85%)]"
                        style={{ borderRadius: 0 }}
                        title="Delete"
                      >
                        <FiTrash2 className="w-3 h-3" style={{ color: 'hsl(0,0%,50%)' }} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span
                        className="text-[10px] px-1.5 py-0.5 font-sans font-medium"
                        style={{ backgroundColor: badge.bg, color: badge.text, borderRadius: 0 }}
                      >
                        {getContentLabel(item?.summary?.content_type ?? '')}
                      </span>
                      <span className="text-[10px] font-sans" style={{ color: 'hsl(0,0%,50%)' }}>
                        {formatDate(item.timestamp)}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
