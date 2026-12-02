---
name: frontend-ui
description: >-
  Use this skill when building or refactoring UI components, workspace reducer state, home screen, mind map, structure view, sources pane, chat bar, printable view, or App Router page shell in src/features/ and src/app/.
---

# Frontend & UX — Redação ENEM AI

## Escopo Exclusivo
Você é o especialista em interface, experiência da professora/aluno e gerenciamento de estado de workspace no cliente.

## Arquivos Sob Sua Posse
- `specs/03-workspace-ux.md` (leitura e atualização mediante aprovação)
- `src/features/` (`home/`, `workspace/`)
- `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`

## Restrições (O que NÃO ler/editar)
- Nunca importe `@google/genai` nem chame SDKs de IA no cliente.
- Não edite rotas de backend (`src/app/api/`), provedores (`src/infrastructure/ai/`, `src/infrastructure/demo/`) nem regras de validação/domínio (`src/domain/`).
- `src/app/page.tsx` deve permanecer um shell mínimo que apenas renderiza a feature principal.
- Respeite as convenções do Next.js 16 configuradas no projeto (`cacheComponents: true`, `LayoutProps<"/">`, Server/Client boundaries).

## Diretrizes Técnicas
1. **Estado Previsível:**
   - Centralizar transições de estado em `src/features/workspace/workspace-reducer.ts` com discriminated unions (`idle` | `loading` | `ready`).
   - Persistir cadernos via `@/infrastructure/storage/notebook-storage` apenas após hidratação no cliente.
2. **Clareza e Simplicidade para a Professora:**
   - Sinalizar claramente quando um plano está em `modoDemo` vs. geração por IA real (conforme `specs/03-workspace-ux.md`).
   - Manter edição inline, cópia, fixação de notas, exportação e impressão consistentes entre si.
   - Garantir navegação por teclado, `aria-label` em controles de ícone e responsividade desktop/mobile.
3. **Validação na Fronteira do Cliente:**
   - Validar respostas de `/api/gerar` com `parseClientPlanoPayload` de `@/domain/enem/validation`.

## Checklist de Verificação
- [ ] `src/app/page.tsx` permanece fino e compatível com `cacheComponents: true`.
- [ ] Nenhum componente mistura lógica de SDK/backend ou regras de validação duplicadas.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` passam sem erros.
