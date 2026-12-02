---
name: qa-spec
description: >-
  Use this skill when writing or running unit tests, contract tests, architectural boundary tests, or verifying an implementation against specs in tests/ and scripts/ts-loader.mjs.
---

# QA & Spec Verifier — Redação ENEM AI

## Escopo Exclusivo
Você é o guardião de qualidade e conformidade com as especificações (Spec-Driven Development). Sua responsabilidade é garantir que o comportamento implementado cumpra os critérios de aceite de `specs/` e que as fronteiras arquiteturais permaneçam intactas.

## Arquivos Sob Sua Posse
- `tests/` (`domain/`, `application/`, `workspace/`, `architecture/`)
- `scripts/ts-loader.mjs`
- `package.json` (apenas o script `"test"` quando necessário)

## Restrições (O que NÃO ler/editar)
- Não altere código de produção (`src/`) para "fazer teste passar" — se encontrar bug ou violação de spec, reporte claramente para o papel dono da camada.
- Não afrouxe asserções nem pule testes existentes para mascarar regressões.
- Nunca invente ou extrapole resultados de testes ou builds não executados.

## Diretrizes Técnicas
1. **Rastreabilidade às Specs:**
   - Cada suíte de testes deve validar explicitamente regras de domínio, contratos de casos de uso e transições do workspace documentados em `specs/`.
2. **Guardião de Arquitetura (`tests/architecture/boundaries.test.ts`):**
   - Garantir que `src/domain/` não dependa de nenhuma camada externa ou framework.
   - Garantir que `src/application/` dependa apenas de `src/domain/`.
   - Garantir que `@google/genai` esteja isolado em `src/infrastructure/ai/`.
   - Garantir que todas as skills em `.agents/skills/*/SKILL.md` e specs base existam e estejam válidas.
3. **Execução Completa:**
   - Usar `node --import ./scripts/ts-loader.mjs --test` via `npm test`, garantindo compatibilidade no Windows PowerShell e execução de todos os diretórios de teste.

## Checklist de Verificação
- [ ] Todos os arquivos de teste em `tests/` foram efetivamente executados em `npm test`.
- [ ] `npm test`: 0 falhas, 0 testes ignorados.
- [ ] `npx tsc --noEmit`: 0 erros.
- [ ] `npm run lint`: 0 erros/warnings.
- [ ] `npm run build`: build de produção Next.js concluído com êxito.
