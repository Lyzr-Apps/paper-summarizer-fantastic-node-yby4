'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import Header from './sections/Header'
import HistorySidebar from './sections/HistorySidebar'
import InputPanel from './sections/InputPanel'
import OutputPanel from './sections/OutputPanel'
import { FiCpu, FiActivity } from 'react-icons/fi'

// --- Types ---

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

// --- Constants ---

const AGENT_ID = '69a27a0fd6fa89687c20af6f'
const HISTORY_KEY = 'summarylens_history'

// --- Sample Data ---

const SAMPLE_SUMMARY: SummaryResult = {
  content_type: 'research_paper',
  title: 'The Impact of Large Language Models on Scientific Discovery: A Comprehensive Review',
  main_points: [
    'Large language models (LLMs) have demonstrated remarkable ability to accelerate literature review processes, reducing time by up to 60% compared to manual methods.',
    'Fine-tuned models show particular strength in biomedical and materials science domains, achieving expert-level accuracy in knowledge extraction tasks.',
    'Cross-disciplinary research has benefited significantly from LLM-assisted hypothesis generation, with 34% of surveyed researchers reporting novel research directions identified through AI tools.',
    'Current limitations include hallucination risks in factual claims, limited mathematical reasoning capabilities, and potential for amplifying existing biases in scientific literature.',
    'The study proposes a framework for responsible integration of LLMs into the scientific method, emphasizing human oversight and validation requirements.',
  ],
  key_statistics: [
    '87% of researchers surveyed reported using AI tools in some phase of their research workflow',
    'LLM-assisted literature reviews were completed 60% faster with comparable accuracy to manual reviews',
    'Hallucination rates in factual claims ranged from 3.2% to 12.7% depending on the domain',
    'The global market for AI in scientific research is projected to reach $4.8 billion by 2027',
    '34% of researchers discovered novel research directions through LLM-assisted brainstorming',
  ],
  important_quotes: [
    '"The integration of LLMs into scientific research represents not a replacement of human expertise, but an amplification of our capacity to synthesize and generate knowledge."',
    '"We must remain vigilant about the seductive fluency of AI-generated text, which can mask factual inaccuracies with persuasive prose."',
    '"The most promising applications are those where LLMs augment domain experts rather than operate autonomously."',
  ],
  word_count: 12847,
  summary_sentence:
    'This comprehensive review examines how large language models are transforming scientific research workflows, finding significant productivity gains alongside critical challenges in accuracy and responsible deployment.',
}

const SAMPLE_HISTORY: HistoryItem[] = [
  {
    id: 'sample-1',
    summary: SAMPLE_SUMMARY,
    inputType: 'text',
    timestamp: Date.now() - 3600000,
    processingTime: 4200,
  },
  {
    id: 'sample-2',
    summary: {
      content_type: 'news_article',
      title: 'Global Climate Summit Reaches Historic Agreement on Carbon Emissions',
      main_points: [
        'Representatives from 195 nations agreed to binding carbon emission reduction targets.',
        'Developed nations pledged $100 billion annually in climate finance for developing countries.',
        'A new carbon trading mechanism was established to incentivize emission reductions.',
      ],
      key_statistics: [
        '195 nations participated in the agreement',
        '$100 billion annual pledge for climate finance',
        'Target of 45% emission reduction by 2030',
      ],
      important_quotes: [
        '"This agreement represents the most significant collective action on climate change in human history."',
      ],
      word_count: 2340,
      summary_sentence:
        'A historic climate agreement was reached with binding emission targets and substantial financial commitments.',
    },
    inputType: 'url',
    timestamp: Date.now() - 86400000,
    processingTime: 3100,
  },
  {
    id: 'sample-3',
    summary: {
      content_type: 'blog_post',
      title: 'Understanding Microservices Architecture: A Practical Guide',
      main_points: [
        'Microservices enable independent deployment and scaling of application components.',
        'Service mesh patterns simplify inter-service communication and observability.',
        'Containerization with Docker and Kubernetes forms the backbone of microservice infrastructure.',
      ],
      key_statistics: [
        '78% of enterprises have adopted microservices architecture',
        'Average deployment frequency increased 4x after migration',
      ],
      important_quotes: [
        '"Start with a monolith and extract services as you understand the domain boundaries."',
      ],
      word_count: 5620,
      summary_sentence:
        'A practical overview of microservices architecture covering deployment, communication patterns, and infrastructure essentials.',
    },
    inputType: 'text',
    timestamp: Date.now() - 172800000,
    processingTime: 2800,
  },
]

