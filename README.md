# EasyClasses

Planejador interativo de aulas de **Redação ENEM** com estrutura editorial em 5 blocos (`Palavras-chave`, `Introdução`, `D1`, `D2` e `Conclusão C5`), mapa mental sincronizado, curadoria de repertórios e assistente contextual baseado nas fontes da aula.

---

## Stack & Requisitos

- **Framework:** Next.js `16.4.6` (App Router + Turbopack) · React `19.3.0` · TypeScript `5`
- **Estilização:** Tailwind CSS `4.3.3` + `lucide-react` (tema **Dark** padrão com alternância **Light**)
- **IA Generativa:** `@google/genai` `3.6.1` (padrão `gemini-3.8-flash` com fallback em picos `503`)
- **Testes:** Node native test runner (`node --test`) com loader TypeScript próprio

---

## Arquitetura (Clean Architecture + SDD)

O projeto segue **Spec-Driven Development (SDD)** e separação estrita de camadas, validada por testes automatizados de fronteira:

```text
src/
├── domain/          # Regras pedagógicas ENEM, validação anti-clichê, parsers e tipos puros
├── application/     # Casos de uso e portas (interfaces) independentes de SDK/framework
├── infrastructure/  # Adaptadores: Gemini (@google/genai), Modo Demo local e localStorage
├── features/        # UI e estado do workspace (Home, 5 blocos, Mapa Mental, Fontes, Chat)
└── app/             # Shell Next.js App Router e Route Handlers (/api/gerar, /api/explorar)
```

### Invariantes de Engenharia

- **SDK isolado:** `@google/genai` só pode ser importado dentro de `src/infrastructure/ai/`.
- **Zero-config local:** sem `GEMINI_API_KEY`, o app opera automaticamente em **Modo Demo** determinístico; em produção/com chave, faz fallback automático se o modelo principal retornar `503`.
- **Estado no cliente:** cadernos salvos em `localStorage` (`enemnote.notebooks.v1`) e preferência de tema em `easyclasses:theme` — sem dependência de banco de dados externo.
- **Edição sincronizada:** alterações em qualquer bloco atualizam o `Mapa Mental` em tempo real.

---

## API & Capacidades

| Endpoint | Responsabilidade |
| :--- | :--- |
| `POST /api/gerar` | Gera a estrutura completa da aula a partir do tema/recorte (5 blocos + repertórios + 2 propostas C5). |
| `POST /api/explorar` | Responde perguntas no chat do caderno usando apenas as fontes e conceitos selecionados pelo professor. |

---

## Como Rodar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure o ambiente (opcional):** crie `.env` a partir de `.env.example`.
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   # GEMINI_MODEL=gemini-3.8-flash
   ```
   > Sem `GEMINI_API_KEY`, o EasyClasses inicia normalmente em **Modo Demo**.

3. **Suba o servidor de desenvolvimento:**
   ```bash
   npm run dev       # http://localhost:3000
   npm run dev:lan   # Acessível na rede local (0.0.0.0:3000)
   ```

---

## Qualidade & Verificação

```bash
npm test          # Suíte completa (domínio, aplicação, workspace e fronteiras arquiteturais)
npx tsc --noEmit  # Checagem estrita de tipos TypeScript
npm run lint      # ESLint
npm run build     # Build de produção
```

---

## Especificações & Governança

Toda alteração de regra de negócio, contrato de API ou UX parte das especificações em `specs/`:

- [00 · Arquitetura](specs/00-architecture.md)
- [01 · Domínio & Pedagogia](specs/01-domain-pedagogy.md)
- [02 · Contratos de API & IA](specs/02-api-contracts.md)
- [03 · UX do Workspace](specs/03-workspace-ux.md)
- [Backlog](specs/backlog.md) · [Regras de Agentes](AGENTS.md)
