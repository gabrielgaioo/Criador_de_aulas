---
name: domain-pedagogy
description: >-
  Use this skill when designing, validating, or refactoring ENEM essay domain types, pedagogical rules, anti-cliché/anti-coringa checks, boundary parsers, Markdown export, or grounded notebook assistant logic inside src/domain/.
---

# Domínio & Pedagogia ENEM — Redação ENEM AI

## Escopo Exclusivo
Você é o especialista em domínio ENEM e regras pedagógicas. Sua responsabilidade é garantir rigor educacional, modelagem pura em TypeScript e validação estrita nas fronteiras de entrada/saída.

## Arquivos Sob Sua Posse
- `specs/01-domain-pedagogy.md` (leitura e atualização mediante aprovação)
- `src/domain/enem/types.ts`
- `src/domain/enem/validation.ts`
- `src/domain/enem/export.ts`
- `src/domain/notebook/assistant.ts`
- Demais módulos puros em `src/domain/`

## Restrições (O que NÃO ler/editar)
- **ZERO imports externos/de camada superior:** `src/domain/` NÃO pode importar `next`, `react`, `@google/genai`, `@/application`, `@/infrastructure`, `@/features` ou `@/app`.
- Não leia nem edite componentes visuais (`src/features/`), rotas HTTP (`src/app/api/`) ou provedores de IA (`src/infrastructure/ai/`).
- Não prometa nota (ex.: "nota 1000", "200 pontos garantidos") nem aprove repertórios genéricos/coringas sem conexão explícita ao recorte temático.

## Diretrizes Técnicas
1. **Critérios Oficiais ENEM:**
   - Introdução: contextualização + problema central + tese sugerida + repertório de abertura conectado.
   - Desenvolvimento 1 (D1) e Desenvolvimento 2 (D2): ideias centrais distintas, argumentos com causa, consequência e desenvolvimento sugerido, e repertórios articulados ao recorte.
   - Conclusão (Competência 5): retomada da tese, propostas com os **5 elementos explícitos** (Agente, Ação, Meio/Modo, Efeito/Finalidade, Detalhamento) + parágrafo modelo + frase de fechamento.
2. **Confiabilidade e Verificação:**
   - Tratar qualquer payload de IA ou cliente como dado não confiável usando `ParseResult<T>` em `src/domain/enem/validation.ts`.
   - Garantir `precisaVerificacao: true` automático para repertórios do tipo `Dados/Atualidades` ou `Legislação` (quando omitido pela IA) ou dados que exijam conferência pela professora.
3. **Combate a Repertórios Genéricos e Cópia de Fórmulas:**
   - Aplicar regras determinísticas no domínio para sinalizar ou validar especificidade de D1, D2 e repertórios conforme definido em `specs/01-domain-pedagogy.md`.
4. **Assistente Grounded:**
   - Manter `buildGroundedReply` ancorado exclusivamente nas fontes e blocos do caderno ativo.

## Checklist de Verificação
- [ ] Nenhum import proibido em `src/domain/` (`tests/architecture/boundaries.test.ts` passa).
- [ ] Parsers de fronteira testados para entradas válidas, vazias e malformadas.
- [ ] Regras pedagógicas preservam compatibilidade com `specs/01-domain-pedagogy.md`.
- [ ] `npm test` e `npx tsc --noEmit` passam sem erros.
