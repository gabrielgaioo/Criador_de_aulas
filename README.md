# Aula prof isa

Planejador interativo de aulas de Redação ENEM com estrutura completa (Introdução, D1, D2 e Conclusão C5), mapa mental automático e assistente contextual.

## Recursos

- **Roteiro ENEM completo:** palavras-chave, conceitos, tese, argumentos, repertórios diversificados e 2 propostas de intervenção com os 5 elementos da C5.
- **Edição + Mapa Mental vivo:** edite qualquer bloco na tela com atualização automática do mapa mental e exportação em Markdown (`.md`).
- **Fontes, Notas e Chat:** selecione palavras-chave e conceitos para filtrar o chat do caderno e fixe notas durante o preparo da aula.
- **IA Gemini ou Modo Demo:** gera aulas reais via Gemini Flash (padrão `gemini-3.8-flash` com fallback automático em picos `503`) ou roda em modo demonstração local sem chave.

## Como rodar

1. Instale as dependências e crie seu `.env` a partir do `.env.example`:
   ```bash
   npm install
   ```
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   # GEMINI_MODEL=gemini-3.8-flash
   ```
   *(Sem `GEMINI_API_KEY`, o app funciona automaticamente em **Modo Demo**.)*

2. Inicie o servidor:
   ```bash
   npm run dev       # Local (http://localhost:3000)
   npm run dev:lan   # Rede local (Wi-Fi)
   ```

## Comandos úteis

```bash
npm test          # Suíte de testes
npx tsc --noEmit  # Checagem TypeScript
npm run lint      # ESLint
npm run build     # Build de produção
```

## Especificações & Arquitetura

Projeto em **Next.js 16** + **Clean Architecture** guiado por especificações em [specs/](specs/): [Arquitetura](specs/00-architecture.md) · [Domínio](specs/01-domain-pedagogy.md) · [API & IA](specs/02-api-contracts.md) · [UX](specs/03-workspace-ux.md).
