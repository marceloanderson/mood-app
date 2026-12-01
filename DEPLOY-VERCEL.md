# 🚀 Como Publicar no Vercel (com Persistência Multi-Dispositivo)

O projeto está preparado para a Vercel com **TanStack Start**, gerando automaticamente funções serverless (`.vercel/output`).

---

## 👥 Como Funciona a Dinâmica em Tempo Real entre Múltiplos Notebooks

1. **Facilitador (Host)**:
   - Acessa o link da aplicação no seu notebook e cria a sala (ex: `/room/retro-sprint-42-x7k9`).
   - O formulário envia os dados para o **Servidor**, que grava a sala e define o ID do criador como `hostId`.
   - Copia o link e envia no chat da reunião (Google Meet, Zoom, Teams).

2. **Participantes da Equipe**:
   - Cada participante abre o link no seu próprio computador/celular.
   - O servidor identifica que o participante não é o Host e solicita apenas o nome para entrar.
   - Os participantes escolhem seus sentimentos no dock inferior e aguardam o Facilitador.

3. **Segurança e Papéis no Servidor**:
   - **Somente o Facilitador (Host)** possui os botões de **"Revelar Sentimentos"** e **"Nova Rodada"**.
   - Os demais participantes visualizam um status claro: _"Aguardando o facilitador revelar..."_.
   - A regra é validada tanto no frontend quanto no backend (o servidor rejeita chamadas de revelação feitas por participantes que não sejam o Host).

---

## 🗄️ Persistência Global na Vercel (Vercel KV / Upstash Redis)

O servidor do app (`src/lib/room-store.server.ts`) já vem com suporte nativo via HTTP REST a **Vercel KV** e **Upstash Redis** (sem necessidade de instalar dependências pesadas adicionais).

### Ativação em 1 Clique no Painel da Vercel:

1. No painel do seu projeto na Vercel:
   - Vá na aba **Storage**.
   - Clique em **Create Database** e selecione **KV** (ou **Upstash Redis** no Marketplace).
   - Escolha o nome e clique em **Create**.
   - Na tela seguinte, clique em **Connect to Project** e selecione este projeto.
2. Pronto! A Vercel automaticamente injeta as variáveis de ambiente necessárias:
   - `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`).
3. O servidor passará a persistir todas as salas, votos e comentários diretamente no KV em tempo real!

_(Nota: Enquanto o Storage não for conectado, o app utiliza um fallback de memória no servidor, permitindo testes locais e em instâncias únicas sem qualquer erro)._

---

## 📦 Como Fazer o Deploy

### Opção 1 — Via Git (Recomendado)

```sh
git add .
git commit -m "feat: persistencia server-side e controle de host na Vercel"
git push origin main
```

A Vercel fará o build e o deploy automaticamente.

### Opção 2 — Via Vercel CLI

```sh
vercel --prod
```

### Testar Localmente Antes de Publicar

```sh
yarn dev    # Servidor de desenvolvimento
yarn test   # Testes automatizados (24 testes)
yarn build  # Build completo de produção (client + SSR)
```
