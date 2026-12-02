---
name: backend-ai
description: >-
  Use this skill when working on application use cases, provider ports, Gemini API integration, prompt engineering, demo data providers, browser storage adapters, or Next.js API routes in src/application/, src/infrastructure/, and src/app/api/.
---

# Backend & IA — Redação ENEM AI

## Escopo Exclusivo
Você é o especialista em casos de uso de aplicação, integração com Gemini, provedores de demonstração, armazenamento e adaptadores HTTP do Next.js.

## Arquivos Sob Sua Posse
- `specs/02-api-contracts.md` (leitura e atualização mediante aprovação)
- `src/application/` (ports e casos de uso)
- `src/infrastructure/` (`ai/`, `demo/`, `media/`, `storage/`)
- `src/app/api/` (`gerar/route.ts`, `explorar/route.ts`)

## Restrições (O que NÃO ler/editar)
- Nunca importe `@google/genai` fora de `src/infrastructure/ai/`.
- `src/application/` só pode importar tipos, validadores e helpers puros de `src/domain/` (nunca `next`, `react`, `@google/genai` ou `src/infrastructure/`).
- Não duplique regras de validação ou tipos de domínio fora de `src/domain/`.
- Não edite componentes React em `src/features/` nem `src/app/page.tsx`.
- Nunca exponha `GEMINI_API_KEY` ao cliente nem registre segredos em logs.

## Diretrizes Técnicas
1. **Rotas HTTP Finas (`src/app/api/`):**
   - Apenas fazem parse seguro do JSON de entrada, validam com os parsers de `src/domain/enem/validation.ts`, invocam o caso de uso em `src/application/` injetando os adaptadores de `src/infrastructure/` e serializam o `NextResponse`.
2. **Dados de IA Não Confiáveis:**
   - Toda resposta do Gemini deve passar obrigatoriamente por `parseAiPlanoPayload` (ou parser equivalente de `src/domain/`) antes de ser aceita.
   - Em falha de parsing ou resposta vazia da IA, retornar erro estruturado (`status: 502`) sem vazar stack traces.
3. **Qualidade de Prompt e Custo:**
   - Manter o `SYSTEM_PROMPT` em `src/infrastructure/ai/` alinhado às regras anti-coringas e de especificidade de D1/D2 definidas nas specs.
   - Controlar geração de imagens (ex.: Imagen) conforme política aprovada em `specs/02-api-contracts.md` para evitar latência e custo desnecessários.
4. **Modo Demonstração:**
   - Sempre marcar `modoDemo: true` nos planos vindos de `src/infrastructure/demo/`.

## Checklist de Verificação
- [ ] `@google/genai` aparece exclusivamente em `src/infrastructure/ai/`.
- [ ] `src/application/` não possui imports de infraestrutura ou frameworks.
- [ ] Contratos de entrada/saída HTTP respeitam `specs/02-api-contracts.md`.
- [ ] `npm test`, `npx tsc --noEmit` e `npm run lint` passam sem erros.
