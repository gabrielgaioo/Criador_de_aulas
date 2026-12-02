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
   - Manter edição inline, cópia segura na LAN, alternância de tema e navegação por blocos consistentes entre si.
   - Garantir navegação por teclado, `aria-label` em controles de ícone e responsividade desktop/mobile.
3. **Validação na Fronteira do Cliente:**
   - Validar respostas de `/api/gerar` com `parseClientPlanoPayload` de `@/domain/enem/validation`.

## Rubrica de Design Editorial & UI (Spec 03 v2)
1. **Sistema de Temas (Dark padrão + Light):**
   - Definir tokens semânticos CSS em `src/app/globals.css`: `:root` para o Dark atual (`#0C0E12`, `#12151B`, `#151922`, `#1E232E`, `#F4F5F7`) e `html.light` para Light editorial limpo (`#F8F9FB`, `#FFFFFF`, `#F3F5F8`, `#E2E6EE`, `#111827`), com `@custom-variant dark (&:where(.dark, .dark *));` para variantes `dark:` do Tailwind v4.
   - Proibido hardcodar `#0C0E12` ou `text-zinc-100` nos componentes; garantir contraste mínimo WCAG AA em ambos os temas.
2. **Ergonomia de Leitura Editorial:**
   - Usar largura fluida `w-full` ocupando toda a área útil do painel, usando grids responsivos proporcionais em telas largas (sem faixas laterais vazias), corpo de texto em `15px` (`text-[15px]`) ou `16px` (`text-base`) com `leading-[1.7]`, títulos `text-xl sm:text-2xl` e espaçamento generoso (`p-5 sm:p-7`, `space-y-6`).
   - Evitar grades espremidos de 3 ou 5 colunas para texto corrido; priorizar fluxo vertical claro e leitura arejada.
3. **Interatividade Focada por Blocos:**
   - Manter barra fixa/pinned de 5 blocos sempre visível no desktop e mobile (`Palavras-chave`, `Introdução`, `D1`, `D2`, `Conclusão`), exibindo 1 bloco focado por vez com stepper `← Anterior` / `Próximo →`.
   - Usar chips interativos com painel de destaque em Palavras-chave, fluxo editorial vertical na Introdução, argumentos empilhados em D1/D2 e abas de proposta + grade 2–3 colunas nos 5 elementos da C5 na Conclusão.
   - Garantir suporte a teclado e ARIA (`role="tablist"`, `role="tab"`, `aria-selected`, `ArrowLeft`/`ArrowRight`).
4. **Padrões Pstack Obrigatórios:**
   - Seguir estritamente `subtract-before-you-add`, `fix-root-causes`, `boundary-discipline`, `type-system-discipline`, `no-comments`/`unslop` e `prove-it-works`.

## Checklist de Verificação
- [ ] `src/app/page.tsx` permanece fino e compatível com `cacheComponents: true`.
- [ ] Nenhum componente mistura lógica de SDK/backend ou regras de validação duplicadas.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` passam sem erros.
