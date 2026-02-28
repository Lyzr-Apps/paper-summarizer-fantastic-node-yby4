'use client'

import { useState, useRef, useCallback } from 'react'
import { FiType, FiUpload, FiLink, FiCheck, FiX, FiFile, FiLoader } from 'react-icons/fi'

interface InputPanelProps {
  onSubmitText: (text: string) => void
  onSubmitFile: (file: File) => void
  onSubmitUrl: (url: string) => void
  loading: boolean
  error: string
}

type TabKey = 'text' | 'file' | 'url'

function isValidUrl(str: string): boolean {
  try {
    const u = new URL(str)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

function detectContentType(input: string, tab: TabKey): string {
  const lower = input.toLowerCase()
  if (
    lower.includes('arxiv') ||
    lower.includes('doi.org') ||
    lower.includes('pubmed') ||
    lower.includes('abstract') ||
    lower.includes('methodology')
  )
    return 'Research Paper'
  if (
    lower.includes('reuters') ||
    lower.includes('ap news') ||
    lower.includes('bbc') ||
    lower.includes('nytimes') ||
    lower.includes('cnn')
  )
    return 'News Article'
  if (tab === 'file') return 'Document'
  return 'Blog Post'
}

export default function InputPanel({ onSubmitText, onSubmitFile, onSubmitUrl, loading, error }: InputPanelProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('text')
  const [textInput, setTextInput] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'text', label: 'Paste Text', icon: <FiType className="w-4 h-4" /> },
    { key: 'file', label: 'Upload File', icon: <FiUpload className="w-4 h-4" /> },
    { key: 'url', label: 'Enter URL', icon: <FiLink className="w-4 h-4" /> },
  ]

  const detectedType =
    activeTab === 'text' && textInput.length > 20
      ? detectContentType(textInput, 'text')
      : activeTab === 'url' && urlInput.length > 5
        ? detectContentType(urlInput, 'url')
        : activeTab === 'file' && selectedFile
          ? detectContentType(selectedFile.name, 'file')
          : null

  const canSubmit =
    !loading &&
    ((activeTab === 'text' && textInput.trim().length > 10) ||
      (activeTab === 'file' && selectedFile !== null) ||
      (activeTab === 'url' && isValidUrl(urlInput)))

  const handleSubmit = () => {
    if (!canSubmit) return
    if (activeTab === 'text') onSubmitText(textInput)
    else if (activeTab === 'file' && selectedFile) onSubmitFile(selectedFile)
    else if (activeTab === 'url') onSubmitUrl(urlInput)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) {
      const ext = f.name.split('.').pop()?.toLowerCase()
      if (['pdf', 'docx', 'txt', 'doc'].includes(ext ?? '')) {
        setSelectedFile(f)
      }
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) setSelectedFile(f)
  }

  const urlValid = urlInput.length > 0 ? isValidUrl(urlInput) : null

  return (
    <div
      className="border"
      style={{
        backgroundColor: 'hsl(0,0%,100%)',
        borderColor: 'hsl(0,0%,85%)',
        borderRadius: 0,
      }}
    >
      <div className="flex border-b" style={{ borderColor: 'hsl(0,0%,85%)' }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-sans font-medium tracking-tight transition-colors border-b-2 ${activeTab === tab.key ? 'border-[hsl(0,80%,45%)]' : 'border-transparent hover:bg-[hsl(0,0%,96%)]'}`}
            style={{
              color: activeTab === tab.key ? 'hsl(0,80%,45%)' : 'hsl(0,0%,40%)',
              borderRadius: 0,
            }}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="p-5">
        {activeTab === 'text' && (
          <div className="space-y-3">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste your article, research paper, or blog post text here..."
              rows={8}
              className="w-full p-4 text-sm font-sans leading-relaxed tracking-tight border outline-none resize-y transition-colors focus:border-[hsl(0,0%,60%)]"
              style={{
                borderColor: 'hsl(0,0%,85%)',
                backgroundColor: 'hsl(0,0%,98%)',
                color: 'hsl(0,0%,8%)',
                borderRadius: 0,
              }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans" style={{ color: 'hsl(0,0%,50%)' }}>
                {textInput.length.toLocaleString()} characters
              </span>
              {textInput.length > 0 && textInput.length < 11 && (
                <span className="text-xs font-sans" style={{ color: 'hsl(0,80%,45%)' }}>
                  Minimum 10 characters required
                </span>
              )}
            </div>
          </div>
        )}

        {activeTab === 'file' && (
          <div className="space-y-3">
            <div
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center py-12 border-2 border-dashed cursor-pointer transition-colors"
              style={{
                borderColor: dragOver ? 'hsl(0,80%,45%)' : 'hsl(0,0%,80%)',
                backgroundColor: dragOver ? 'hsl(0,80%,97%)' : 'hsl(0,0%,98%)',
                borderRadius: 0,
              }}
            >
              <FiUpload className="w-8 h-8 mb-3" style={{ color: 'hsl(0,0%,60%)' }} />
              <p className="text-sm font-sans font-medium tracking-tight" style={{ color: 'hsl(0,0%,30%)' }}>
                Drop a file here or click to browse
              </p>
              <p className="text-xs font-sans mt-1" style={{ color: 'hsl(0,0%,55%)' }}>
                Supports PDF, DOCX, TXT
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.doc"
              onChange={handleFileSelect}
              className="hidden"
            />
            {selectedFile && (
              <div
                className="flex items-center gap-3 p-3 border"
                style={{
                  backgroundColor: 'hsl(0,0%,96%)',
                  borderColor: 'hsl(0,0%,85%)',
                  borderRadius: 0,
                }}
              >
                <FiFile className="w-5 h-5 flex-shrink-0" style={{ color: 'hsl(0,80%,45%)' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-sans font-medium tracking-tight truncate" style={{ color: 'hsl(0,0%,8%)' }}>
                    {selectedFile.name}
                  </p>
                  <p className="text-xs font-sans" style={{ color: 'hsl(0,0%,50%)' }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedFile(null)
                  }}
                  className="p-1 hover:bg-[hsl(0,0%,90%)] transition-colors"
                  style={{ borderRadius: 0 }}
                >
                  <FiX className="w-4 h-4" style={{ color: 'hsl(0,0%,50%)' }} />
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'url' && (
          <div className="space-y-3">
            <div className="relative">
              <FiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(0,0%,50%)' }} />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full pl-10 pr-10 py-3 text-sm font-sans tracking-tight border outline-none transition-colors focus:border-[hsl(0,0%,60%)]"
                style={{
                  borderColor: 'hsl(0,0%,85%)',
                  backgroundColor: 'hsl(0,0%,98%)',
                  color: 'hsl(0,0%,8%)',
                  borderRadius: 0,
                }}
              />
              {urlValid !== null && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {urlValid ? (
                    <FiCheck className="w-4 h-4" style={{ color: 'hsl(120,50%,40%)' }} />
                  ) : (
                    <FiX className="w-4 h-4" style={{ color: 'hsl(0,80%,45%)' }} />
                  )}
                </div>
              )}
            </div>
            {urlInput.length > 0 && !urlValid && (
              <p className="text-xs font-sans" style={{ color: 'hsl(0,80%,45%)' }}>
                Please enter a valid URL starting with http:// or https://
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-5">
          <div>
            {detectedType && (
              <span
                className="text-xs px-2 py-1 font-sans font-medium border"
                style={{
                  backgroundColor: 'hsl(0,0%,96%)',
                  borderColor: 'hsl(0,0%,85%)',
                  color: 'hsl(0,0%,30%)',
                  borderRadius: 0,
                }}
              >
                Detected: {detectedType}
              </span>
            )}
          </div>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-sans font-medium tracking-tight transition-opacity disabled:opacity-40"
            style={{
              backgroundColor: 'hsl(0,80%,45%)',
              color: 'hsl(0,0%,100%)',
              borderRadius: 0,
            }}
          >
            {loading ? (
              <>
                <FiLoader className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Generate Summary'
            )}
          </button>
        </div>

        {error && (
          <div
            className="mt-4 p-3 border text-sm font-sans"
            style={{
              backgroundColor: 'hsl(0,80%,97%)',
              borderColor: 'hsl(0,80%,80%)',
              color: 'hsl(0,80%,35%)',
              borderRadius: 0,
            }}
          >
            {error}. Please check your input and try again.
          </div>
        )}
      </div>
    </div>
  )
}
