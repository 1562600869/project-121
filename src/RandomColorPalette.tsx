import { useState, useCallback } from 'react'

function generateRandomColor(): string {
  const hex = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0')
  return `#${hex}`
}

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  return 0.299 * r + 0.587 * g + 0.114 * b
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // fallback below
    }
  }

  // Fallback for older browsers or insecure contexts
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  } catch {
    return false
  }
}

export default function RandomColorPalette() {
  const [colors, setColors] = useState<string[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const handleGenerate = useCallback(() => {
    const newColors = Array.from({ length: 5 }, () => generateRandomColor())
    setColors(newColors)
    setCopiedIndex(null)
  }, [])

  const handleCopy = useCallback(async (color: string, index: number) => {
    const success = await copyToClipboard(color)
    if (success) {
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 1500)
    }
  }, [])

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Random Color Palette</h1>
      <button onClick={handleGenerate} style={styles.button}>
        Generate Colors
      </button>

      {colors.length === 0 ? (
        <p style={styles.emptyText}>
          Click the button above to generate a random color palette.
        </p>
      ) : (
        <div style={styles.grid}>
          {colors.map((color, index) => {
            const isLight = getLuminance(color) > 0.5
            const textColor = isLight ? '#1a1a1a' : '#ffffff'
            return (
              <div
                key={index}
                onClick={() => handleCopy(color, index)}
                style={{
                  ...styles.card,
                  backgroundColor: color,
                  color: textColor,
                  cursor: 'pointer',
                }}
              >
                <span style={styles.colorValue}>
                  {copiedIndex === index ? 'Copied!' : color.toUpperCase()}
                </span>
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
    maxWidth: 720,
    margin: '0 auto',
    textAlign: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  title: {
    fontSize: 28,
    fontWeight: 700,
    color: '#333',
    marginBottom: 24,
  },
  button: {
    padding: '12px 32px',
    fontSize: 16,
    fontWeight: 600,
    color: '#fff',
    backgroundColor: '#4f46e5',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  emptyText: {
    marginTop: 48,
    fontSize: 16,
    color: '#999',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: 16,
    marginTop: 32,
  },
  card: {
    height: 160,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 16,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    transition: 'transform 0.15s',
    userSelect: 'none' as const,
  },
  colorValue: {
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: 0.5,
  },
}
