'use client'

import { FiFileText, FiPlus, FiMenu } from 'react-icons/fi'

interface HeaderProps {
  onNewSummary: () => void
  onToggleSidebar: () => void
  sidebarOpen: boolean
}

export default function Header({ onNewSummary, onToggleSidebar, sidebarOpen }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b"
      style={{
        backgroundColor: 'hsl(0,0%,100%)',
        borderColor: 'hsl(0,0%,85%)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 transition-colors hover:bg-[hsl(0,0%,94%)] lg:hidden"
          aria-label="Toggle sidebar"
          style={{ borderRadius: 0 }}
        >
          <FiMenu className="w-5 h-5" style={{ color: 'hsl(0,0%,8%)' }} />
        </button>
        <div className="flex items-center gap-2">
          <FiFileText className="w-6 h-6" style={{ color: 'hsl(0,80%,45%)' }} />
          <h1
            className="text-xl font-bold tracking-tight leading-relaxed font-serif"
            style={{ color: 'hsl(0,0%,8%)' }}
          >
            SummaryLens
          </h1>
        </div>
        <span
          className="hidden sm:inline-block text-xs font-sans tracking-tight px-2 py-0.5 border"
          style={{
            color: 'hsl(0,0%,40%)',
            borderColor: 'hsl(0,0%,85%)',
            borderRadius: 0,
          }}
        >
          Research & Document Summarizer
        </span>
      </div>
      <button
        onClick={onNewSummary}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors hover:opacity-90"
        style={{
          backgroundColor: 'hsl(0,0%,8%)',
          color: 'hsl(0,0%,98%)',
          borderRadius: 0,
        }}
      >
        <FiPlus className="w-4 h-4" />
        <span className="hidden sm:inline">New Summary</span>
      </button>
    </header>
  )
}
