"use client";

import { FormEvent, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Network,
  Sparkles,
  Tags,
} from "lucide-react";
import { EnemPlanoRedacao } from "@/types/enem";
import { MindMap } from "@/components/MindMap";
import { EnemStructureView } from "@/components/EnemStructureView";
import { ImagensSection, PalavrasEConceitosSection } from "@/components/BancoApoio";

const TEMAS_EXEMPLO = [
  "Desafios para a valorização da saúde mental entre os jovens no Brasil",
  "Os impactos da inteligência artificial na educação brasileira",
  "A invisibilidade do trabalho de cuidado realizado pela mulher no Brasil",
  "Caminhos para combater a desinformação e os discursos de ódio nas redes sociais",
];

type TabKey = "enem" | "mapa" | "apoio" | "imagens";

function formatMarkdownExport(plano: EnemPlanoRedacao): string {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;
  return `# Redação ENEM: ${plano.tema}
**Eixo Temático:** ${plano.eixoTematico}
**Recorte:** ${plano.recorteTematico}

## Palavras-chave
${plano.palavrasChave.map((p) => `- **${p.termo}** (${p.categoria}): ${p.comoUsar}`).join("\n")}

## Conceitos
${plano.conceitos.map((c) => `- **${c.nome}** (${c.area}): ${c.definicao} — *Aplicação:* ${c.aplicacaoNoTema}`).join("\n")}

## Introdução
- **Contextualização:** ${introducao.contextualizacao}
- **Problema:** ${introducao.problemaCentral}
- **Tese:** ${introducao.teseSugerida}
- **Repertório de abertura:** ${introducao.repertorioAbertura.titulo} (${introducao.repertorioAbertura.autorOuFonte}) — ${introducao.repertorioAbertura.comoConectar}

## Desenvolvimento 1 (D1) — ${d1.titulo}
${d1.ideiaCentral}
${d1.argumentos.map((a) => `- **${a.titulo}:** ${a.desenvolvimentoSugerido}`).join("\n")}

## Desenvolvimento 2 (D2) — ${d2.titulo}
${d2.ideiaCentral}
${d2.argumentos.map((a) => `- **${a.titulo}:** ${a.desenvolvimentoSugerido}`).join("\n")}

## Conclusão
- **Retomada:** ${conclusao.retomadaTese}
${conclusao.propostasIntervencao.map((p) => `### ${p.titulo}\n${p.paragrafoModelo}`).join("\n\n")}
- **Fechamento:** ${conclusao.fraseFechamento}
`;
}

export default function Home() {
  const [tema, setTema] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plano, setPlano] = useState<EnemPlanoRedacao | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("enem");
  const [copiedAll, setCopiedAll] = useState(false);

  const gerarPlano = async (temaParaGerar: string) => {
    const clean = temaParaGerar.trim();
    if (clean.length < 4) {
      setError("Digite um tema com pelo menos 4 caracteres.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tema: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao gerar o planejamento.");
      }
      setPlano(data as EnemPlanoRedacao);
      setActiveTab("enem");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    gerarPlano(tema);
  };

  const handleCopyAll = async () => {
    if (!plano) return;
    await navigator.clipboard.writeText(formatMarkdownExport(plano));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      {/* Cabeçalho */}
      <header className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          ENEM IA · Modelo Oficial (Introdução, D1, D2 e Conclusão)
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Planejador Inteligente de Redação ENEM
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
          Insira o tema da redação para gerar mapa mental, palavras-chave, conceitos, possíveis
          argumentos, repertórios socioculturais, propostas de intervenção e referências visuais.
        </p>
      </header>

      {/* Formulário do Tema */}
      <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ex: Desafios para a democratização do acesso à internet no Brasil"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Gerar Plano ENEM
              </>
            )}
          </button>
        </form>

        {/* Sugestões rápidas */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Temas sugeridos:</span>
          {TEMAS_EXEMPLO.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setTema(ex);
                gerarPlano(ex);
              }}
              className="rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-left text-xs text-slate-300 transition hover:border-indigo-500/40 hover:text-white"
            >
              {ex}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}
      </section>

      {/* Resultado */}
      {plano && (
        <div className="mt-8 space-y-6">
          {plano.modoDemo && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
              <span>
                <strong>Modo Demonstração ativo:</strong> configure{" "}
                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-amber-100">
                  GEMINI_API_KEY
                </code>{" "}
                no arquivo <code className="rounded bg-slate-900 px-1.5 py-0.5">.env.local</code>{" "}
                para gerar análises e imagens personalizadas com IA em tempo real.
              </span>
            </div>
          )}

          {/* Resumo do Tema + Ação Copiar Tudo */}
          <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <div>
              <span className="rounded-md bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                {plano.eixoTematico}
              </span>
              <h2 className="mt-2 text-xl font-bold text-white">{plano.tema}</h2>
              <p className="mt-1 text-sm text-slate-300">{plano.recorteTematico}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              {copiedAll ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedAll ? "Resumo copiado!" : "Copiar tudo (Markdown)"}
            </button>
          </div>

          {/* Abas de navegação */}
          <nav className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {[
              { id: "enem" as const, label: "Modelo ENEM (Intro · D1 · D2 · Conclusão)", icon: Layers },
              { id: "mapa" as const, label: "Mapa Mental", icon: Network },
              { id: "apoio" as const, label: "Palavras-chave & Conceitos", icon: Tags },
              { id: "imagens" as const, label: "Imagens & Visuais", icon: ImageIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50"
                      : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Conteúdo da aba ativa */}
          {activeTab === "enem" && <EnemStructureView plano={plano} />}
          {activeTab === "mapa" && <MindMap root={plano.mapaMental} />}
          {activeTab === "apoio" && (
            <PalavrasEConceitosSection
              palavrasChave={plano.palavrasChave}
              conceitos={plano.conceitos}
            />
          )}
          {activeTab === "imagens" && <ImagensSection imagens={plano.imagens} />}
        </div>
      )}
    </main>
  );
}
