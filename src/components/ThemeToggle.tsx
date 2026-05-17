import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemeMode } from '../theme/ThemeContext'

export default function ThemeToggle() {
  const { mode, setMode } = useTheme()
  const opts: { value: ThemeMode; icon: typeof Sun; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Clair' },
    { value: 'system', icon: Monitor, label: 'Auto' },
    { value: 'dark', icon: Moon, label: 'Sombre' },
  ]
  return (
    <div className="inline-flex items-center rounded-full bg-elev border border-app p-0.5">
      {opts.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setMode(value)}
          title={label}
          className={`size-7 rounded-full grid place-items-center transition ${
            mode === value
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-muted hover:text-app'
          }`}
        >
          <Icon size={14} strokeWidth={2.4} />
        </button>
      ))}
    </div>
  )
}
