import { describe, it, expect, vi, beforeEach } from 'vitest'
import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { PersonsDrawer } from '@presentation/components/persons/PersonsDrawer'
import { Person } from '@domain/entities/Person'

function makePerson(name: string, cpf: string) {
  return Person.create({
    name,
    nationality: 'Brasileiro',
    maritalStatus: 'Solteiro',
    profession: 'Engenheiro',
    rg: '12345678',
    cpf,
    address: 'Rua A, 123',
    date: '1990-01-01',
  })
}

describe('PersonsDrawer', () => {
  const onClose = vi.fn()
  const onSelect = vi.fn()
  const onDelete = vi.fn()

  beforeEach(() => {
    onClose.mockReset()
    onSelect.mockReset()
    onDelete.mockReset()
  })

  it('não renderiza nada quando open=false', () => {
    render(
      <PersonsDrawer
        open={false}
        onClose={onClose}
        persons={[]}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    expect(screen.queryByText('Cadastradas')).toBeNull()
  })

  it('renderiza os cards das pessoas quando open=true', () => {
    const persons = [makePerson('João Silva', '52998224725'), makePerson('Maria Souza', '49258908830')]
    render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={persons}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    expect(screen.getByText('João Silva')).toBeInTheDocument()
    expect(screen.getByText('Maria Souza')).toBeInTheDocument()
  })

  it('filtra por nome ao digitar (debounce de 200ms)', async () => {
    vi.useFakeTimers()
    const persons = [makePerson('João Silva', '52998224725'), makePerson('Maria Souza', '49258908830')]
    const { container } = render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={persons}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    const input = screen.getByLabelText('Buscar por nome') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'joão' } })
    await act(async () => { vi.advanceTimersByTime(200) })

    expect(screen.getByText('João Silva')).toBeInTheDocument()
    expect(screen.queryByText('Maria Souza')).toBeNull()
    vi.useRealTimers()
    void container
  })

  it('clicar no card seleciona a pessoa e fecha o drawer', () => {
    const persons = [makePerson('João Silva', '52998224725')]
    render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={persons}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    const card = screen.getByText('João Silva').closest('[role="button"]') as HTMLElement
    fireEvent.click(card)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0]).toBe(persons[0].id)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ESC fecha o drawer', () => {
    render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={[]}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('exibe mensagem de estado vazio quando não há pessoas', () => {
    render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={[]}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    expect(screen.getByText('Nenhuma pessoa cadastrada.')).toBeInTheDocument()
  })

  it('exibe mensagem quando a busca não retorna resultados', async () => {
    vi.useFakeTimers()
    const persons = [makePerson('João Silva', '52998224725')]
    render(
      <PersonsDrawer
        open
        onClose={onClose}
        persons={persons}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    const input = screen.getByLabelText('Buscar por nome') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'xyz' } })
    await act(async () => { vi.advanceTimersByTime(200) })

    expect(screen.queryByText('João Silva')).toBeNull()
    expect(screen.getByText(/Nenhuma pessoa encontrada/)).toBeInTheDocument()
    vi.useRealTimers()
  })
})