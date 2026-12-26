import { useCallback, useEffect, useState } from 'react'
import { api, type PlatformSetting } from '@/api'
import { useAuth } from '@/auth/AuthProvider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

function SettingRow({
  setting,
  onSave,
  readOnly,
}: {
  setting: PlatformSetting
  onSave: (k: string, v: string) => Promise<void>
  readOnly: boolean
}) {
  const [value, setValue] = useState(setting.value)
  return (
    <div className="mb-2 flex items-center gap-3 rounded-md border border-border px-3 py-2">
      <div className="flex-1">
        <p className="text-sm font-medium">{setting.key}</p>
        <p className="text-xs text-muted-foreground">{setting.description ?? '—'}</p>
      </div>
      <Input value={value} onChange={(e) => setValue(e.target.value)} className="w-28" disabled={readOnly} />
      {!readOnly && (
        <Button size="sm" onClick={() => onSave(setting.key, value)}>
          Guardar
        </Button>
      )}
    </div>
  )
}

export default function SettingsPage() {
  const { isPartner } = useAuth()
  const [settings, setSettings] = useState<PlatformSetting[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setSettings(await api.listSettings())
  }, [])

  useEffect(() => {
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  async function handleSave(key: string, value: string) {
    await api.updateSetting(key, value)
    await load()
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Configuración global</h1>
      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && settings.map((s) => <SettingRow key={s.id} setting={s} onSave={handleSave} readOnly={isPartner} />)}
    </main>
  )
}
