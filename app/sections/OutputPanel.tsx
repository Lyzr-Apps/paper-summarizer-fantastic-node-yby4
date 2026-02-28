'use client'

import { useState } from 'react'
import { FiChevronDown, FiChevronUp, FiCopy, FiCheck, FiBookOpen, FiBarChart2, FiMessageSquare } from 'react-icons/fi'
import { copyToClipboard } from '@/lib/clipboard'

interface SummaryResult {
  content_type: string
  title: string
  main_points: string[]
  key_statistics: string[]
  important_quotes: string[]
  word_count: number
  summary_sentence: string
}

interface OutputPanelProps {
  summary: SummaryResult | null
  loading: boolean
  processingTime: number
}

function SkeletonLoader() {
  return (
    <div className="space-y-6 animate-pulse p-6">
      <div className="space-y-2">
        <div className="h-6 w-2/3" style={{ backgroundColor: 'hsl(0,0%,90%)', borderRadius: 0 }} />
        <div className="h-4 w-full" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-1/4" style={{ backgroundColor: 'hsl(0,0%,88%)', borderRadius: 0 }} />
        <div className="h-3 w-full" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
        <div className="h-3 w-5/6" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
        <div className="h-3 w-4/5" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-1/3" style={{ backgroundColor: 'hsl(0,0%,88%)', borderRadius: 0 }} />
        <div className="h-3 w-3/4" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
        <div className="h-3 w-2/3" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-1/4" style={{ backgroundColor: 'hsl(0,0%,88%)', borderRadius: 0 }} />
        <div className="h-12 w-full" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
        <div className="h-12 w-full" style={{ backgroundColor: 'hsl(0,0%,92%)', borderRadius: 0 }} />
      </div>
    </div>
  )
}

