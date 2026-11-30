# 🌡️ Termômetro de Sentimentos (Planning Poker de Clima de Equipe)

Uma aplicação web colaborativa em tempo real inspirada no Planning Poker Online, projetada especialmente para dinâmicas ao vivo em reuniões de equipe (Google Meet, Zoom, Microsoft Teams) e 100% otimizada para deploy na Vercel com TanStack Start / React 19 / TypeScript / Tailwind CSS.

---

## 🚀 Funcionalidades Principais

### 1. Zero Atrito (Sem Login Obrigatório)

- **Lobby Minimalista (`/`)**: Crie uma sala em 1 clique informando apenas seu nome, nome da sala/equipe e o modo de revelação.
- **Identidade Automática**: O criador é automaticamente salvo no `localStorage` como **Facilitador (Host)**.
- **Link Direto (`/room/:roomId`)**: Participantes que acessam pelo link recebem um modal amigável ("Digite seu nome para entrar na sala") e entram instantaneamente.

### 2. A Sala ao Vivo (Otimizada para Compartilhamento de Tela)

- **Header da Sala (`RoomHeader`)**:
  - Nome da sala, contador dinâmico de participantes online com indicador pulsante.
  - Botão **"Copiar Link de Convite"** com feedback instantâneo.
  - Badge indicando o modo atual (Oculto vs Aberto) e alternador de papel para testes (Host ↔ Participante).
- **Mesa da Equipe (`ParticipantCard`)**:
  - **Estado 1 (Aguardando Voto)**: Card tracejado com avatar e status animado _"Escolhendo..."_.
  - **Estado 2 (Voto Registrado - Modo Oculto)**: Card sólido estilo verso de carta de poker com selo verde _"Pronto ✓"_, sem revelar o sentimento.
  - **Estado 3 (Revelado ou Modo Aberto)**: Transição suave exibindo o emoji grande, rótulo temático colorido e prévia do desabafo/motivo.
- **Controles do Facilitador (Host)**:
  - Botão principal **"Revelar Sentimentos"** (ativo assim que pelo menos 1 pessoa votar).
  - Botão **"Nova Rodada / Resetar"** após revelação para rodadas subsequentes sem desconectar ninguém.
- **Modo Discussão / Spotlight (`MoodSpotlightModal`)**:
  - Ao clicar no card de qualquer participante com voto revelado, abre o painel em destaque para conduzir a conversa durante a chamada, com navegação (Anterior / Próximo).
- **Meu Painel de Voto (`MoodDock`)**:
  - Dock fixo inferior com 6 sentimentos:
    1. 🚀 **Motivado** (Azul)
    2. 😁 **Feliz** (Verde)
    3. 😐 **Normal** (Cinza)
    4. 😮‍💨 **Cansado** (Laranja)
    5. 🤯 **Estressado** (Vermelho)
    6. 😢 **Triste** (Roxo)
  - Campo expansível para registrar o motivo/desabafo opcional e botão "Confirmar Sentimento", permitindo alterar o voto antes de revelar.
- **Termômetro Geral (`TeamThermometerBar`)**:
  - Barra de progresso segmentada com a porcentagem geral de sentimentos da equipe e resumo visual rápido.

---

## 🧪 Simulação e Teste Imediato (Offline & Multi-Aba)

- **Participantes Simulados**: Cada nova sala já é iniciada com 3 participantes simulados ("Ana S.", "Carlos M.", "Diana L.") com votos registrados para testes imediatos.
- **Botão "Simular novo voto"**: Botão flutuante para adicionar novos participantes e votos instantaneamente.
- **Sincronização em Tempo Real (Cross-Tab)**: Utiliza a API nativa `BroadcastChannel` e eventos de `storage` do navegador. Se você abrir duas abas com o mesmo link da sala, os votos e o comando de revelar sincronizam em tempo real!

---

## 🔌 Integração com Supabase Realtime

A camada de dados foi desacoplada em `src/lib/room-storage.ts` e `src/hooks/use-room-state.ts`. Para conectar o Supabase Realtime entre dispositivos remotos diferentes:

1. Instale `@supabase/supabase-js`.
2. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Substitua o `broadcastRoomUpdate` e `subscribeToRoomUpdates` por um canal Supabase (`supabase.channel('room:' + roomId)`).

---

## 🛠️ Comandos de Desenvolvimento

```sh
# Instalar dependências
yarn install # ou npm install

# Iniciar servidor local de desenvolvimento
yarn dev

# Executar suíte de testes (Vitest)
yarn test

# Build de produção (compatível com SSR e Vercel)
yarn build
```
