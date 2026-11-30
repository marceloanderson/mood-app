# Como publicar no Vercel

O projeto já está preparado para a Vercel: durante o build, a Vercel define a variável `VERCEL`,
e o `vite.config.ts` passa a gerar a saída no formato de funções serverless da Vercel
(`.vercel/output`). Fora da Vercel — inclusive no preview do Lovable — o build continua no formato
padrão. Nenhuma outra configuração é necessária.

## Opção 1 — Subir o projeto pelo painel da Vercel (via Git)

1. Crie um repositório Git vazio (GitHub, GitLab ou Bitbucket) e envie o conteúdo deste ZIP:
   ```sh
   git init
   git add .
   git commit -m "Termômetro de Sentimentos"
   git branch -M main
   git remote add origin <URL_DO_SEU_REPOSITÓRIO>
   git push -u origin main
   ```
2. Em [vercel.com/new](https://vercel.com/new), importe esse repositório.
3. As opções sugeridas já funcionam: **Build Command** = `npm run build`,
   **Install Command** = `npm install` (se houver `bun.lock`, a Vercel usa Bun).
4. Clique em **Deploy**. A Vercel detecta a saída gerada em `.vercel/output` automaticamente.

## Opção 2 — Vercel CLI (sem Git)

```sh
npm install -g vercel
cd pasta-do-projeto
vercel        # deploy de pré-visualização
vercel --prod # deploy de produção
```

## Testar antes de publicar

```sh
npm install
npm run build      # gera .vercel/output no formato da Vercel
npm run preview    # abre o app gerado em http://localhost:4173
```

Para conferir o build exatamente como a Vercel faz:

```sh
VERCEL=1 npm run build
```

## Observações

- **Sem variáveis de ambiente**: o app não usa chaves nem banco de dados; nada precisa ser
  configurado em Settings → Environment Variables.
- **Os registros ficam no navegador de cada pessoa** (armazenamento local). Cada visitante vê os
  próprios registros e os 5 exemplos iniciais da equipe. Para que o time inteiro compartilhe os
  mesmos dados, é preciso adicionar um banco de dados.
- **Rotas**: o app é renderizado no servidor e todas as rotas funcionam direto pela URL da Vercel,
  sem arquivos de redirecionamento.
- **Testes**: `npm test` roda a suíte do Vitest.
