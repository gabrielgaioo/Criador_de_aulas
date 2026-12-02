# Backlog de Melhorias e Pendências (SDD)

Status: **Atualizado após Specs 00–03**  
Dono: `cto-architect` (`specs/`)

---

## 1. Qualidade Pedagógica (Specs 01 e 02)

- [x] **Endurecer o prompt pedagógico para Gemini Flash** ([enem-prompt.ts](../src/infrastructure/ai/enem-prompt.ts)):
  - Regras explícitas anti-coringa (meta 0, máx. 1 se conectado ao tema), anti-clichê causal em D1/D2, variedade mínima de 3 áreas, contraste RUIM vs. BOM e saída estruturada via `responseSchema`.
- [x] **Auditoria pedagógica automática (`auditPlanoPedagogico`) e retry corretivo** ([pedagogy-audit.ts](../src/domain/enem/pedagogy-audit.ts), [gemini-lesson-provider.ts](../src/infrastructure/ai/gemini-lesson-provider.ts)):
  - Bloqueio absoluto de promessa de nota (`RP-01`), checagem estrutural (`RP-03`), anti-coringa (`RP-04`) e distinção causal (`RP-05`) com máx. 1 retry cirúrgico.
- [x] **Sinalizar claramente na UI** (`Modo Demo` vs. `IA Gemini`) visível em desktop e mobile.
- [ ] **Calibração fina com temas reais:** gerar 2–3 redações reais usando `GEMINI_API_KEY` em `.env` e ajustar `ENEM_LESSON_SYSTEM_PROMPT` se necessário conforme avaliação da professora.

---

## 2. Consistência de Recursos e Fluxos (Spec 03)

- [x] **Exportação Markdown (`.md`):** botão `Exportar .md` no cabeçalho com `formatMarkdownExport` completo (repertórios D1/D2, `[Verificar fonte]`, 5 elementos da C5 e aviso `modoDemo`).
- [x] **Painel retrátil de Notas (`StudioPane`) + botões "Fixar":** integrado no `WorkspaceShell`, `EnemStructureView`, `RepertoriosHub`, `SourcesPane` e `NotebookChatBar`.
- [x] **Filtro real de fontes no Chat (`selectedSources`):** propagado ponta a ponta do `SourcesPane` até `POST /api/explorar`, Gemini Chat e fallback offline `buildGroundedReply`.
- [x] **Edição inline completa + Mapa Mental derivado:** todos os campos editáveis na UI, com parser resiliente em rascunhos, toggle `Verificar` ↔ `Verificado` e `deriveMindMap` automático.
- [x] **Política Zero Imagens:** removidos `imagen-3.0`, `ImagensSection` e `svg-illustrations.ts`.
- [x] **Unificação de marca:** padronizado para `Aula prof isa` (mantendo a chave `enemnote.notebooks.v1` no `localStorage` por retrocompatibilidade).

---

## 3. Próximas Specs (Pós-alinhamento com a cliente)

- [ ] **Spec 04 — Modelo de Exportação PDF/Impressão:** criar layout de impressão/PDF exatamente no modelo que a professora utiliza em sala de aula.
- [ ] **Decisão de Hospedagem / Deploy:** definir entre execução local (`npm run dev` / `npm run dev:lan`) ou deploy online com `GEMINI_API_KEY` no servidor.
