# Arfeni — React + Vite

Projeto em JavaScript, React e Vite, com arquivos JSX e CSS separados.

## Rodar no Windows / VS Code

1. Instale o Node.js com npm, se ainda não tiver.
2. Extraia o ZIP e abra a pasta `arfeni-react` no VS Code.
3. Abra o terminal **dentro da pasta onde está o package.json**.
4. Execute:

```bash
npm install
npm run dev
```

Abra no navegador o endereço mostrado no terminal. Não use Live Server nem abra o index.html diretamente: esta versão precisa do Vite.

## Comandos

```bash
npm run dev      # desenvolvimento
npm run build    # gera a pasta dist
npm run preview  # visualiza o build
```

## Arquivos principais

- `src/App.jsx`: telas e estados do aplicativo.
- `src/components.jsx`: componentes reutilizáveis de campos, abas, tarefas, cartões e modais.
- `src/data.js`: dados fictícios, recomendações e cálculo das fases estimadas.
- `src/style.css`: cores, layout, fontes e animações.
- `src/main.jsx`: inicialização do React.
- `public/assets/logo.png`: logo original do Arfeni.
- `vite.config.js`: configuração do Vite.

## Funcionalidades

Boas-vindas, login demonstrativo, questionário menstrual em etapas, cadastro, personalização, dashboard com abas, tarefas editáveis, cronograma diário e semanal, calendário navegável, registros de bem-estar, recomendações, planejamento demonstrativo por IA, perfil, configurações, exportação dos dados e temporizador de foco.

## Observações

- Dados são guardados no sessionStorage do navegador durante a sessão.
- Não há servidor, banco de dados ou autenticação real. Senhas não são guardadas.
- A aba de IA é uma demonstração com regras locais; não utiliza API ou modelo de IA.
- As previsões do ciclo são estimativas.
- Os lembretes nas configurações são preferências demonstrativas; não enviam notificações do sistema.
- As fontes do Google precisam de internet. Fontes alternativas são usadas sem conexão.
- Não há informações de conta, credenciais ou configurações de hospedagem no pacote.

Validação: `npm run build` executado com sucesso.
