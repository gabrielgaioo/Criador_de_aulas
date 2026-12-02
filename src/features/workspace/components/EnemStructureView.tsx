"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, Pin } from "lucide-react";
import type {
  BlocoDesenvolvimento,
  EnemPlanoRedacao,
  EnemSectionId,
  NoteTag,
  PropostaIntervencao,
  Repertorio,
} from "@/domain/enem/types";
import { copyTextSafely } from "@/features/workspace/clipboard";

interface EnemStructureViewProps {
  plano: EnemPlanoRedacao;
  focusedSection: EnemSectionId;
  isEditing?: boolean;
  onChangePlano?: (next: EnemPlanoRedacao) => void;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
  onSelectSection?: (section: EnemSectionId) => void;
}

function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:bg-[#1E232F] hover:text-zinc-100"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copiado" : label}
    </button>
  );
}

function PinButton({ onClick }: { onClick: () => void }) {
  const [pinned, setPinned] = useState(false);

  const handleClick = () => {
    onClick();
    setPinned(true);
    setTimeout(() => setPinned(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:bg-[#1E232F] hover:text-zinc-100"
    >
      {pinned ? <Check className="h-3 w-3 text-indigo-400" /> : <Pin className="h-3 w-3" />}
      {pinned ? "Fixado" : "Fixar"}
    </button>
  );
}

function EditableText({
  value,
  isEditing,
  onChange,
  className,
  rows = 3,
  ariaLabel,
}: {
  value: string;
  isEditing: boolean;
  onChange: (next: string) => void;
  className: string;
  rows?: number;
  ariaLabel: string;
}) {
  if (!isEditing) {
    return <p className={className}>{value}</p>;
  }
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full rounded-xl border border-indigo-400/50 bg-[#0F1218] p-2.5 text-xs leading-relaxed text-zinc-100 outline-none focus:border-indigo-400 sm:text-sm"
    />
  );
}

function EditableInput({
  value,
  onChange,
  ariaLabel,
  className = "mt-1.5 w-full rounded-lg border border-indigo-400/50 bg-[#0F1218] px-2.5 py-1.5 text-sm font-semibold text-zinc-100 outline-none focus:border-indigo-400",
}: {
  value: string;
  onChange: (next: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    />
  );
}

function RepertorioCard({
  rep,
  isEditing = false,
  onChange,
  onPinNote,
}: {
  rep: Repertorio;
  isEditing?: boolean;
  onChange?: (next: Repertorio) => void;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
}) {
  const canEdit = isEditing && Boolean(onChange);

  return (
    <div className="rounded-xl border border-[#222733] bg-[#12151C] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-medium text-violet-300">{rep.tipo}</span>
          {!canEdit && <span className="text-zinc-500">· {rep.autorOuFonte}</span>}
          {canEdit && onChange ? (
            <button
              type="button"
              onClick={() => onChange({ ...rep, precisaVerificacao: !rep.precisaVerificacao })}
              title={
                rep.precisaVerificacao
                  ? "Marcar fonte como verificada"
                  : "Marcar fonte para verificação"
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition ${
                rep.precisaVerificacao
                  ? "border-amber-500/40 bg-amber-950/30 text-amber-300 hover:bg-amber-950/50"
                  : "border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/50"
              }`}
            >
              {rep.precisaVerificacao ? (
                <>
                  <AlertTriangle className="h-3 w-3" />
                  Verificar
                </>
              ) : (
                <>
                  <Check className="h-3 w-3" />
                  Verificado
                </>
              )}
            </button>
          ) : (
            rep.precisaVerificacao && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <AlertTriangle className="h-3 w-3" />
                Verificar
              </span>
            )
          )}
        </div>
        {onPinNote && (
          <PinButton
            onClick={() =>
              onPinNote(
                `${rep.titulo} (${rep.indicadoPara})`,
                `Fonte: ${rep.autorOuFonte}\n${rep.resumo}\nComo conectar: ${rep.comoConectar}`,
                "Repertório"
              )
            }
          />
        )}
      </div>

      {canEdit && onChange ? (
        <div className="mt-2.5 space-y-2">
          <EditableInput
            ariaLabel={`Título do repertório ${rep.titulo}`}
            value={rep.titulo}
            onChange={(titulo) => onChange({ ...rep, titulo })}
          />
          <EditableInput
            ariaLabel={`Autor ou fonte do repertório ${rep.titulo}`}
            value={rep.autorOuFonte}
            onChange={(autorOuFonte) => onChange({ ...rep, autorOuFonte })}
            className="w-full rounded-lg border border-indigo-400/50 bg-[#0F1218] px-2.5 py-1.5 text-xs text-zinc-200 outline-none focus:border-indigo-400"
          />
          <EditableText
            ariaLabel={`Resumo do repertório ${rep.titulo}`}
            value={rep.resumo}
            isEditing
            rows={2}
            onChange={(resumo) => onChange({ ...rep, resumo })}
            className="text-xs leading-relaxed text-zinc-400"
          />
          <EditableText
            ariaLabel={`Conexão com o tema do repertório ${rep.titulo}`}
            value={rep.comoConectar}
            isEditing
            rows={2}
            onChange={(comoConectar) => onChange({ ...rep, comoConectar })}
            className="text-xs leading-relaxed text-zinc-300"
          />
        </div>
      ) : (
        <>
          <h4 className="mt-2 text-sm font-semibold text-zinc-100">{rep.titulo}</h4>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">{rep.resumo}</p>
          <p className="mt-2.5 border-t border-[#1E232E] pt-2.5 text-xs leading-relaxed text-zinc-300">
            {rep.comoConectar}
          </p>
        </>
      )}
    </div>
  );
}

function DesenvolvimentoSection({
  id,
  badge,
  accentText,
  bloco,
  isEditing,
  onChangeBloco,
  onPinNote,
}: {
  id: string;
  badge: string;
  accentText: string;
  bloco: BlocoDesenvolvimento;
  isEditing: boolean;
  onChangeBloco: (next: BlocoDesenvolvimento) => void;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-4 rounded-2xl border border-[#222733] bg-[#151922] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className={`text-[11px] font-semibold uppercase tracking-wider ${accentText}`}>
            {badge}
          </span>
          {isEditing ? (
            <EditableInput
              ariaLabel={`Título de ${badge}`}
              value={bloco.titulo}
              onChange={(titulo) => onChangeBloco({ ...bloco, titulo })}
              className="mt-1.5 w-full rounded-xl border border-indigo-400/50 bg-[#0F1218] px-3 py-2 text-base font-semibold text-zinc-100 outline-none focus:border-indigo-400"
            />
          ) : (
            <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-100">
              {bloco.titulo}
            </h3>
          )}
        </div>
        {onPinNote && (
          <PinButton
            onClick={() => onPinNote(`${badge}: ${bloco.titulo}`, bloco.ideiaCentral, "Argumento")}
          />
        )}
      </div>

      <EditableText
        value={bloco.ideiaCentral}
        isEditing={isEditing}
        onChange={(ideiaCentral) => onChangeBloco({ ...bloco, ideiaCentral })}
        className="mt-2 text-sm leading-relaxed text-zinc-400"
        rows={2}
        ariaLabel={`Ideia central de ${badge}`}
      />

      <div className="mt-5 space-y-3">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Argumentos
        </h4>
        <div className="grid gap-3 md:grid-cols-2">
          {bloco.argumentos.map((arg, idx) => {
            const updateArg = (patch: Partial<typeof arg>) => {
              const nextArgs = bloco.argumentos.map((item, itemIdx) =>
                itemIdx === idx ? { ...item, ...patch } : item
              );
              onChangeBloco({ ...bloco, argumentos: nextArgs });
            };

            return (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-[#222733] bg-[#12151C] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <EditableInput
                        ariaLabel={`Título do argumento ${idx + 1} de ${badge}`}
                        value={arg.titulo}
                        onChange={(titulo) => updateArg({ titulo })}
                        className="w-full rounded-lg border border-indigo-400/50 bg-[#0F1218] px-2.5 py-1.5 text-sm font-semibold text-zinc-100 outline-none focus:border-indigo-400"
                      />
                    ) : (
                      <p className="text-sm font-semibold text-zinc-100">{arg.titulo}</p>
                    )}
                    {onPinNote && (
                      <PinButton
                        onClick={() =>
                          onPinNote(
                            `${arg.titulo} (${badge})`,
                            `Causa: ${arg.causa}\nConsequência: ${arg.consequencia}\nParágrafo: ${arg.desenvolvimentoSugerido}`,
                            "Argumento"
                          )
                        }
                      />
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-2.5 space-y-2">
                      <div>
                        <span className="text-[11px] font-medium text-zinc-400">Causa</span>
                        <EditableText
                          ariaLabel={`Causa do argumento ${idx + 1} de ${badge}`}
                          value={arg.causa}
                          isEditing
                          rows={2}
                          onChange={(causa) => updateArg({ causa })}
                          className="text-xs text-zinc-300"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] font-medium text-zinc-400">Consequência</span>
                        <EditableText
                          ariaLabel={`Consequência do argumento ${idx + 1} de ${badge}`}
                          value={arg.consequencia}
                          isEditing
                          rows={2}
                          onChange={(consequencia) => updateArg({ consequencia })}
                          className="text-xs text-zinc-300"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1 text-xs text-zinc-400">
                      <p>
                        <span className="font-medium text-zinc-300">Causa:</span> {arg.causa}
                      </p>
                      <p>
                        <span className="font-medium text-zinc-300">Consequência:</span>{" "}
                        {arg.consequencia}
                      </p>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <textarea
                    aria-label={`Desenvolvimento sugerido para ${arg.titulo}`}
                    value={arg.desenvolvimentoSugerido}
                    rows={4}
                    onChange={(e) => updateArg({ desenvolvimentoSugerido: e.target.value })}
                    className="mt-3 w-full rounded-xl border border-indigo-400/50 bg-[#0F1218] p-2.5 text-xs leading-relaxed text-zinc-100 outline-none focus:border-indigo-400"
                  />
                ) : (
                  <blockquote className="mt-3 border-l-2 border-zinc-700 pl-3 text-xs leading-relaxed text-zinc-300">
                    &ldquo;{arg.desenvolvimentoSugerido}&rdquo;
                  </blockquote>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Repertórios
        </h4>
        <div className="grid gap-3 md:grid-cols-2">
          {bloco.repertorios.map((rep, idx) => (
            <RepertorioCard
              key={idx}
              rep={rep}
              isEditing={isEditing}
              onChange={(nextRep) => {
                const nextReps = bloco.repertorios.map((item, itemIdx) =>
                  itemIdx === idx ? nextRep : item
                );
                onChangeBloco({ ...bloco, repertorios: nextReps });
              }}
              onPinNote={onPinNote}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

const SECTION_PILLS: Array<{ id: EnemSectionId; label: string }> = [
  { id: "introducao", label: "Introdução" },
  { id: "d1", label: "D1" },
  { id: "d2", label: "D2" },
  { id: "conclusao", label: "Conclusão" },
];

const C5_FIELDS: ReadonlyArray<{
  key: keyof Pick<
    PropostaIntervencao,
    "agente" | "acao" | "meioModo" | "efeitoFinalidade" | "detalhamento"
  >;
  label: string;
}> = [
  { key: "agente", label: "1. Agente" },
  { key: "acao", label: "2. Ação" },
  { key: "meioModo", label: "3. Meio/Modo" },
  { key: "efeitoFinalidade", label: "4. Efeito" },
  { key: "detalhamento", label: "5. Detalhe" },
];

export function EnemStructureView({
  plano,
  focusedSection,
  isEditing = false,
  onChangePlano,
  onPinNote,
  onSelectSection,
}: EnemStructureViewProps) {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;

  const updateEstrutura = (
    updater: (prev: EnemPlanoRedacao["estruturaEnem"]) => EnemPlanoRedacao["estruturaEnem"]
  ) => {
    if (!onChangePlano) return;
    onChangePlano({
      ...plano,
      estruturaEnem: updater(plano.estruturaEnem),
    });
  };

  const scrollToSection = (sectionId: EnemSectionId) => {
    onSelectSection?.(sectionId);
    document.getElementById(`sec-${sectionId}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {SECTION_PILLS.map((pill) => {
          const active = focusedSection === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => scrollToSection(pill.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? "bg-zinc-100 text-zinc-950"
                  : "border border-[#232834] bg-[#151922] text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <section
        id="sec-introducao"
        className="scroll-mt-4 rounded-2xl border border-[#222733] bg-[#151922] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              Introdução
            </span>
            <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-100">
              Contextualização, Problema e Tese
            </h3>
          </div>
          <div className="flex items-center gap-1">
            {onPinNote && (
              <PinButton
                onClick={() => onPinNote("Tese da Introdução", introducao.teseSugerida, "Tese")}
              />
            )}
            <CopyButton text={introducao.teseSugerida} label="Tese" />
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-[#222733] bg-[#12151C] p-4">
            <p className="text-[11px] font-medium text-zinc-400">1. Contextualização</p>
            <EditableText
              value={introducao.contextualizacao}
              isEditing={isEditing}
              onChange={(contextualizacao) =>
                updateEstrutura((prev) => ({
                  ...prev,
                  introducao: { ...prev.introducao, contextualizacao },
                }))
              }
              className="mt-1.5 text-xs leading-relaxed text-zinc-300"
              ariaLabel="Contextualização da introdução"
            />
          </div>

          <div className="rounded-xl border border-[#222733] bg-[#12151C] p-4">
            <p className="text-[11px] font-medium text-zinc-400">2. Problema central</p>
            <EditableText
              value={introducao.problemaCentral}
              isEditing={isEditing}
              onChange={(problemaCentral) =>
                updateEstrutura((prev) => ({
                  ...prev,
                  introducao: { ...prev.introducao, problemaCentral },
                }))
              }
              className="mt-1.5 text-xs leading-relaxed text-zinc-300"
              ariaLabel="Problema central da introdução"
            />
          </div>

          <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4">
            <p className="text-[11px] font-medium text-sky-300">3. Tese sugerida</p>
            <EditableText
              value={introducao.teseSugerida}
              isEditing={isEditing}
              onChange={(teseSugerida) =>
                updateEstrutura((prev) => ({
                  ...prev,
                  introducao: { ...prev.introducao, teseSugerida },
                }))
              }
              className="mt-1.5 text-xs font-medium leading-relaxed text-zinc-100"
              ariaLabel="Tese sugerida"
            />
          </div>
        </div>

        <div className="mt-4">
          <RepertorioCard
            rep={introducao.repertorioAbertura}
            isEditing={isEditing}
            onChange={(repertorioAbertura) =>
              updateEstrutura((prev) => ({
                ...prev,
                introducao: { ...prev.introducao, repertorioAbertura },
              }))
            }
            onPinNote={onPinNote}
          />
        </div>
      </section>

      <DesenvolvimentoSection
        id="sec-d1"
        badge="Desenvolvimento 1 (D1)"
        accentText="text-emerald-400"
        bloco={d1}
        isEditing={isEditing}
        onChangeBloco={(nextD1) => updateEstrutura((prev) => ({ ...prev, d1: nextD1 }))}
        onPinNote={onPinNote}
      />

      <DesenvolvimentoSection
        id="sec-d2"
        badge="Desenvolvimento 2 (D2)"
        accentText="text-amber-400"
        bloco={d2}
        isEditing={isEditing}
        onChangeBloco={(nextD2) => updateEstrutura((prev) => ({ ...prev, d2: nextD2 }))}
        onPinNote={onPinNote}
      />

      <section
        id="sec-conclusao"
        className="scroll-mt-4 rounded-2xl border border-[#222733] bg-[#151922] p-5 sm:p-6"
      >
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
            Conclusão · Competência 5
          </span>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-100">
            Propostas de Intervenção
          </h3>
        </div>

        <div className="mt-4 rounded-xl border border-[#222733] bg-[#12151C] p-4">
          <p className="text-[11px] font-medium text-zinc-400">Retomada da tese</p>
          <EditableText
            value={conclusao.retomadaTese}
            isEditing={isEditing}
            onChange={(retomadaTese) =>
              updateEstrutura((prev) => ({
                ...prev,
                conclusao: { ...prev.conclusao, retomadaTese },
              }))
            }
            className="mt-1.5 text-sm leading-relaxed text-zinc-200"
            rows={2}
            ariaLabel="Retomada da tese"
          />
        </div>

        <div className="mt-4 space-y-4">
          {conclusao.propostasIntervencao.map((prop, idx) => {
            const updateProposta = (patch: Partial<PropostaIntervencao>) => {
              const nextProps = conclusao.propostasIntervencao.map((item, itemIdx) =>
                itemIdx === idx ? { ...item, ...patch } : item
              );
              updateEstrutura((prev) => ({
                ...prev,
                conclusao: { ...prev.conclusao, propostasIntervencao: nextProps },
              }));
            };

            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#252B39] bg-[#12151C] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {isEditing ? (
                    <EditableInput
                      ariaLabel={`Título da proposta ${idx + 1}`}
                      value={prop.titulo}
                      onChange={(titulo) => updateProposta({ titulo })}
                      className="min-w-0 flex-1 rounded-lg border border-indigo-400/50 bg-[#0F1218] px-2.5 py-1.5 text-sm font-semibold text-zinc-100 outline-none focus:border-indigo-400"
                    />
                  ) : (
                    <h4 className="text-sm font-semibold text-zinc-100">{prop.titulo}</h4>
                  )}
                  <div className="flex items-center gap-1">
                    {onPinNote && (
                      <PinButton
                        onClick={() => onPinNote(prop.titulo, prop.paragrafoModelo, "Intervenção")}
                      />
                    )}
                    <CopyButton text={prop.paragrafoModelo} label="Parágrafo" />
                  </div>
                </div>

                <div className="mt-3.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {C5_FIELDS.map((el) => (
                    <div
                      key={el.key}
                      className="rounded-xl border border-[#222733] bg-[#161A22] p-2.5"
                    >
                      <span className="font-mono text-[10px] font-semibold text-rose-300">
                        {el.label}
                      </span>
                      {isEditing ? (
                        <textarea
                          aria-label={`${el.label} da proposta ${idx + 1}`}
                          value={prop[el.key]}
                          rows={3}
                          onChange={(e) => updateProposta({ [el.key]: e.target.value })}
                          className="mt-1.5 w-full rounded-lg border border-indigo-400/50 bg-[#0F1218] p-2 text-xs leading-relaxed text-zinc-100 outline-none focus:border-indigo-400"
                        />
                      ) : (
                        <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                          {prop[el.key]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-3.5 border-t border-[#1E232E] pt-3">
                  {isEditing ? (
                    <textarea
                      aria-label={`Parágrafo modelo de ${prop.titulo}`}
                      value={prop.paragrafoModelo}
                      rows={4}
                      onChange={(e) => updateProposta({ paragrafoModelo: e.target.value })}
                      className="w-full rounded-xl border border-indigo-400/50 bg-[#0F1218] p-2.5 text-xs leading-relaxed text-zinc-100 outline-none focus:border-indigo-400"
                    />
                  ) : (
                    <p className="text-xs leading-relaxed text-zinc-200">{prop.paragrafoModelo}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-[#222733] bg-[#12151C] p-4">
          <p className="text-[11px] font-medium text-emerald-400">Fechamento</p>
          <EditableText
            value={conclusao.fraseFechamento}
            isEditing={isEditing}
            onChange={(fraseFechamento) =>
              updateEstrutura((prev) => ({
                ...prev,
                conclusao: { ...prev.conclusao, fraseFechamento },
              }))
            }
            className="mt-1 text-sm leading-relaxed text-zinc-200"
            rows={2}
            ariaLabel="Frase de fechamento"
          />
        </div>
      </section>
    </div>
  );
}
