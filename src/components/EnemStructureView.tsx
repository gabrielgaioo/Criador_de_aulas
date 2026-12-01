"use client";

import { useState } from "react";
import { BookOpen, Check, Copy, Lightbulb, ShieldCheck, Target } from "lucide-react";
import { BlocoDesenvolvimento, EnemPlanoRedacao, Repertorio } from "@/types/enem";

function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copiado!" : label}
    </button>
  );
}

function RepertorioCard({ rep }: { rep: Repertorio }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
          {rep.tipo}
        </span>
        <span className="text-[11px] text-slate-400">{rep.autorOuFonte}</span>
      </div>
      <h4 className="mt-2 font-semibold text-white">{rep.titulo}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{rep.resumo}</p>
      <div className="mt-3 rounded-lg border border-violet-500/20 bg-violet-950/20 p-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-300">
          Como conectar na redação
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-200">{rep.comoConectar}</p>
      </div>
    </div>
  );
}

function DesenvolvimentoSection({
  badge,
  accentClass,
  bloco,
}: {
  badge: string;
  accentClass: string;
  bloco: BlocoDesenvolvimento;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-bold uppercase ${accentClass}`}>
            {badge}
          </span>
          <h3 className="mt-2 text-lg font-bold text-white">{bloco.titulo}</h3>
        </div>
      </div>

      <p className="mt-2 text-sm text-slate-300">{bloco.ideiaCentral}</p>

      {/* Palavras-chave e conceitos */}
      <div className="mt-4 flex flex-wrap gap-2">
        {bloco.palavrasChave.map((kw) => (
          <span
            key={kw}
            className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs text-slate-200"
          >
            # {kw}
          </span>
        ))}
      </div>

      {/* Possíveis Argumentos */}
      <div className="mt-5">
        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Lightbulb className="h-4 w-4 text-amber-400" />
          Possíveis Argumentos
        </h4>
        <div className="grid gap-3 md:grid-cols-2">
          {bloco.argumentos.map((arg, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="font-semibold text-white">{arg.titulo}</p>
              <div className="mt-2 space-y-1.5 text-xs text-slate-300">
                <p>
                  <strong className="text-slate-100">Causa:</strong> {arg.causa}
                </p>
                <p>
                  <strong className="text-slate-100">Consequência:</strong> {arg.consequencia}
                </p>
              </div>
              <div className="mt-3 rounded-lg bg-slate-900 p-2.5 text-xs italic leading-relaxed text-slate-200">
                &ldquo;{arg.desenvolvimentoSugerido}&rdquo;
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Repertórios */}
      <div className="mt-5">
        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
          <BookOpen className="h-4 w-4 text-violet-400" />
          Repertórios Socioculturais
        </h4>
        <div className="grid gap-3 md:grid-cols-2">
          {bloco.repertorios.map((rep, idx) => (
            <RepertorioCard key={idx} rep={rep} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function EnemStructureView({ plano }: { plano: EnemPlanoRedacao }) {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;

  return (
    <div className="space-y-6">
      {/* INTRODUÇÃO */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-md bg-sky-500 px-2.5 py-0.5 text-xs font-bold uppercase text-white">
              Introdução
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              Contextualização, Problema e Tese
            </h3>
          </div>
          <CopyButton text={introducao.teseSugerida} label="Copiar Tese" />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-400">
              1. Contextualização
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {introducao.contextualizacao}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-400">
              2. Problema Central
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {introducao.problemaCentral}
            </p>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
              3. Tese Sugerida
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
              {introducao.teseSugerida}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <RepertorioCard rep={introducao.repertorioAbertura} />
        </div>
      </section>

      {/* D1 */}
      <DesenvolvimentoSection
        badge="Desenvolvimento 1 (D1)"
        accentClass="bg-emerald-500 text-white"
        bloco={d1}
      />

      {/* D2 */}
      <DesenvolvimentoSection
        badge="Desenvolvimento 2 (D2)"
        accentClass="bg-amber-500 text-slate-950"
        bloco={d2}
      />

      {/* CONCLUSÃO */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-md bg-rose-500 px-2.5 py-0.5 text-xs font-bold uppercase text-white">
              Conclusão · Competência 5
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              Retomada da Tese e Propostas de Intervenção
            </h3>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-rose-400">
            Retomada da Tese
          </p>
          <p className="mt-1 text-sm text-slate-200">{conclusao.retomadaTese}</p>
        </div>

        <div className="mt-4 space-y-4">
          {conclusao.propostasIntervencao.map((prop, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-rose-500/30 bg-slate-950/80 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 font-bold text-white">
                  <Target className="h-4 w-4 text-rose-400" />
                  {prop.titulo}
                </h4>
                <CopyButton text={prop.paragrafoModelo} label="Copiar Parágrafo" />
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
                  <span className="text-[10px] font-bold uppercase text-rose-300">1. Agente</span>
                  <p className="mt-1 text-xs text-slate-200">{prop.agente}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
                  <span className="text-[10px] font-bold uppercase text-rose-300">2. Ação</span>
                  <p className="mt-1 text-xs text-slate-200">{prop.acao}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
                  <span className="text-[10px] font-bold uppercase text-rose-300">3. Meio / Modo</span>
                  <p className="mt-1 text-xs text-slate-200">{prop.meioModo}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
                  <span className="text-[10px] font-bold uppercase text-rose-300">4. Efeito</span>
                  <p className="mt-1 text-xs text-slate-200">{prop.efeitoFinalidade}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
                  <span className="text-[10px] font-bold uppercase text-rose-300">5. Detalhamento</span>
                  <p className="mt-1 text-xs text-slate-200">{prop.detalhamento}</p>
                </div>
              </div>

              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs leading-relaxed text-slate-200">
                <span className="mb-1 block text-[11px] font-semibold text-emerald-400">
                  Parágrafo modelo completo:
                </span>
                {prop.paragrafoModelo}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
              Frase de Fechamento (Retomada Circular)
            </p>
            <p className="mt-1 text-sm text-slate-100">{conclusao.fraseFechamento}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
