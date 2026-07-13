import { useState, useEffect, useCallback, useRef } from 'react'
import { Input } from '@presentation/components/ui/Input'
import { Textarea } from '@presentation/components/ui/Textarea'
import { Button } from '@presentation/components/ui/Button'
import { PersonFormSchema, type PersonFormData } from '@domain/schemas/PersonSchema'
import type { Person } from '@domain/entities/Person'
import { validateCPFInline, validateEmailInline, validateDateInline } from '@shared/utils/validation'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface PersonFormProps {
  initialData?: Person | null
  mode: 'create' | 'edit'
  onSubmit?: (data: PersonFormData) => Promise<void>
  onChange?: (data: PersonFormData) => void
  onCancel?: () => void
  loading?: boolean
  saveStatus?: SaveStatus
}

export function PersonForm({
  initialData,
  mode,
  onSubmit,
  onChange,
  onCancel,
  loading = false,
  saveStatus = 'idle',
}: PersonFormProps) {
  const [form, setForm] = useState<PersonFormData>({
    name: initialData?.name ?? '',
    nationality: initialData?.nationality ?? '',
    maritalStatus: initialData?.maritalStatus ?? '',
    profession: initialData?.profession ?? '',
    rg: initialData?.rg ?? '',
    cpf: initialData?.cpf.toString() ?? '',
    email: initialData?.email.toString() ?? '',
    address: initialData?.address ?? '',
      date: initialData?.date.formattedBR ?? '',
  })
  const [isNameEditing, setIsNameEditing] = useState(mode !== 'edit')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const prevPersonIdRef = useRef<string | null | undefined>(initialData?.id)

  useEffect(() => {
    const personChanged = initialData?.id !== prevPersonIdRef.current
    prevPersonIdRef.current = initialData?.id ?? null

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
        date: initialData.date.formattedBR,
      })
      setErrors({})
      if (personChanged) {
        setIsNameEditing(mode !== 'edit')
      }
    } else {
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
      setErrors({})
      setIsNameEditing(true)
    }
  }, [initialData, mode])

  const handleChange = (field: keyof PersonFormData, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (mode === 'edit' && onChange) {
        onChange(next)
      }
      return next
    })
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleBlur = useCallback(
    (field: keyof PersonFormData) => {
      let message: string | null = null
      switch (field) {
        case 'cpf':
          message = validateCPFInline(form.cpf)
          break
        case 'email':
          message = validateEmailInline(form.email)
          break
        case 'date':
          message = validateDateInline(form.date)
          break
      }
      if (message) {
        setErrors((prev) => ({ ...prev, [field]: message }))
      }
    },
    [form.cpf, form.email, form.date],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'edit') return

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
      await onSubmit?.(form)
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
      setErrors({})
    } catch {
      // error handled by parent
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {mode === 'edit' && (
        <div className="mb-1 flex items-center gap-2">
          {saveStatus === 'saving' && (
              <span className="flex items-center gap-1 text-xs text-amber-700">
              <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Salvando...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-xs text-green-600">
              <svg className="h-3 w-3" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Alterações salvas
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1 text-xs text-red-600">
              <svg className="h-3 w-3" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Erro ao salvar
            </span>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3">
        {mode === 'edit' && !isNameEditing ? (
          <div className="flex items-end gap-1">
            <div className="flex-1">
              <Input
                label="Nome *"
                value={form.name}
                disabled
                error={errors.name}
                className="bg-amber-50 text-gray-600 cursor-not-allowed"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsNameEditing(true)}
              className="mb-0.5 flex-shrink-0 rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              title="Editar nome"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
          </div>
        ) : (
          <Input
            label="Nome *"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => { if (mode === 'edit') setIsNameEditing(false) }}
            error={errors.name}
            placeholder="Nome completo"
          />
        )}
        <Input
          label="CPF *"
          value={form.cpf}
          onChange={(e) => handleChange('cpf', e.target.value)}
          onBlur={() => handleBlur('cpf')}
          error={errors.cpf}
          placeholder="123.456.789-00"
        />
        <Input
          label="E-mail *"
          type="email"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
          error={errors.email}
          placeholder="email@exemplo.com"
        />
        <Input
          label="Data *"
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          onBlur={() => handleBlur('date')}
          error={errors.date}
          placeholder="dd/mm/aaaa"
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
      <div>
        <Textarea
          label="Endereço"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
          error={errors.address}
          placeholder="Rua, número, bairro, cidade - UF"
          rows={3}
        />
      </div>

      {mode === 'create' && (
        <div className="flex gap-2 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Cadastrar'}
          </Button>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
          )}
        </div>
      )}
    </form>
  )
}
