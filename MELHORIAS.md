# Anotações e Melhorias — EnemNote

## 2026-11-30 — Qualidade pedagógica de Repertórios, D1, D2 e Argumentos

### Feedback registrado
- **Problema:** Os repertórios buscados estão muito genéricos ("coringas"), assim como o **D1**, o **D2** e todos os **argumentos** gerados.

### Causas identificadas
1. **Modo Demonstração ativo sem `GEMINI_API_KEY`:** quando a chave da API não está configurada em `.env.local`, qualquer tema fora dos poucos exemplos fixos cai no template genérico em `src/lib/demo-data.ts` (Constituição de 1988, Gilberto Dimenstein, Zygmunt Bauman, "lacuna estatal" + "estigma sociocultural").
2. **Prompt do Gemini ainda permissivo:** em `src/lib/gemini-provider.ts`, o `SYSTEM_PROMPT` ainda não proíbe repertórios genéricos/batidos nem exige argumentos e teses estritamente específicos ao recorte do tema.

### Diretrizes para a próxima melhoria
- [ ] **Ativar IA real (`GEMINI_API_KEY`)** ou busca/enriquecimento real por tema no backend.
- [ ] **Endurecer o prompt pedagógico** (`src/lib/gemini-provider.ts`):
  - Proibir repertórios "coringa" genéricos (ex.: citar CF/88 genericamente, Bauman ou Dimenstein sem vínculo específico) quando houver referências próprias do tema.
  - Exigir que **D1** e **D2** partam de causas concretas, específicas e distintas ligadas diretamente ao recorte temático (evitando o par genérico "omissão estatal + negligência sociocultural").
  - Exigir argumentos com mecanismo causal específico, exemplos reais do contexto brasileiro e repertórios variados (história, literatura, cinema, sociologia, políticas públicas específicas da área do tema).
- [ ] **Sinalizar claramente na UI** quando o plano foi gerado em modo demonstração vs. IA real, para não confundir conteúdo genérico de fallback com geração personalizada.