function CollapsibleSection({
  title,
  icon,
  children,
  defaultOpen = true,
  count,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
  count?: number
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b last:border-b-0" style={{ borderColor: 'hsl(0,0%,90%)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-3 transition-colors hover:bg-[hsl(0,0%,97%)]"
        style={{ borderRadius: 0 }}
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold tracking-tight font-sans" style={{ color: 'hsl(0,0%,8%)' }}>
            {title}
          </span>
          {typeof count === 'number' && count > 0 && (
            <span
              className="text-[10px] px-1.5 py-0.5 font-sans font-medium"
              style={{ backgroundColor: 'hsl(0,0%,90%)', color: 'hsl(0,0%,40%)', borderRadius: 0 }}
            >
              {count}
            </span>
          )}
        </div>
        {open ? (
          <FiChevronUp className="w-4 h-4" style={{ color: 'hsl(0,0%,50%)' }} />
        ) : (
          <FiChevronDown className="w-4 h-4" style={{ color: 'hsl(0,0%,50%)' }} />
        )}
      </button>
      {open && <div className="px-6 pb-4">{children}</div>}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function highlightNumbers(text: string) {
  const parts = text.split(/(\d[\d,.%$]*(?:\s*(?:million|billion|trillion|percent|%))?)/gi)
  if (parts.length <= 1) return formatInline(text)
  return parts.map((part, i) => {
    if (/\d/.test(part)) {
      return (
        <span key={i} className="font-semibold" style={{ color: 'hsl(0,80%,45%)' }}>
          {part}
        </span>
      )
    }
    return <span key={i}>{formatInline(part)}</span>
  })
}

export default function OutputPanel({ summary, loading, processingTime }: OutputPanelProps) {
  const [copied, setCopied] = useState(false)

  if (loading) return <SkeletonLoader />

  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6">
        <FiBookOpen className="w-12 h-12 mb-4" style={{ color: 'hsl(0,0%,82%)' }} />
        <p className="text-base font-serif font-medium tracking-tight" style={{ color: 'hsl(0,0%,50%)' }}>
          Your summary will appear here
        </p>
        <p className="text-sm font-sans mt-1 tracking-tight" style={{ color: 'hsl(0,0%,65%)' }}>
          Paste text, upload a file, or enter a URL to get started
        </p>
      </div>
    )
  }

  const mainPoints = Array.isArray(summary?.main_points) ? summary.main_points : []
  const keyStats = Array.isArray(summary?.key_statistics) ? summary.key_statistics : []
  const quotes = Array.isArray(summary?.important_quotes) ? summary.important_quotes : []

  const handleCopyAll = async () => {
    const parts: string[] = []
    parts.push(`# ${summary?.title ?? 'Summary'}`)
    parts.push('')
    if (summary?.summary_sentence) {
      parts.push(summary.summary_sentence)
      parts.push('')
    }
    if (mainPoints.length > 0) {
      parts.push('## Main Points')
      mainPoints.forEach((p) => parts.push(`- ${p}`))
      parts.push('')
    }
    if (keyStats.length > 0) {
      parts.push('## Key Statistics')
      keyStats.forEach((s) => parts.push(`- ${s}`))
      parts.push('')
    }
    if (quotes.length > 0) {
      parts.push('## Important Quotes')
      quotes.forEach((q) => parts.push(`> ${q}`))
      parts.push('')
    }
    if (summary?.word_count) {
      parts.push(`Word count: ${summary.word_count}`)
    }
    const ok = await copyToClipboard(parts.join('\n'))
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div
      className="border"
      style={{
        backgroundColor: 'hsl(0,0%,100%)',
        borderColor: 'hsl(0,0%,85%)',
        borderRadius: 0,
      }}
    >
      <div className="flex items-start justify-between px-6 py-4 border-b" style={{ borderColor: 'hsl(0,0%,90%)' }}>
        <div className="flex-1 min-w-0 pr-4">
          <h2 className="text-lg font-bold tracking-tight leading-snug font-serif" style={{ color: 'hsl(0,0%,8%)' }}>
            {summary?.title ?? 'Summary'}
          </h2>
          {summary?.summary_sentence && (
            <p className="text-sm font-sans leading-relaxed tracking-tight mt-1.5" style={{ color: 'hsl(0,0%,35%)' }}>
              {formatInline(summary.summary_sentence)}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2">
            {summary?.content_type && (
              <span
                className="text-[10px] font-sans font-medium uppercase tracking-wider px-2 py-0.5"
                style={{
                  backgroundColor: 'hsl(0,80%,45%)',
                  color: 'hsl(0,0%,100%)',
                  borderRadius: 0,
                }}
              >
                {summary.content_type.replace(/_/g, ' ')}
              </span>
            )}
            {(summary?.word_count ?? 0) > 0 && (
              <span className="text-[10px] font-sans" style={{ color: 'hsl(0,0%,55%)' }}>
                {summary.word_count.toLocaleString()} words
              </span>
            )}
            {processingTime > 0 && (
              <span className="text-[10px] font-sans" style={{ color: 'hsl(0,0%,55%)' }}>
                {(processingTime / 1000).toFixed(1)}s
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleCopyAll}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium border transition-colors hover:bg-[hsl(0,0%,96%)]"
          style={{
            borderColor: 'hsl(0,0%,85%)',
            color: copied ? 'hsl(120,50%,40%)' : 'hsl(0,0%,30%)',
            borderRadius: 0,
          }}
        >
          {copied ? (
            <>
              <FiCheck className="w-3.5 h-3.5" />
              Copied!
            </>
          ) : (
            <>
              <FiCopy className="w-3.5 h-3.5" />
              Copy All
            </>
          )}
        </button>
      </div>

      {mainPoints.length > 0 && (
        <CollapsibleSection
          title="Main Points"
          icon={<FiBookOpen className="w-4 h-4" style={{ color: 'hsl(0,80%,45%)' }} />}
          count={mainPoints.length}
        >
          <ul className="space-y-2">
            {mainPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-[10px] font-sans font-bold mt-0.5"
                  style={{
                    backgroundColor: 'hsl(0,0%,94%)',
                    color: 'hsl(0,0%,40%)',
                    borderRadius: 0,
                  }}
                >
                  {i + 1}
                </span>
                <p className="text-sm font-sans leading-relaxed tracking-tight" style={{ color: 'hsl(0,0%,15%)' }}>
                  {formatInline(String(point))}
                </p>
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      )}

      {keyStats.length > 0 && (
        <CollapsibleSection
          title="Key Statistics"
          icon={<FiBarChart2 className="w-4 h-4" style={{ color: 'hsl(0,80%,45%)' }} />}
          count={keyStats.length}
        >
          <ul className="space-y-2">
            {keyStats.map((stat, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="flex-shrink-0 w-1.5 h-1.5 mt-2"
                  style={{ backgroundColor: 'hsl(0,80%,45%)', borderRadius: 0 }}
                />
                <p className="text-sm font-sans leading-relaxed tracking-tight" style={{ color: 'hsl(0,0%,15%)' }}>
                  {highlightNumbers(String(stat))}
                </p>
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      )}

      {quotes.length > 0 && (
        <CollapsibleSection
          title="Important Quotes"
          icon={<FiMessageSquare className="w-4 h-4" style={{ color: 'hsl(0,80%,45%)' }} />}
          count={quotes.length}
        >
          <div className="space-y-3">
            {quotes.map((quote, i) => (
              <blockquote
                key={i}
                className="pl-4 py-2 border-l-2 text-sm font-sans leading-relaxed tracking-tight italic"
                style={{
                  borderColor: 'hsl(0,80%,45%)',
                  color: 'hsl(0,0%,25%)',
                  backgroundColor: 'hsl(0,0%,98%)',
                }}
              >
                {formatInline(String(quote))}
              </blockquote>
            ))}
          </div>
        </CollapsibleSection>
      )}

      {mainPoints.length === 0 && keyStats.length === 0 && quotes.length === 0 && (
        <div className="px-6 py-8 text-center">
          <p className="text-sm font-sans" style={{ color: 'hsl(0,0%,55%)' }}>
            No structured data was extracted. The content may have been too short or unclear.
          </p>
        </div>
      )}
    </div>
  )
}
