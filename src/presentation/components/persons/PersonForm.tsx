import { useState, useEffect } from 'react'
import { Input } from '@presentation/components/ui/Input'
import { Button } from '@presentation/components/ui/Button'
import { PersonFormSchema, type PersonFormData } from '@domain/schemas/PersonSchema'
import type { Person } from '@domain/entities/Person'

interface PersonFormProps {
  initialData?: Person | null
  onSubmit: (data: PersonFormData) => Promise<void>
  onCancel?: () => void
  loading?: boolean
}

export function PersonForm({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}: PersonFormProps) {
  const isEditing = !!initialData

  const [form, setForm] = useState<PersonFormData>({
    name: initialData?.name ?? '',
    nationality: initialData?.nationality ?? '',
    maritalStatus: initialData?.maritalStatus ?? '',
    profession: initialData?.profession ?? '',
    rg: initialData?.rg ?? '',
    cpf: initialData?.cpf.toString() ?? '',
    email: initialData?.email.toString() ?? '',
    address: initialData?.address ?? '',
    date: initialData?.date.raw ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        nationality: initialData.nationality,
        maritalStatus: initialData.maritalStatus,
        profession: initialData.profession,
        rg: initialData.rg,
        cpf: initialData.cpf.raw,
        email: initialData.email.raw,
        address: initialData.address,
        date: initialData.date.raw,
      })
    }
  }, [initialData])

  const handleChange = (field: keyof PersonFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = PersonFormSchema.safeParse(form)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    try {
      await onSubmit(form)
      if (!isEditing) {
        setForm({
          name: '',
          nationality: '',
          maritalStatus: '',
          profession: '',
          rg: '',
          cpf: '',
          email: '',
          address: '',
          date: '',
        })
      }
    } catch {
      // error handled by parent
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Input
          label="Nome *"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          error={errors.name}
          placeholder="Nome completo"
        />
        <Input
          label="CPF *"
          value={form.cpf}
          onChange={(e) => handleChange('cpf', e.target.value)}
          error={errors.cpf}
          placeholder="123.456.789-00"
        />
        <Input
          label="E-mail *"
          type="email"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
          error={errors.email}
          placeholder="email@exemplo.com"
        />
        <Input
          label="Data *"
          type="date"
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          error={errors.date}
        />
        <Input
          label="Nacionalidade"
          value={form.nationality}
          onChange={(e) => handleChange('nationality', e.target.value)}
          error={errors.nationality}
          placeholder="Brasileiro(a)"
        />
        <Input
          label="Estado Civil"
          value={form.maritalStatus}
          onChange={(e) => handleChange('maritalStatus', e.target.value)}
          error={errors.maritalStatus}
          placeholder="Solteiro(a)"
        />
        <Input
          label="Profissão"
          value={form.profession}
          onChange={(e) => handleChange('profession', e.target.value)}
          error={errors.profession}
          placeholder="Engenheiro(a)"
        />
        <Input
          label="RG"
          value={form.rg}
          onChange={(e) => handleChange('rg', e.target.value)}
          error={errors.rg}
          placeholder="12.345.678-9"
        />
      </div>
      <div className="col-span-full">
        <Input
          label="Endereço"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
          error={errors.address}
          placeholder="Rua, número, bairro, cidade - UF"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : isEditing ? 'Atualizar' : 'Cadastrar'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}
