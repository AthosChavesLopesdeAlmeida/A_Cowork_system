# Guia do front-end (`apps/web`)

Este documento explica o front-end do Cowork: como ele está organizado, como ler cada parte, e por que cada decisão foi tomada. A ideia é que você consiga abrir qualquer arquivo e saber **onde ele se encaixa**, **de quem ele depende** e **como mudá-lo**.

> Os caminhos são relativos a `apps/web/src/`. Os nomes de arquivos e funções são os do código que foi escrito nas fases 6 e 7. Se você renomeou algo, ajuste ao ler.

---

## Sumário

1. [Como usar este guia](#1-como-usar-este-guia)
2. [Visão geral e stack](#2-visão-geral-e-stack)
3. [Estrutura de pastas](#3-estrutura-de-pastas)
4. [Conceitos do Next.js usados aqui](#4-conceitos-do-nextjs-usados-aqui)
5. [Como ler o código: do clique à tela](#5-como-ler-o-código-do-clique-à-tela)
6. [A camada de dados](#6-a-camada-de-dados)
7. [Autenticação no front-end](#7-autenticação-no-front-end)
8. [Componentes](#8-componentes)
9. [Permissões na interface](#9-permissões-na-interface)
10. [A página do board em detalhe](#10-a-página-do-board-em-detalhe)
11. [Tipos compartilhados e contratos](#11-tipos-compartilhados-e-contratos)
12. [Estilos](#12-estilos)
13. [Receitas: como mudar o código](#13-receitas-como-mudar-o-código)
14. [Armadilhas e depuração](#14-armadilhas-e-depuração)
15. [Glossário](#15-glossário)

---

## 1. Como usar este guia

Se você nunca mexeu no front-end, leia nesta ordem:

1. **Seções 2 a 4** para entender as peças e o vocabulário.
2. **Seção 5**, que acompanha um clique até a tela. É a seção que mais ajuda a "ler" o resto.
3. **Seção 6** (dados). É o coração do front-end: quase tudo o que a tela faz é ler ou alterar o cache de dados.
4. As demais seções servem de consulta.

Uma dica de leitura que vale para todo o projeto: **comece sempre pelo arquivo da página** (`app/**/page.tsx`) e vá descendo. A página monta componentes, os componentes chamam hooks, e os hooks chamam a API. Nunca o contrário.

---

## 2. Visão geral e stack

O front-end é uma aplicação **Next.js** que roda quase toda **no navegador**. O servidor do Next só entrega a casca (HTML e JavaScript). Os dados reais vêm da API NestJS, chamada direto pelo navegador.

| Tecnologia | Para que serve neste projeto |
|---|---|
| **Next.js 16 (App Router)** | Rotas por pastas, layouts, entrega das páginas |
| **React 19** | Os componentes e o estado local da tela |
| **TypeScript** | Tipos em todo o código, compartilhados com a API |
| **Tailwind CSS v4** | Estilos por classes utilitárias, com tema escuro |
| **TanStack Query** | Busca de dados, cache, atualizações otimistas |
| **dnd-kit** | Arrastar e soltar (tarefas e colunas) |
| **Zod** (`@cowork/shared`) | Validação dos formulários, com as mesmas regras da API |
| **socket.io-client** | Conexão em tempo real (explicada em `websockets.md`) |
| **fractional-indexing** | Calcula a posição de um card ao arrastar |

O que **não** existe de propósito: biblioteca de componentes pronta (os componentes são próprios), gerenciador de estado global (o cache do TanStack Query cumpre esse papel) e roteador à parte (o Next já faz isso).

---

## 3. Estrutura de pastas

```
apps/web/src/
├── app/                                  # Rotas (cada pasta vira uma URL)
│   ├── layout.tsx                        # Raiz: <html>, Providers
│   ├── globals.css                       # Tailwind, tema, animações
│   ├── (public)/                         # Páginas sem login
│   │   ├── page.tsx                      #   /            landing
│   │   ├── login/page.tsx                #   /login
│   │   └── register/page.tsx             #   /register
│   └── (protected)/                      # Páginas com login
│       ├── layout.tsx                    #   aplica o AuthGate
│       ├── account/page.tsx              #   /account
│       └── boards/
│           ├── page.tsx                  #   /boards          lista
│           └── [id]/
│               ├── layout.tsx            #   conexão em tempo real
│               ├── page.tsx              #   /boards/:id      o quadro
│               └── config/page.tsx       #   /boards/:id/config
│
├── lib/                                  # Lógica sem JSX
│   ├── api-client.ts                     # fetch + erros + sessão expirada
│   ├── utils.ts                          # cn(): junta classes do Tailwind
│   ├── form.ts                           # traduz erros do Zod
│   ├── format.ts                         # datas
│   ├── permissions.ts                    # o que cada papel pode ver/fazer
│   ├── board-utils.ts                    # ordenação, agrupamento, posição
│   ├── queries/                          # Hooks de dados (TanStack Query)
│   │   ├── auth.ts  boards.ts  members.ts
│   │   ├── columns.ts  tasks.ts  comments.ts  account.ts
│   └── realtime/                         # Cliente do WebSocket (ver websockets.md)
│       ├── socket.ts  events.ts  apply-event.ts
│
└── components/
    ├── providers.tsx                     # QueryClient + toasts
    ├── ui/                               # Peças genéricas, sem regra de negócio
    │   ├── button  input  password-input  textarea  select  field
    │   ├── alert  skeleton  icons  dialog  confirm-dialog  toast
    └── own/                              # Peças do Cowork
        ├── (compartilhadas) logo  avatar  role-badge  page-container
        │                    query-state  settings-card  auth-gate  app-header
        │                    auth-shell  login-form  register-form  registered-notice
        ├── landing/    # header-actions  landing-header  hero-mockup  landing-sections
        ├── boards/     # board-card  create-board-dialog  board-header
        │               # leave-board-button  board-settings-form  members-panel  danger-zone
        ├── board/      # board-view  board-column  task-card  task-dialog  comments-section
        │               # add-task-composer  add-column-composer  task-meta
        ├── account/    # delete-account-dialog
        └── realtime/   # board-realtime-provider  online-users
```

**Regra de ouro de onde cada coisa mora**

| Se o arquivo... | Ele fica em... |
|---|---|
| define uma URL | `app/` |
| fala com a API ou calcula algo, sem desenhar nada | `lib/` |
| é uma peça visual genérica (botão, campo, modal) | `components/ui/` |
| é uma peça visual que conhece o domínio (tarefa, board, membro) | `components/own/<área>/` |

**Dependências só vão para baixo.** `app/` usa `components/`, `components/` usa `lib/`, `lib/` não importa nada de `components/`. Se você se pegar importando um componente dentro de `lib/`, algo está no lugar errado.

---

## 4. Conceitos do Next.js usados aqui

### 4.1 Rotas por pastas

Cada pasta dentro de `app/` com um `page.tsx` vira uma URL. `app/(protected)/boards/[id]/config/page.tsx` responde em `/boards/<qualquer-id>/config`.

- `[id]` é um **segmento dinâmico**. O valor chega ao componente por `useParams()`.
- `(public)` e `(protected)` são **grupos de rota**: os parênteses fazem o nome **sumir da URL**. Servem só para agrupar páginas que compartilham um `layout.tsx`.

### 4.2 Layouts

Um `layout.tsx` envolve todas as páginas da pasta e das subpastas. Eles se aninham:

```
app/layout.tsx                     → <html>, Providers
 └─ (protected)/layout.tsx         → AuthGate (exige login, mostra o cabeçalho)
     └─ boards/[id]/layout.tsx     → BoardRealtimeProvider (conexão em tempo real)
         └─ page.tsx               → o quadro
```

É por isso que a proteção de login está escrita **uma vez só**: o `(protected)/layout.tsx` cobre todas as páginas logadas. E é por isso que a conexão em tempo real sobrevive à navegação entre `/boards/:id` e `/boards/:id/config`: o layout do `[id]` não é recriado ao trocar de página dentro dele.

### 4.3 Servidor × navegador (`'use client'`)

Por padrão, um componente do App Router roda **no servidor**. Um arquivo que começa com `'use client'` roda **no navegador** (e também é pré-renderizado no servidor, mas só ele tem estado, efeitos e eventos).

A regra prática deste projeto:

- **Precisa de `useState`, `useEffect`, `onClick`, hooks do TanStack Query ou dado da sessão?** Escreva `'use client'`.
- **É só texto e estrutura estática** (a maior parte da landing)? Deixe como componente de servidor.

Quase tudo na área logada é `'use client'`, porque depende da sessão e do cache de dados. Os `layout.tsx` ficam sem a diretiva e só renderizam um componente de cliente (por exemplo, `<AuthGate>`), para o layout continuar no servidor.

### 4.4 O aviso do Cache Components

O Next 16 vem com o recurso **Cache Components**, que valida em desenvolvimento se cada rota pode ser pré-renderizada. Duas situações geraram avisos neste projeto:

- **`searchParams` lido no servidor** (página de login): resolvido lendo `useSearchParams()` num componente de cliente, dentro de um `<Suspense>`.
- **Rotas dinâmicas inteiras de cliente** (`/boards/[id]`): resolvido com `export const instant = false` num `page.tsx` de servidor que só renderiza o componente de cliente.

Se algum aviso novo aparecer em outra rota, o padrão da correção é o mesmo.

---

## 5. Como ler o código: do clique à tela

Este é o exercício que mais ajuda. Vamos seguir **"criar uma tarefa"** do começo ao fim.

**1. A tela.** Em `components/own/board/add-task-composer.tsx`, o usuário digita um título e aperta Enter. O formulário chama `create.mutate({ columnId, title })`.

**2. O hook.** `create` vem de `useCreateTask(boardId)` em `lib/queries/tasks.ts`. Ele é um `useMutation` cuja função faz:

```ts
api.post<Task>(`/boards/${boardId}/tasks`, input)
```

**3. O cliente da API.** `api.post` (em `lib/api-client.ts`) monta o `fetch`: adiciona a URL base e `/api`, manda o corpo em JSON, inclui o cookie de sessão (`credentials: 'include'`) e um header `X-Mutation-Id` novo.

**4. A API.** O NestJS valida, grava no banco e devolve a tarefa criada (com `id`, `position` etc.).

**5. De volta ao hook.** O `onSuccess` do `useCreateTask` coloca a tarefa nova **no cache**:

```ts
queryClient.setQueryData<Task[]>(key, (old) => (old ? [...old, task] : [task]));
```

**6. A tela se atualiza sozinha.** O `BoardView` usa `useTasks(boardId)`, que lê o mesmo cache. Quando o cache muda, o React renderiza de novo, o `groupTaskIds` coloca a tarefa na coluna certa (ordenada por `position`) e o card aparece.

**7. Os outros usuários.** Em paralelo, a API emitiu o evento `task.created` pelo WebSocket. Os outros navegadores o recebem e executam o mesmo passo 5 no cache deles (veja `websockets.md`). O navegador de quem criou **ignora** esse evento, porque já fez o passo 5.

O desenho completo:

```
 [AddTaskComposer] ──mutate──▶ [useCreateTask] ──api.post──▶ [API NestJS]
        ▲                            │                            │
        │                      onSuccess                      resposta
        │                            ▼                            │
   re-renderiza ◀── [cache do TanStack Query] ◀──────────────────┘
        ▲
        └── [BoardView] lê o cache com useTasks()
```

**Resumo da leitura:** componente → hook (`lib/queries`) → `api-client` → API → cache → componente. A tela **nunca** guarda a lista de tarefas em um `useState` próprio. Ela lê o cache. Isso é o que permite que a resposta HTTP, um evento de WebSocket e uma atualização otimista alterem a mesma fonte de verdade.

---

## 6. A camada de dados

### 6.1 `lib/api-client.ts`

É um `fetch` com regras fixas. Todo acesso à API passa por ele.

```ts
api.get<T>(path, options?)
api.post<T>(path, body?, options?)
api.patch<T>(path, body?, options?)
api.delete<T>(path, body?, options?)
```

O que ele faz por você:

| Comportamento | Por quê |
|---|---|
| Prefixa `NEXT_PUBLIC_API_URL` + `/api` | O caminho nos hooks é só `/boards/...` |
| `credentials: 'include'` | Envia e recebe o cookie de sessão entre `localhost:3000` e `localhost:3001` |
| Corpo em JSON e `Content-Type` automático | Menos repetição |
| Resposta **204** devolve `undefined` | Exclusões e logout não têm corpo |
| Erro vira `ApiError` com `status`, `message`, `body` e `fieldErrors` | Um formato único de erro para toda a interface |
| Falha de rede vira `ApiError` com `status: 0` | "Servidor fora do ar" é um caso comum |
| **401 redireciona para `/login`** | Sessão expirada, revogada ou conta excluída, em qualquer tela |
| `skipAuthRedirect: true` desliga esse redirecionamento | No login, um 401 significa "senha errada", e não "sessão expirada" |
| Header `X-Mutation-Id` em tudo que não é `GET` | Evita aplicar o próprio evento de WebSocket (`websockets.md`) |

Funções auxiliares do mesmo arquivo:

- `getErrorMessage(error)` devolve um texto pronto para mostrar ao usuário (trata rede fora do ar, 429 e 5xx).
- `getFieldErrors(error)` devolve `{ campo: mensagem }`, para colocar embaixo de cada input.
- `isOwnMutation(id)` diz se um id de mutação foi gerado por esta aba.

### 6.2 TanStack Query: o vocabulário

| Termo | O que é |
|---|---|
| **Query** | Uma leitura (`GET`). Tem uma **chave** e uma função que busca o dado. O resultado fica em **cache**. |
| **Mutation** | Uma escrita (`POST`, `PATCH`, `DELETE`). Não tem cache próprio, mas altera o das queries. |
| **Query key** | Um array que identifica um dado no cache, como `['boards', '123', 'tasks']`. |
| **Cache** | Memória do navegador com o resultado das queries. É a fonte de verdade da tela. |
| **`staleTime`** | Por quanto tempo um dado é considerado fresco. Aqui, 30 segundos. Passado isso, ele é buscado de novo quando alguém o usa. |
| **Invalidar** | Marcar chaves como desatualizadas. Quem as usa busca de novo. |
| **`setQueryData`** | Escrever direto no cache, sem pedir nada à API. |
| **Atualização otimista** | Alterar o cache **antes** da resposta, e desfazer se der erro. |

O `QueryClient` é criado em `components/providers.tsx`, com duas decisões:

- `staleTime: 30_000`.
- **Retentativas só para falhas de rede e 5xx.** Erros 4xx (400, 403, 404...) não melhoram tentando de novo, então não são repetidos.

### 6.3 As chaves de cache

Todas as chaves de board saem de um objeto só (`boardKeys`, em `lib/queries/boards.ts`):

| Função | Chave | Conteúdo |
|---|---|---|
| `boardKeys.list()` | `['boards','list']` | Lista de boards do usuário |
| `boardKeys.detail(id)` | `['boards', id]` | Um board (com o papel do usuário) |
| `boardKeys.members(id)` | `['boards', id, 'members']` | Membros |
| `boardKeys.columns(id)` | `['boards', id, 'columns']` | Colunas |
| `boardKeys.tasks(id)` | `['boards', id, 'tasks']` | Todas as tarefas do board |
| `commentsKey(taskId)` | `['tasks', taskId, 'comments']` | Comentários de uma tarefa |
| `meQueryKey` | `['me']` | Usuário logado |

**Invalidação por prefixo.** O TanStack compara chaves pelo começo. `invalidateQueries({ queryKey: ['boards', id] })` invalida **o board, os membros, as colunas e as tarefas** de uma vez, porque todas começam com `['boards', id]`. Por isso as chaves são hierárquicas.

### 6.4 Os hooks, arquivo por arquivo

| Arquivo | Hooks | Observações |
|---|---|---|
| `auth.ts` | `useMe`, `useLogout` | `useMe({ silent: true })` não redireciona no 401 (páginas públicas) |
| `boards.ts` | `useBoards`, `useBoard`, `useCreateBoard`, `useUpdateBoard`, `useDeleteBoard`, `useLeaveBoard` | Sair do board = remover a si mesmo dos membros |
| `members.ts` | `useMembers`, `useAddMember`, `useChangeMemberRole`, `useRemoveMember`, `useTransferOwnership` | Transferir propriedade recarrega o board (o seu papel mudou) |
| `columns.ts` | `useColumns`, `useCreateColumn`, `useRenameColumn`, `useDeleteColumn`, `useMoveColumn` | Excluir coluna remove as tarefas dela do cache |
| `tasks.ts` | `useTasks`, `useCreateTask`, `useUpdateTask`, `useDeleteTask`, `useToggleCompletion`, `useMoveTask` | Concluir e mover são otimistas |
| `comments.ts` | `useComments`, `useAddComment`, `useDeleteComment` | Comentar e excluir são otimistas |
| `account.ts` | `useDeleteAccount` | Limpa o cache e vai para a landing |

### 6.5 Os três padrões de mutação

Quase toda mutação do projeto segue um destes três formatos. Reconhecer qual é qual facilita muito a leitura.

**Padrão A: invalidar.** Faz a escrita e manda recarregar a lista. É o mais simples e o mais seguro. Usado em criar board, adicionar membro, mudar papel.

```ts
onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.members(boardId) })
```

**Padrão B: usar a resposta.** A API devolve o objeto atualizado, e ele é colocado direto no cache, sem nova requisição. Usado em criar e editar colunas e tarefas.

```ts
onSuccess: (task) => queryClient.setQueryData<Task[]>(key, (old) => old?.map(t => t.id === task.id ? task : t))
```

**Padrão C: otimista.** Muda o cache **antes** de a API responder, guarda uma cópia do estado anterior (`snapshot`) e a restaura se houver erro. Usado em concluir tarefa, mover tarefa, mover coluna, comentar e excluir comentário.

```ts
onMutate: async (vars) => {
  await queryClient.cancelQueries({ queryKey: key });      // evita que uma busca em andamento sobrescreva
  const snapshot = queryClient.getQueryData(key);          // cópia para o rollback
  queryClient.setQueryData(key, /* aplica a mudança */);   // a tela já muda
  return { snapshot };
},
onError: (error, vars, context) => {
  queryClient.setQueryData(key, context?.snapshot);        // desfaz
  toast.error(...)
},
```

**Quando usar cada um?** Use o C onde a pessoa espera resposta imediata (arrastar, marcar). Use o A quando o resultado depende de regras do servidor que o navegador não conhece. O B fica no meio.

Duas variações do C no projeto:

- **`useMoveTask` e `useMoveColumn` devolvem uma função**, e não o objeto de mutação. Isso porque o cache precisa ser alterado de forma **síncrona** no instante em que o arraste termina, para o card não "piscar" na posição antiga. O `onMutate` do TanStack é assíncrono, e esse intervalo seria visível.
- **`useAddComment` cria um comentário provisório** com `id: 'temp-...'`. A tela mostra o comentário na hora (com "enviando..."), e quando a mutação termina, a lista é recarregada e o provisório dá lugar ao real.

---

## 7. Autenticação no front-end

O front-end **não guarda token nenhum**. A sessão vive em um cookie `httpOnly`, que o JavaScript não consegue ler. O navegador o envia sozinho a cada requisição. O front-end só precisa saber **"existe sessão ou não?"**, e descobre isso perguntando `GET /me`.

### 7.1 Os atores

| Peça | Papel |
|---|---|
| `useMe()` | Pergunta quem está logado (chave `['me']`) |
| `AuthGate` (`components/own/auth-gate.tsx`) | Protege a área logada: espera o `/me`, mostra o cabeçalho, trata erros |
| `AuthShell` (`components/own/auth-shell.tsx`) | Moldura das páginas de login e register. Se já houver sessão, manda para `/boards` |
| `LoginForm` e `RegisterForm` | Formulários |
| `api-client` | Em qualquer 401 fora do login, leva para `/login` |

### 7.2 Os fluxos

**Abrir uma página logada sem sessão**

```
/boards ──▶ (protected)/layout ──▶ AuthGate ──▶ useMe() ──▶ GET /me ──▶ 401
                                                                         │
                  api-client: redirectToLogin()  ◀───────────────────────┘
```

Enquanto o `/me` carrega, o `AuthGate` mostra "Carregando...". **Os filhos só são montados depois de o usuário ser confirmado**, senão cada página dispararia as próprias requisições sem sessão e receberia 401 em todas.

**Login**

1. `LoginForm` valida com `loginSchema` (o mesmo Zod da API).
2. `POST /auth/login` com `skipAuthRedirect: true`. O cookie é gravado pelo navegador.
3. `onSuccess`: `queryClient.setQueryData(meQueryKey, user)` e `router.replace('/boards')`. O usuário já está no cache, então o `/boards` abre com o nome no cabeçalho, sem outra requisição.

**Cadastro.** A API cria a conta mas não abre a sessão. O `RegisterForm` encadeia dois pedidos: `POST /auth/register` e logo depois `POST /auth/login`. Se o segundo falhar (por exemplo, limite de tentativas), vai para `/login?registered=1`, onde um aviso verde diz "Conta criada!".

**Logout.** `useLogout` chama `POST /auth/logout` e, **tendo dado certo ou não**, limpa o cache inteiro (`queryClient.clear()`, para o próximo usuário do mesmo navegador não ver dados do anterior) e vai para `/login`.

### 7.3 Por que a proteção fica no navegador

A proteção real é da API: qualquer rota sem sessão responde 401. O `AuthGate` é uma **conveniência de interface**. Ele evita mostrar uma tela quebrada e redireciona. Ninguém obtém dados sem sessão, mesmo que consiga ver a casca da página.

---

## 8. Componentes

### 8.1 `components/ui/`: as peças genéricas

Não sabem nada de boards ou tarefas. Podem ser copiadas para outro projeto.

| Componente | O que faz | Detalhe que vale conhecer |
|---|---|---|
| `Button` + `buttonStyles` | Botão com variantes (`primary`, `secondary`, `ghost`, `danger`), tamanhos e `loading` | `buttonStyles()` devolve só as classes, para dar cara de botão a um `<Link>` |
| `Input`, `Textarea`, `Select` | Campos de formulário | Aceitam `invalid` para a borda vermelha |
| `PasswordInput` | Campo de senha com botão de mostrar/ocultar | |
| `Field` | Rótulo + campo + mensagem de erro/ajuda | **Render prop**: veja a seção 8.3 |
| `Alert` | Caixa de aviso (`error`, `success`, `info`) | |
| `Skeleton` | Bloco cinza pulsante enquanto carrega | |
| `icons` | Ícones SVG inline | Nada de pacote de ícones |
| `Dialog` | Modal | Usa o elemento nativo `<dialog>` |
| `ConfirmDialog` | Modal de confirmação | Pode exigir que se digite um texto (ex.: o nome do board) |
| `Toast` | Avisos temporários no canto da tela | `useToast().success/error` |

### 8.2 `components/own/`: as peças do Cowork

**Estrutura da área logada**

| Componente | Papel |
|---|---|
| `AuthGate` | Protege e envolve toda a área logada |
| `AppHeader` | Cabeçalho: logo, navegação, nome do usuário, botão Sair |
| `PageContainer` | Largura e espaçamento padrão das páginas (`default`, `narrow`, `wide`) |
| `QueryState` (`ErrorState`, `NotFoundState`) | Os estados de erro e de "não encontrado" |
| `SettingsCard` | Cartão de seção das telas de configuração e conta |
| `Avatar`, `RoleBadge` | Círculo com iniciais (a cor sai de um hash do nome) e selo do papel |

**Boards (`own/boards/`)**

| Componente | Papel |
|---|---|
| `BoardCard` | Cartão de um board na listagem |
| `CreateBoardDialog` | Modal de criar board |
| `BoardHeader` | Cabeçalho da página do board (título, papel, online, configurações, sair) |
| `BoardSettingsForm` | Editar nome e descrição (só o owner) |
| `MembersPanel` | Lista de membros, adicionar, trocar papel, remover, transferir propriedade |
| `DangerZone` | Excluir o board (owner) ou sair dele |
| `LeaveBoardButton` | Botão de sair, com confirmação |

**Quadro (`own/board/`)**: detalhado na seção 10.

**Páginas que só orquestram.** As páginas em `app/` são curtas: carregam o dado, tratam carregando e erro, e entregam o dado pronto a componentes. Exemplo (`boards/page.tsx`): chama `useBoards()`, mostra `Skeleton` enquanto carrega, `ErrorState` se falhar, o estado vazio se não houver boards, e uma grade de `BoardCard` caso contrário.

### 8.3 Formulários

**`Field` com render prop.** O `Field` precisa ligar o rótulo ao campo (`id`/`htmlFor`) e a mensagem de erro (`aria-describedby`), para leitores de tela. Como ele gera o `id`, passa os atributos prontos por uma função:

```tsx
<Field label="Email" error={errors.email}>
  {(field) => <Input {...field} value={email} onChange={...} />}
</Field>
```

O `{...field}` espalha `id`, `invalid` e `aria-describedby` no campo.

**Validação em duas camadas**

1. **No navegador**, antes de enviar: `schema.safeParse(values)` com o Zod do `@cowork/shared`. Os erros em inglês do Zod viram mensagens em português com `translateIssues` (`lib/form.ts`), usando um mapa `campo → tipo de erro → texto` que cada formulário define.
2. **Na API**, ao responder 400: o `api-client` coloca os erros em `fieldErrors`, e `getFieldErrors` os entrega no formato `{ campo: mensagem }`.

Como o schema é **o mesmo** nos dois lados, o que passa no navegador quase sempre passa na API. A segunda camada pega o resto.

**Erros que não são de campo** (rede fora do ar, 500, 429) aparecem num `Alert` no topo do formulário, via `getErrorMessage`.

### 8.4 Dialogs e toasts

**`Dialog`** usa o `<dialog>` nativo do HTML. O navegador cuida do foco preso dentro do modal, do Esc para fechar e do fundo inerte. O componente acrescenta: fechar ao clicar no fundo (só se o clique começou e terminou ali), trava da rolagem da página com um contador (para dois modais abertos ao mesmo tempo não se atrapalharem), e foco inicial no primeiro campo com o atributo `data-autofocus`.

Um detalhe importante: **os filhos só existem enquanto o dialog está aberto** (`{open && ...}`). Por isso, formulários dentro de dialogs começam limpos a cada abertura, sem código de "resetar".

**`Toast`** usa a **Popover API** do navegador, que coloca o aviso na camada mais alta da tela, acima até de modais abertos. O `ToastProvider` fica em `providers.tsx`, e qualquer componente chama `useToast()`.

---

## 9. Permissões na interface

Tudo está em `lib/permissions.ts`:

```ts
permissions(role) → { isOwner, isStaff, canEditBoard, canManage, canOpenConfig, canLeave }
```

| Campo | Vale para | Usado para |
|---|---|---|
| `isOwner` | owner | trocar papéis, transferir, excluir o board |
| `isStaff` / `canManage` | owner e manager | criar, editar, excluir e arrastar colunas e tarefas |
| `canOpenConfig` | owner e manager | botão e acesso à página de configurações |
| `canLeave` | manager e member | botão "Sair do board" (o owner precisa transferir antes) |

Os componentes consultam essas flags para **esconder** o que a pessoa não pode fazer: a alça de arrastar, os botões de editar e excluir, o formulário de nova tarefa, o seletor de papel.

> **Isto é conveniência, não segurança.** Esconder um botão não impede ninguém de chamar a API. Quem barra de verdade é a API, com o `BoardRoleGuard` e as regras dos services. Se o front-end errar uma permissão, o pior caso é um botão que mostra um erro 403.

O papel vem do board (`useBoard(id).data.role`). Quando o papel de alguém muda por outra pessoa, o evento de WebSocket `member.updated` recarrega o board, e a interface se ajusta sem recarregar a página.

---

## 10. A página do board em detalhe

É o código mais denso do projeto. Esta seção o decompõe.

### 10.1 Os componentes e quem chama quem

```
boards/[id]/page.tsx
 ├─ useBoard(id)                       carrega o board (e o papel)
 ├─ BoardHeader                        título, selo, online, configurações
 └─ BoardView                          o quadro
     ├─ useColumns / useTasks          dados (cache)
     ├─ DndContext                     o "motor" do arrastar e soltar
     │   ├─ SortableContext (colunas)
     │   │   └─ BoardColumn  ×N
     │   │       ├─ SortableContext (tarefas da coluna)
     │   │       │   └─ SortableTaskCard  ×N   → TaskCardView
     │   │       └─ AddTaskComposer
     │   ├─ AddColumnComposer
     │   └─ DragOverlay                a "cópia" que acompanha o mouse
     └─ TaskDialog                     detalhes da tarefa (modal)
         └─ CommentsSection
```

### 10.2 Dados e agrupamento

`BoardView` lê colunas e tarefas e prepara três coisas (todas em `useMemo`):

- `columns`: as colunas **ordenadas por posição** (`sortByPosition`).
- `tasksById`: um `Map` de id para tarefa, para achar uma tarefa rápido.
- `baseItems`: um objeto `{ idDaColuna: [idsDasTarefasEmOrdem] }`, feito por `groupTaskIds`.

**Por que ordenar no front-end?** A API já devolve ordenado, mas depois de uma atualização otimista ou de um evento de WebSocket o cache muda, e a ordem precisa ser recalculada. `sortByPosition` compara as posições **como texto, byte a byte** (o equivalente do `COLLATE "C"` da API) e desempata pelo `id`. Se o navegador e o banco ordenassem de formas diferentes, os cards pulariam de lugar ao recarregar.

### 10.3 Posições: o que é "fractional indexing"

Cada coluna e cada tarefa tem um campo `position`, que é um **texto** como `"a0"`, `"a1"`, `"a0V"`. Ordenar por esse texto dá a ordem na tela. Para inserir um item **entre** dois outros, gera-se um texto que fica entre os dois (`generateKeyBetween(anterior, próximo)`), sem mexer em nenhum outro item.

```
Antes:   t1 = "a0"   t2 = "a1"   t3 = "a2"
Mover t3 para entre t1 e t2:
         nova posição de t3 = generateKeyBetween("a0", "a1") = "a0V"
Depois:  t1 = "a0"   t3 = "a0V"   t2 = "a1"      (só t3 foi alterada)
```

Sem isso, mover um card obrigaria a renumerar todos os seguintes.

**Quem decide a posição final é a API.** O navegador **não envia a posição**. Envia **quem ficou antes e quem ficou depois** do card (`prevTaskId` e `nextTaskId`, com `null` nas pontas). A API lê as posições reais desses dois no banco e calcula a chave. Se o navegador mandasse a posição, qualquer cliente poderia gravar uma ordem arbitrária.

O navegador também calcula uma posição, mas **só para a atualização otimista** (`positionBetween` em `board-utils.ts`). Quando a resposta chega, a posição oficial da API substitui a calculada.

### 10.4 Como funciona o arrastar e soltar

`dnd-kit` é uma biblioteca de peças. Os conceitos:

| Conceito | No projeto |
|---|---|
| **`DndContext`** | Envolve tudo o que participa do arraste. Recebe os "ouvintes" (`onDragStart`, `onDragOver`, `onDragEnd`) |
| **Sensors** | Como o arraste começa: `MouseSensor` (move 5px), `TouchSensor` (segura 150ms, para não brigar com a rolagem) e `KeyboardSensor` (espaço e setas) |
| **`SortableContext`** | Declara uma lista ordenável. Há uma para as colunas e uma por coluna para as tarefas |
| **`useSortable`** | Torna um item arrastável e ordenável. Devolve props para o elemento e para a **alça** |
| **Alça (activator)** | O botão com os seis pontinhos. Só ele inicia o arraste |
| **Collision detection** | A regra que diz "sobre qual item/coluna o card está agora" |
| **`DragOverlay`** | A cópia do card que acompanha o mouse (o original fica esmaecido) |

**Por que só a alça arrasta?** O corpo do card já faz outras coisas (o título abre o dialog, o círculo conclui). Separar a alça elimina conflitos de clique, e ela também funciona pelo teclado.

**O estado provisório do arraste.** O ponto mais sutil do arquivo. Enquanto você arrasta uma tarefa, o cache **não é alterado**. O que muda é um estado local, `dragItems`, com a disposição provisória `{ coluna: [ids] }`. A lista usada para desenhar é `dragItems ?? baseItems`.

1. `onDragStart`: copia `baseItems` para `dragItems`.
2. `onDragOver`: quando o card passa para **outra coluna**, move o id dele de uma lista para a outra dentro de `dragItems`. O card "salta" de coluna na tela, ainda sem salvar nada.
3. `onDragEnd`: lê a disposição final em `dragItems`, descobre os vizinhos, e **só então** chama o `moveTask`.
4. Em qualquer caso, `dragItems` volta a `null`, e a tela volta a desenhar do cache.

Soltar **fora** de qualquer coluna cancela: o card volta ao lugar de origem, e nada é enviado.

**Do soltar ao salvar**

```
Coluna A: [t1, t2, t3]       arrasta t3 para entre t1 e t2
Disposição final:            [t1, t3, t2]
Índice de t3: 1              prevTaskId = t1, nextTaskId = t2
        │
        ▼
moveTask({ taskId: t3, columnId: A, prevTaskId: t1, nextTaskId: t2 })
   1. grava a posição otimista no cache (síncrono) → o card já está certo
   2. PATCH /tasks/t3/position  { columnId, prevTaskId, nextTaskId }
   3. sucesso: a tarefa devolvida pela API substitui a otimista
      erro:    restaura o snapshot, mostra o toast, recarrega a lista
```

Se nada mudou (o card voltou ao mesmo lugar), nenhuma requisição é feita.

**Colunas** funcionam igual, só que sem o estado provisório: o `SortableContext` de colunas já reordena visualmente durante o arraste, e `onDragEnd` calcula os vizinhos com `arrayMove` e chama `moveColumn`.

**Detector de colisão.** O `collisionDetection` customizado trata dois casos: arrastando uma coluna, só importam as outras colunas; arrastando uma tarefa, usa o ponteiro para achar a coluna e, dentro dela, a tarefa mais próxima. Há um truque (`recentlyMoved`) que usa o último alvo conhecido logo depois de trocar de coluna, porque o layout muda naquele instante e a detecção piscaria.

**Acessibilidade.** O arraste funciona só com teclado (alça focada, espaço para pegar, setas para mover, espaço para soltar, Esc para cancelar), e as `announcements` narram cada passo para leitores de tela, em português.

### 10.5 O dialog da tarefa

`TaskDialog` abre quando `selectedTaskId` tem valor. Ele **lê a tarefa do cache** (`tasksById.get(selectedTaskId)`), e não de uma cópia, por isso mostra mudanças vindas de outras pessoas ao vivo (ex.: a tarefa foi concluída).

- **Owner e manager:** formulário editável. O envio monta um `patch` **só com os campos que mudaram**. Descrição e data vazias viram `null`, que na API significa "limpar o campo".
- **Member:** versão de leitura (título, selo, data, descrição) e comentários.

### 10.6 Datas

A data de entrega é um **dia**, e não um instante. Na API ela é gravada à meia-noite UTC. Se o navegador a exibisse no fuso do Brasil, `2026-12-31` apareceria como dia 30. Por isso `formatDueDate` formata com `timeZone: 'UTC'`, e `isOverdue` compara o texto `AAAA-MM-DD` com o dia local de hoje. O campo do formulário (`<input type="date">`) já trabalha com `AAAA-MM-DD`.

### 10.7 Comentários

`CommentsSection` usa os hooks de comentários. O que vale notar:

- A lista é ordenada por `createdAt` no navegador.
- Comentário novo é otimista (aparece com 60% de opacidade e "enviando...").
- Pode apagar quem é o **autor** ou quem **modera** (owner e manager). `authorId` nulo significa conta excluída: aparece como "Usuário removido", e só moderadores apagam.
- Ctrl + Enter envia.

---

## 11. Tipos compartilhados e contratos

O pacote `@cowork/shared` tem dois tipos de coisa, ambos usados pelo front-end e pela API:

**`schemas/` (Zod)**: regras de validação (`loginSchema`, `registerSchema`...). Os formulários usam as mesmas regras da API.

**`types/` (TypeScript)**: os formatos das respostas (`Board`, `Column`, `Task`, `Member`, `TaskComment`, `PublicUser`). Datas são `string`, porque o JSON não tem `Date`.

> **Cuidado:** o front-end e a API leem esse pacote **compilado** (`dist/`). Alterou um tipo ou schema? Rode `npm run build -w @cowork/shared` e reinicie quem usa. Sem o build, o editor continua enxergando o formato antigo.

Os tipos de resposta são **escritos à mão** e podem divergir do que a API devolve. Quando uma tela mostra `undefined` onde deveria haver dado, o primeiro passo é abrir a aba **Rede** do navegador e comparar a resposta real com o tipo.

---

## 12. Estilos

**Tailwind v4.** As classes ficam no JSX (`className="flex items-center gap-2"`). Alguns pontos:

- **Tema escuro:** acompanha o sistema operacional. Cada cor tem uma variante `dark:` (`bg-white dark:bg-neutral-900`).
- **`cn()`** (`lib/utils.ts`) junta classes condicionais e resolve conflitos (a última vence): `cn('p-2', ativo && 'bg-indigo-600', className)`.
- **Paleta:** `indigo` e `violet` como cor de marca, `neutral` para texto e bordas, `red`, `amber` e `emerald` para estados.
- **Animação de entrada** (`animate-fade-up`) está definida em `globals.css`, e só vale para quem não pediu menos movimento (`motion-safe:`).
- **Valores arbitrários** entre colchetes, como `max-w-[96rem]` ou `[animation-delay:80ms]`, servem quando a escala padrão não tem o valor.

**Componentes com variantes** (como o `Button`) guardam as classes de cada variante num objeto (`VARIANTS`, `SIZES`) e escolhem por prop. É o padrão para adicionar uma variante nova: acrescente uma chave ao objeto.

---

## 13. Receitas: como mudar o código

### 13.1 Adicionar uma página logada

1. Crie `app/(protected)/<nome>/page.tsx`. Ela já herda o login e o cabeçalho.
2. Use `PageContainer` para a largura.
3. Busque os dados com um hook de `lib/queries/` e trate `isPending`, `isError` e o estado vazio.
4. Se for navegável, acrescente o link no `AppHeader`.

### 13.2 Adicionar uma consulta ou mutação

1. Escolha a chave (acrescente em `boardKeys` se for de um board).
2. Escreva o hook em `lib/queries/<arquivo>.ts`, com `api.get/post/patch/delete`.
3. Escolha o padrão de mutação (A, B ou C da seção 6.5).
4. Se o dado também muda por WebSocket, acrescente o handler em `lib/realtime/apply-event.ts`.

### 13.3 Acrescentar um campo à tarefa (exemplo: "estimativa")

1. **API:** coluna no schema do banco, migration, DTO e service.
2. **`@cowork/shared`:** campo em `types/task.ts` e no schema Zod do formulário. Rode o build.
3. **Front-end:** `TaskPatch` (em `lib/queries/tasks.ts`), o campo no `TaskDialog` (estado, `dirty`, montagem do `patch`) e, se aparecer no card, o `TaskCardView`.
4. Nada precisa mudar no cache nem no WebSocket: a tarefa inteira é substituída por `id`.

### 13.4 Mostrar um botão só para managers

```tsx
const can = permissions(board.role);
{can.canManage && <Button>Ação de manager</Button>}
```

Crie uma flag nova em `permissions()` se a regra for específica, em vez de comparar `board.role` solto pelo código.

### 13.5 Criar um componente genérico

Se não sabe nada de boards e tarefas, vai em `components/ui/`. Receba `className` como prop e use `cn()` para combiná-la, para quem usar poder ajustar o espaçamento.

---

## 14. Armadilhas e depuração

### Onde olhar quando algo dá errado

| Sintoma | O que verificar |
|---|---|
| A tela mostra `undefined` ou quebra ao ler um campo | Aba **Rede** do navegador: a resposta tem o formato do tipo? Uma resposta com `[ ... ]` onde se espera `{ ... }` indica um `select` sem `const [item] =` na API |
| URL com `/undefined/` nas requisições | Um id vazio: o dado de que ele depende (por exemplo, o board) não carregou ou veio no formato errado |
| Uma correção "não faz efeito" | O servidor está travado num erro de compilação, ou os pacotes `shared`/`db` não foram rebuildados |
| Cai no `/login` sem querer | Um 401 em qualquer requisição leva ao login. Veja qual requisição o devolveu |
| Mutação "funciona" mas a lista não muda | A chave de cache usada no hook não é a mesma que a tela lê |
| Evento de outra pessoa não aparece | Veja `websockets.md` |
| Aviso do Next sobre "blocking route" ou "instant navigation" | Seção 4.4 |

### Ferramentas

- **Aba Rede (F12):** mostra cada requisição, seu status e corpo. É a ferramenta mais útil de todas.
- **Console:** erros de JavaScript e avisos do React.
- **React Query Devtools** (opcional, `@tanstack/react-query-devtools`): mostra o cache, as chaves e quais estão desatualizadas.
- **Modo estrito do React em desenvolvimento:** monta os efeitos duas vezes, então algo pode abrir, fechar e abrir de novo (conexão de WebSocket, por exemplo). Em produção isso não acontece.

### Erros clássicos já vistos neste projeto

1. **Ler o cache sem tratar `undefined`.** O cache pode estar vazio. Use `old?.map(...)`, não `old.map(...)`.
2. **Mutar o cache em vez de substituir.** `setQueryData` precisa devolver um **novo** array/objeto, nunca alterar o existente.
3. **Esquecer o `'use client'`** num componente que usa hooks. O erro do Next é explícito.
4. **Usar o `api-client` em componentes de servidor.** O `fetch` do servidor não leva o cookie do navegador, e tudo daria 401.

---

## 15. Glossário

| Termo | Significado |
|---|---|
| **App Router** | O sistema de rotas por pastas do Next.js |
| **Route group** | Pasta entre parênteses: agrupa sem entrar na URL |
| **Layout** | Componente que envolve as páginas de uma pasta |
| **Client component** | Componente com `'use client'`: tem estado e roda no navegador |
| **Hook** | Função do React (`useState`, `useEffect`, `useMe`...) |
| **Query / Mutation** | Leitura / escrita de dados na API, via TanStack Query |
| **Cache** | Memória do TanStack Query com os dados já buscados |
| **Query key** | O "endereço" de um dado no cache |
| **Invalidar** | Marcar um dado como desatualizado, para ser buscado de novo |
| **Atualização otimista** | Mudar a tela antes da resposta, e desfazer em caso de erro |
| **Rollback** | O desfazer da atualização otimista |
| **Snapshot** | Cópia do cache antes de uma atualização otimista |
| **Render prop** | Componente que recebe uma função como filho (o `Field`) |
| **Sensor** (dnd-kit) | Dispositivo que inicia o arraste: mouse, toque ou teclado |
| **Alça** | O botão pelo qual se arrasta um card |
| **Fractional index** | Texto que ordena itens e permite inserir entre dois sem renumerar |
| **Vizinhos** | O item anterior e o seguinte a uma posição |
| **Skeleton** | Esqueleto cinza mostrado enquanto os dados carregam |
| **Toast** | Aviso temporário no canto da tela |
| **Idempotente** | Que dá o mesmo resultado se repetido (aplicar o mesmo evento duas vezes não duplica nada) |