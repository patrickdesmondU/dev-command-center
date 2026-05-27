'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { FileText, Trash2 } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { STORAGE_KEYS } from '@/lib/constants'

const PLACEHOLDER = `// Quick notes, commands, snippets...
// Auto-saved as you type.

`

export function ScratchpadWidget() {
  const [saved, setSaved] = useLocalStorage<string>(
    STORAGE_KEYS.SCRATCHPAD,
    PLACEHOLDER
  )
  const [text, setText] = useState(saved)
  const [isSaving, setIsSaving] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Debounced save: 600ms after last keystroke
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value
      setText(val)

      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        setSaved(val)
        setIsSaving(true)
        setTimeout(() => setIsSaving(false), 800)
      }, 600)
    },
    [setSaved]
  )

  // Handle Tab key — insert 2 spaces instead of leaving the textarea
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault()
        const ta = textareaRef.current
        if (!ta) return
        const start = ta.selectionStart
        const end = ta.selectionEnd
        const newVal = text.substring(0, start) + '  ' + text.substring(end)
        setText(newVal)
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 2
        })
      }
    },
    [text]
  )

  const handleClear = () => {
    if (confirm('Clear the scratchpad?')) {
      setText('')
      setSaved('')
      textareaRef.current?.focus()
    }
  }

  // Sync if another tab updates the saved value
  useEffect(() => {
    setText(saved)
  }, [saved])

  const lineCount = text.split('\n').length
  const charCount = text.length

  return (
    <WidgetCard
      title="Scratchpad"
      icon={<FileText size={12} />}
      noPadding
      actions={
        <button
          onClick={handleClear}
          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-error)]
            hover:bg-[var(--bg)] transition-colors"
          title="Clear scratchpad"
        >
          <Trash2 size={12} />
        </button>
      }
    >
      <div className="flex flex-col h-full scratchpad-container">
        {/* Editor area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="scratchpad-textarea flex-1 p-4"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
        />

        {/* Status bar */}
        <div
          className="flex items-center justify-between px-4 py-1.5 border-t border-[var(--border)]"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              {charCount} chars
            </span>
          </div>
          <span
            className="text-[10px] font-mono transition-opacity duration-300"
            style={{
              color: 'var(--status-success)',
              opacity: isSaving ? 1 : 0,
            }}
          >
            ✓ saved
          </span>
        </div>
      </div>
    </WidgetCard>
  )
}