// --- Error Boundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(0,0%,98%)', color: 'hsl(0,0%,8%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-sm mb-4 font-sans" style={{ color: 'hsl(0,0%,50%)' }}>{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 text-sm font-sans"
              style={{ backgroundColor: 'hsl(0,0%,8%)', color: 'hsl(0,0%,98%)', borderRadius: 0 }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Helpers ---

function parseSummary(rawResult: unknown): SummaryResult {
  const parsed = parseLLMJson(rawResult)
  return {
    content_type: parsed?.content_type ?? 'unknown',
    title: parsed?.title ?? 'Untitled',
    main_points: Array.isArray(parsed?.main_points) ? parsed.main_points : [],
    key_statistics: Array.isArray(parsed?.key_statistics) ? parsed.key_statistics : [],
    important_quotes: Array.isArray(parsed?.important_quotes) ? parsed.important_quotes : [],
    word_count: typeof parsed?.word_count === 'number' ? parsed.word_count : 0,
    summary_sentence: parsed?.summary_sentence ?? '',
  }
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const items = JSON.parse(raw)
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
  } catch {
    // storage full or unavailable
  }
}

// --- Page ---

export default function Page() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [currentSummary, setCurrentSummary] = useState<SummaryResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [processingTime, setProcessingTime] = useState(0)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)

  // Load history on mount
  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  // Toggle sample mode
  useEffect(() => {
    if (sampleMode) {
      setCurrentSummary(SAMPLE_SUMMARY)
      setProcessingTime(4200)
    } else {
      setCurrentSummary(null)
      setProcessingTime(0)
    }
  }, [sampleMode])

  const addToHistory = useCallback(
    (summary: SummaryResult, inputType: 'text' | 'file' | 'url', pTime: number) => {
      const item: HistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        summary,
        inputType,
        timestamp: Date.now(),
        processingTime: pTime,
      }
      setHistory((prev) => {
        const next = [item, ...prev].slice(0, 50)
        saveHistory(next)
        return next
      })
    },
    []
  )

  const handleSubmitText = useCallback(
    async (text: string) => {
      setLoading(true)
      setError('')
      setActiveAgentId(AGENT_ID)
      const start = Date.now()
      try {
        const result = await callAIAgent(text, AGENT_ID)
        const elapsed = Date.now() - start
        setProcessingTime(elapsed)
        if (result?.success) {
          const summary = parseSummary(result?.response?.result)
          setCurrentSummary(summary)
          addToHistory(summary, 'text', elapsed)
        } else {
          setError(result?.error ?? 'Failed to generate summary')
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      } finally {
        setLoading(false)
        setActiveAgentId(null)
      }
    },
    [addToHistory]
  )

  const handleSubmitFile = useCallback(
    async (file: File) => {
      setLoading(true)
      setError('')
      setActiveAgentId(AGENT_ID)
      const start = Date.now()
      try {
        const uploadResult = await uploadFiles(file)
        if (!uploadResult?.success) {
          setError('Failed to upload file. Please try again.')
          setLoading(false)
          setActiveAgentId(null)
          return
        }
        const result = await callAIAgent(
          'Please analyze and summarize this document',
          AGENT_ID,
          { assets: uploadResult.asset_ids }
        )
        const elapsed = Date.now() - start
        setProcessingTime(elapsed)
        if (result?.success) {
          const summary = parseSummary(result?.response?.result)
          setCurrentSummary(summary)
          addToHistory(summary, 'file', elapsed)
        } else {
          setError(result?.error ?? 'Failed to generate summary')
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      } finally {
        setLoading(false)
        setActiveAgentId(null)
      }
    },
    [addToHistory]
  )

  const handleSubmitUrl = useCallback(
    async (url: string) => {
      setLoading(true)
      setError('')
      setActiveAgentId(AGENT_ID)
      const start = Date.now()
      try {
        const result = await callAIAgent(
          `Please analyze and summarize the content from this URL: ${url}`,
          AGENT_ID
        )
        const elapsed = Date.now() - start
        setProcessingTime(elapsed)
        if (result?.success) {
          const summary = parseSummary(result?.response?.result)
          setCurrentSummary(summary)
          addToHistory(summary, 'url', elapsed)
        } else {
          setError(result?.error ?? 'Failed to generate summary')
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      } finally {
        setLoading(false)
        setActiveAgentId(null)
      }
    },
    [addToHistory]
  )

  const handleNewSummary = useCallback(() => {
    setCurrentSummary(null)
    setError('')
    setProcessingTime(0)
    setSampleMode(false)
  }, [])

  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setCurrentSummary(item?.summary ?? null)
    setProcessingTime(item?.processingTime ?? 0)
    setError('')
    setSidebarOpen(false)
    setSampleMode(false)
  }, [])

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((h) => h.id !== id)
      saveHistory(next)
      return next
    })
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
    saveHistory([])
  }, [])

  const displayHistory = sampleMode ? SAMPLE_HISTORY : history

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'hsl(0,0%,98%)', color: 'hsl(0,0%,8%)' }}>
        <Header
          onNewSummary={handleNewSummary}
          onToggleSidebar={() => setSidebarOpen((p) => !p)}
          sidebarOpen={sidebarOpen}
        />

        <div className="flex flex-1 overflow-hidden">
          <div className="hidden lg:block">
            <HistorySidebar
              open={true}
              onClose={() => setSidebarOpen(false)}
              history={displayHistory}
              onSelectItem={handleSelectHistory}
              onDeleteItem={handleDeleteHistory}
              onClearHistory={handleClearHistory}
            />
          </div>
          <div className="lg:hidden">
            <HistorySidebar
              open={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              history={displayHistory}
              onSelectItem={handleSelectHistory}
              onDeleteItem={handleDeleteHistory}
              onClearHistory={handleClearHistory}
            />
          </div>

          <main className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
              {/* Sample Data Toggle */}
              <div className="flex items-center justify-end gap-3">
                <span className="text-xs font-sans tracking-tight" style={{ color: 'hsl(0,0%,50%)' }}>
                  Sample Data
                </span>
                <button
                  onClick={() => setSampleMode((p) => !p)}
                  className="relative w-10 h-5 transition-colors"
                  style={{
                    backgroundColor: sampleMode ? 'hsl(0,80%,45%)' : 'hsl(0,0%,80%)',
                    borderRadius: 999,
                  }}
                  aria-label="Toggle sample data"
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 bg-white transition-transform"
                    style={{
                      left: sampleMode ? 22 : 2,
                      borderRadius: 999,
                    }}
                  />
                </button>
              </div>

              {/* Input Panel */}
              <InputPanel
                onSubmitText={handleSubmitText}
                onSubmitFile={handleSubmitFile}
                onSubmitUrl={handleSubmitUrl}
                loading={loading}
                error={error}
              />

              {/* Output Panel */}
              <OutputPanel
                summary={currentSummary}
                loading={loading}
                processingTime={processingTime}
              />

              {/* Agent Status */}
              <div
                className="border px-4 py-3"
                style={{
                  backgroundColor: 'hsl(0,0%,100%)',
                  borderColor: 'hsl(0,0%,90%)',
                  borderRadius: 0,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FiCpu className="w-3.5 h-3.5" style={{ color: 'hsl(0,0%,50%)' }} />
                    <span className="text-xs font-sans font-medium tracking-tight" style={{ color: 'hsl(0,0%,40%)' }}>
                      Powered by
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-1.5 h-1.5"
                      style={{
                        backgroundColor: activeAgentId ? 'hsl(0,80%,45%)' : 'hsl(120,50%,50%)',
                        borderRadius: 999,
                      }}
                    />
                    <span className="text-xs font-sans tracking-tight" style={{ color: 'hsl(0,0%,50%)' }}>
                      {activeAgentId ? 'Processing...' : 'Ready'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <FiActivity className="w-3 h-3" style={{ color: 'hsl(0,80%,45%)' }} />
                  <span className="text-[11px] font-sans tracking-tight" style={{ color: 'hsl(0,0%,35%)' }}>
                    Summary Agent
                  </span>
                  <span className="text-[10px] font-sans" style={{ color: 'hsl(0,0%,60%)' }}>
                    Extracts main points, key statistics, and important quotes
                  </span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
