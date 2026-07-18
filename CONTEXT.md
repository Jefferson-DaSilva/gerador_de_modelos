# Gerador de Modelos

Aplicação offline que cadastra dados de pessoas e gera documentos `.odt` preenchidos a partir de modelos com marcadores `{{TAG}}`.

## Linguagem

**Pessoa**:
Uma pessoa cujos dados cadastrais (nome, CPF, RG, nacionalidade, estado civil, profissão, endereço, data) são usados para preencher modelos de documentos.
_Avoid_: Contato, usuário, cliente

**Cadastradas**:
O painel que lista todas as Pessoas já persistidas. Cada item é um card; clicá-lo torna essa Pessoa a Pessoa selecionada.
_Avoid_: Lista, registros, cadastros

**Pessoa selecionada**:
A Pessoa atualmente ligada ao formulário em modo Editar. Identificada por `selectedPersonId`. Documentos gerados usam os dados da Pessoa selecionada (completados pelos valores padrão). Existe no máximo uma por vez; `null` significa modo Cadastrar.
_Avoid_: Pessoa corrente, pessoa ativa, pessoa em edição

**Cadastrar (modo)**:
Estado do formulário em que se entra com uma Pessoa em branco, sem vínculo com nenhuma Pessoa persistida. Sem autosave. Encerra-se ao submeter com sucesso, momento em que a nova Pessoa torna-se automaticamente a Pessoa selecionada (transição para modo Editar).
_Avoid_: Modo novo, modo criação, modo inserção

**Editar (modo)**:
Estado do formulário vinculado a uma Pessoa persistida; campos alterados são salvos automaticamente (~500 ms). Entra-se nesse modo ao clicar um card em Cadastradas, ao usar "+ Nova Pessoa"+cadastrar de novo, ou imediatamente após um Cadastrar bem-sucedido.
_Avoid_: Modo edição, modo visualização

**+ Nova Pessoa**:
Ação que leva o formulário de Editar para Cadastrar, limpando a seleção e cancelando autosave pendente. Único mecanismo para iniciar o cadastro de uma Pessoa adicional.
_Avoid_: Limpar, novo registro, criar nova

**Valor padrão**:
Valor de substituição configurável nas Configurações, usado para preencher marcadores de modelo que a Pessoa selecionada não fornece.
_Avoid_: Default, fallback, padrão