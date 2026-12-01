import { EnemPlanoRedacao } from "@/types/enem";

export function PrintableLessonView({ plano }: { plano: EnemPlanoRedacao }) {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;

  return (
    <article className="hidden bg-white text-slate-900 print:block">
      <header className="border-b-2 border-slate-900 pb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Redação ENEM AI · Roteiro de Aula · {plano.eixoTematico}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-950">{plano.tema}</h1>
        <p className="mt-1 text-sm text-slate-700">{plano.recorteTematico}</p>
      </header>

      <section className="mt-5 print-avoid-break">
        <h2 className="border-b border-slate-300 pb-1 text-base font-bold uppercase text-slate-900">
          1. Introdução
        </h2>
        <div className="mt-2 space-y-1.5 text-sm">
          <p>
            <strong>Contextualização:</strong> {introducao.contextualizacao}
          </p>
          <p>
            <strong>Problema Central:</strong> {introducao.problemaCentral}
          </p>
          <p>
            <strong>Tese Sugerida:</strong> {introducao.teseSugerida}
          </p>
          <p>
            <strong>Repertório de Abertura:</strong> {introducao.repertorioAbertura.titulo} (
            {introducao.repertorioAbertura.autorOuFonte})
            {introducao.repertorioAbertura.precisaVerificacao ? " [Verificar fonte]" : ""} —{" "}
            {introducao.repertorioAbertura.comoConectar}
          </p>
        </div>
      </section>

      {[
        { label: "2. Desenvolvimento 1 (D1)", bloco: d1 },
        { label: "3. Desenvolvimento 2 (D2)", bloco: d2 },
      ].map(({ label, bloco }) => (
        <section key={label} className="mt-5 print-avoid-break">
          <h2 className="border-b border-slate-300 pb-1 text-base font-bold uppercase text-slate-900">
            {label} — {bloco.titulo}
          </h2>
          <p className="mt-2 text-sm text-slate-800">{bloco.ideiaCentral}</p>

          <div className="mt-2 space-y-2 text-sm">
            {bloco.argumentos.map((arg, idx) => (
              <div key={idx} className="rounded border border-slate-200 p-2.5">
                <p className="font-semibold text-slate-950">{arg.titulo}</p>
                <p className="text-xs text-slate-700">
                  <strong>Causa:</strong> {arg.causa} | <strong>Consequência:</strong>{" "}
                  {arg.consequencia}
                </p>
                <p className="mt-1 italic text-slate-800">{arg.desenvolvimentoSugerido}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 space-y-1 text-xs text-slate-800">
            {bloco.repertorios.map((rep, idx) => (
              <p key={idx}>
                <strong>Repertório ({rep.tipo}):</strong> {rep.titulo} ({rep.autorOuFonte})
                {rep.precisaVerificacao ? " [Verificar fonte]" : ""} — {rep.comoConectar}
              </p>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-5 print-avoid-break">
        <h2 className="border-b border-slate-300 pb-1 text-base font-bold uppercase text-slate-900">
          4. Conclusão e Propostas de Intervenção
        </h2>
        <p className="mt-2 text-sm">
          <strong>Retomada da Tese:</strong> {conclusao.retomadaTese}
        </p>

        <div className="mt-2 space-y-3 text-sm">
          {conclusao.propostasIntervencao.map((prop, idx) => (
            <div key={idx} className="rounded border border-slate-300 p-3 print-avoid-break">
              <p className="font-bold text-slate-950">{prop.titulo}</p>
              <ul className="mt-1 list-disc pl-5 text-xs text-slate-800">
                <li>
                  <strong>Agente:</strong> {prop.agente}
                </li>
                <li>
                  <strong>Ação:</strong> {prop.acao}
                </li>
                <li>
                  <strong>Meio/Modo:</strong> {prop.meioModo}
                </li>
                <li>
                  <strong>Efeito:</strong> {prop.efeitoFinalidade}
                </li>
                <li>
                  <strong>Detalhamento:</strong> {prop.detalhamento}
                </li>
              </ul>
              <p className="mt-2 text-xs text-slate-900">
                <strong>Parágrafo modelo:</strong> {prop.paragrafoModelo}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-2 text-sm">
          <strong>Fechamento:</strong> {conclusao.fraseFechamento}
        </p>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-4 print-avoid-break">
        <div>
          <h2 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase text-slate-900">
            Palavras-chave
          </h2>
          <ul className="mt-2 space-y-1 text-xs text-slate-800">
            {plano.palavrasChave.map((kw, idx) => (
              <li key={idx}>
                <strong>{kw.termo}</strong> ({kw.categoria}): {kw.comoUsar}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase text-slate-900">
            Conceitos-chave
          </h2>
          <ul className="mt-2 space-y-1 text-xs text-slate-800">
            {plano.conceitos.map((c, idx) => (
              <li key={idx}>
                <strong>{c.nome}</strong> ({c.area}): {c.aplicacaoNoTema}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
