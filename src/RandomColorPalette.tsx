import { useState, useCallback } from 'react'

/**
 * Generate a random HEX color string.
 */
function generateRandomHex(): string {
  const r = Math.floor(Math.random() * 256)
  const g = Math.floor(Math.random() * 256)
  const b = Math.floor(Math.random() * 256)
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

/**
 * Generate an array of n random, unique HEX colors.
 */
function generatePalette(count: number): string[] {
  const colors = new Set<string>()
  while (colors.size < count) {
    colors.add(generateRandomHex())
  }
  return Array.from(colors)
}

/**
 * Determine whether white or dark text provides better contrast
 * against a given background color (based on luminance).
 */
function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  // Relative luminance formula
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#333333' : '#FFFFFF'
}

/**
 * Copy text to clipboard with fallback for older browsers.
 */
async function copyToClipboard(text: string): Promise<boolean> {
  // Modern API: navigator.clipboard
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to legacy method
    }
  }

  // Legacy fallback: textarea + execCommand
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    // Prevent scrolling to bottom
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.style.top = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  } catch {
    return false
  }
}

const PALETTE_SIZE = 5

export default function RandomColorPalette() {
  const [colors, setColors] = useState<string[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const handleGenerate = useCallback(() => {
    setColors(generatePalette(PALETTE_SIZE))
    setCopiedIndex(null)
  }, [])

  const handleCopy = useCallback(async (color: string, index: number) => {
    const success = await copyToClipboard(color)
    if (success) {
      setCopiedIndex(index)
      // Clear the "copied" feedback after 1.5 seconds
      setTimeout(() => setCopiedIndex(null), 1500)
    }
  }, [])

  const isEmpty = colors.length === 0

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🎨 Random Color Palette</h1>
      <p style={styles.subtitle}>
        Generate random colors and click any swatch to copy its HEX value.
      </p>

      <button
        style={styles.generateBtn}
        onClick={handleGenerate}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#4a4af0'
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#5b5bf7'
        }}
      >
        {isEmpty ? '✨ Generate Colors' : '🔄 Regenerate Colors'}
      </button>

      {/* Empty state */}
      {isEmpty && (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>🖌️</span>
          <p style={styles.emptyText}>
            No colors yet — click the button above to generate your palette!
          </p>
        </div>
      )}

      {/* Color cards */}
      {!isEmpty && (
        <div style={styles.grid}>
          {colors.map((color, index) => {
            const textColor = getContrastColor(color)
            const isCopied = copiedIndex === index
            return (
              <div
                key={`${color}-${index}`}
                style={{
                  ...styles.card,
                  backgroundColor: color,
                  color: textColor,
                  transform: isCopied ? 'scale(0.95)' : 'scale(1)',
                }}
                onClick={() => handleCopy(color, index)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.05)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow =
                    '0 8px 25px rgba(0,0,0,0.2)'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow =
                    '0 4px 15px rgba(0,0,0,0.1)'
                }}
              >
                <div style={styles.colorLabel}>
                  {isCopied ? '✅ Copied!' : color.toUpperCase()}
                </div>
                <div style={styles.clickHint}>
                  {isCopied ? '' : 'Click to copy'}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 800,
    margin: '0 auto',
    textAlign: 'center',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    color: '#222',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  generateBtn: {
    padding: '12px 32px',
    fontSize: 18,
    fontWeight: 600,
    color: '#fff',
    background: '#5b5bf7',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'background 0.2s',
    marginBottom: 32,
  },
  emptyState: {
    padding: '48px 20px',
    background: '#fff',
    borderRadius: 12,
    border: '2px dashed #ccc',
  },
  emptyIcon: {
    fontSize: 48,
    display: 'block',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    margin: 0,
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  card: {
    width: 140,
    height: 160,
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    userSelect: 'none',
  },
  colorLabel: {
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: 1,
  },
  clickHint: {
    fontSize: 12,
    marginTop: 8,
    opacity: 0.7,
  },
}
