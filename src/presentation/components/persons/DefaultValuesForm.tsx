import { useState, useEffect } from 'react'
import { Input } from '@presentation/components/ui/Input'
import { Button } from '@presentation/components/ui/Button'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'

interface DefaultValuesFormProps {
  values: DefaultValues
  onSave: (values: Partial<DefaultValues>) => Promise<void>
  loading?: boolean
}

const FIELD_DEFS: { key: keyof DefaultValues; label: string }[] = [
  { key: 'name', label: 'Nome' },
  { key: 'nationality', label: 'Nacionalidade' },
  { key: 'maritalStatus', label: 'Estado Civil' },
  { key: 'profession', label: 'Profissão' },
  { key: 'rg', label: 'RG' },
  { key: 'cpf', label: 'CPF' },
  { key: 'address', label: 'Endereço' },
  { key: 'date', label: 'Data' },
]

export function DefaultValuesForm({ values, onSave, loading }: DefaultValuesFormProps) {
  const [form, setForm] = useState<DefaultValues>({ ...values })

  useEffect(() => {
    setForm({ ...values })
  }, [values])

  const handleChange = (key: keyof DefaultValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <p className="text-sm text-gray-600">
        Defina valores que serão usados quando um campo não estiver preenchido na pessoa selecionada.
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {FIELD_DEFS.map(({ key, label }) => (
          <Input
            key={key}
            label={label}
            value={form[key] ?? ''}
            onChange={(e) => handleChange(key, e.target.value)}
          />
        ))}
      </div>
      <div className="pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Valores Padrão'}
        </Button>
      </div>
    </form>
  )
}
