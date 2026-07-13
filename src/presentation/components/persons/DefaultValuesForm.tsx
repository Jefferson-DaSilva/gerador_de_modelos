import { useState, useEffect } from 'react'
import { Input } from '@presentation/components/ui/Input'
import { Button } from '@presentation/components/ui/Button'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'

interface DefaultValuesFormProps {
  values: DefaultValues
  onSave: (values: Partial<DefaultValues>) => Promise<void>
  loading?: boolean
}

const FIELD_DEFS: { key: keyof DefaultValues; label: string; placeholder: string }[] = [
  { key: 'name', label: 'Nome', placeholder: 'Valor padrão para nome' },
  { key: 'nationality', label: 'Nacionalidade', placeholder: 'Ex: Brasileiro(a)' },
  { key: 'maritalStatus', label: 'Estado Civil', placeholder: 'Ex: Solteiro(a)' },
  { key: 'profession', label: 'Profissão', placeholder: 'Ex: Engenheiro(a)' },
  { key: 'rg', label: 'RG', placeholder: 'Valor padrão para RG' },
  { key: 'cpf', label: 'CPF', placeholder: 'Valor padrão para CPF' },
  { key: 'email', label: 'E-mail', placeholder: 'Valor padrão para e-mail' },
  { key: 'address', label: 'Endereço', placeholder: 'Valor padrão para endereço' },
  { key: 'date', label: 'Data', placeholder: 'Valor padrão para data (dd/mm/aaaa)' },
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
        {FIELD_DEFS.map(({ key, label, placeholder }) => (
          <Input
            key={key}
            label={label}
            value={form[key] ?? ''}
            onChange={(e) => handleChange(key, e.target.value)}
            placeholder={placeholder}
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
