import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Ellipsis,
  Factory,
  GraduationCap,
  ShoppingCart,
  Stethoscope,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  SEGMENTOS,
  buildWhatsAppUrl,
  formatPhoneBR,
  validate,
  type FormState,
} from './form-analise';

const STEPS = ['nome', 'telefone', 'empresa', 'segmento', 'descricao'] as const;
const TOTAL = STEPS.length;
const SUMMARY = TOTAL;

const SEGMENTO_ICONS: Record<string, LucideIcon> = {
  'Negócio local / Serviços': Store,
  'E-commerce': ShoppingCart,
  Infoproduto: GraduationCap,
  'Indústria / B2B': Factory,
  'Clínica / Saúde': Stethoscope,
  Outros: Ellipsis,
};

const INITIAL: FormState = {
  nome: '',
  empresa: '',
  telefone: '',
  segmento: '',
  descricao: '',
};

const inputClass =
  'w-full bg-transparent border border-white/30 rounded-2xl px-4 py-4 text-white placeholder-white/40 text-lg outline-none focus:border-[#604EE9] transition-colors';
const errorClass = 'text-red-400 text-sm mt-2';
const primaryBtn =
  'inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-[#4E3BDD] hover:bg-[#604EE9] disabled:opacity-60 text-white py-4 px-8 rounded-full font-medium text-base transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#604EE9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A1F]';
const ghostBtn =
  'inline-flex items-center gap-1.5 text-white/60 hover:text-white text-sm py-2 transition-colors outline-none focus-visible:text-white focus-visible:underline';

function firstName(nome: string) {
  return nome.trim().split(/\s+/)[0] ?? '';
}

export function FormAnaliseEtapas() {
  const [data, setData] = useState<FormState>(INITIAL);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [editingFromSummary, setEditingFromSummary] = useState(false);
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    // Sem foco no primeiro render: evita abrir o teclado no mobile ao rolar até o formulário.
    if (!hasInteracted.current) return;
    const target =
      fieldRef.current ??
      containerRef.current?.querySelector<HTMLElement>('[data-autofocus]') ??
      stepRef.current;
    target?.focus({ preventScroll: true });
  }, [step, done]);

  const update = (field: keyof FormState, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const goTo = (next: number) => {
    hasInteracted.current = true;
    setDirection(next > step ? 'forward' : 'back');
    setError(null);
    setStep(next);
    if (next === SUMMARY) setEditingFromSummary(false);
  };

  const advance = () => goTo(editingFromSummary ? SUMMARY : step + 1);

  const next = () => {
    const field = STEPS[step];
    if (field === 'nome' || field === 'telefone') {
      const fieldError = validate(data)[field];
      if (fieldError) {
        setError(fieldError);
        fieldRef.current?.focus();
        return;
      }
    }
    advance();
  };

  const submit = () => {
    // Protótipo: nada é enviado, rastreado ou redirecionado.
    console.log('[proto] payload da análise gratuita', {
      ...data,
      whatsappUrl: buildWhatsAppUrl(data),
    });
    hasInteracted.current = true;
    setDone(true);
  };

  // Sem <form>: o listener automático de envio do GTM não pode disparar no protótipo.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    next();
  };

  const restart = () => {
    hasInteracted.current = true;
    setData(INITIAL);
    setDirection('forward');
    setDone(false);
    setEditingFromSummary(false);
    setStep(0);
  };

  const animation =
    direction === 'forward'
      ? 'animate-in fade-in slide-in-from-right-6 duration-300 motion-reduce:animate-none'
      : 'animate-in fade-in slide-in-from-left-6 duration-300 motion-reduce:animate-none';

  const cardClass =
    'bg-[#0A0A1F] rounded-[32px] p-7 md:p-10 border-2 border-[#2A25A6]/50 shadow-[0_0_40px_rgba(42,37,166,0.4)] overflow-hidden';

  if (done) {
    return (
      <div className={cardClass}>
        <div
          ref={stepRef}
          tabIndex={-1}
          role="status"
          className="flex flex-col items-center text-center gap-4 py-6 outline-none animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none"
        >
          <CheckCircle2 className="size-14 text-[#604EE9]" aria-hidden="true" />
          <h3 className="text-white text-2xl md:text-3xl font-medium">
            Pronto, {firstName(data.nome) || 'Chefe'}!
          </h3>
          <p className="text-[#B8B8C0] text-base md:text-lg max-w-[420px]">
            Recebi seus dados. Vou te chamar no WhatsApp para marcar o melhor
            horário da sua análise gratuita.
          </p>
          <p className="text-white/40 text-xs">
            Protótipo: nada foi enviado. Os dados aparecem só no console.
          </p>
          <button type="button" onClick={restart} className={`${ghostBtn} mt-2`}>
            Recomeçar
          </button>
        </div>
      </div>
    );
  }

  const isSummary = step === SUMMARY;
  const progress = isSummary ? 100 : ((step + 1) / TOTAL) * 100;
  const nome1 = firstName(data.nome);

  const errorProps = (id: string) => ({
    'aria-invalid': !!error,
    'aria-describedby': error ? `${id}-error` : undefined,
  });

  const renderError = (id: string) =>
    error && (
      <p id={`${id}-error`} className={errorClass} role="alert">
        {error}
      </p>
    );

  const renderStep = () => {
    switch (STEPS[step]) {
      case 'nome':
        return (
          <StepShell
            id="nome"
            title="Como você se chama?"
            hint="Assim eu já sei com quem vou conversar, Chefe."
          >
            <input
              ref={fieldRef}
              id="nome"
              type="text"
              className={inputClass}
              placeholder="Seu nome"
              autoComplete="name"
              enterKeyHint="next"
              value={data.nome}
              onChange={(e) => update('nome', e.target.value)}
              aria-required="true"
              {...errorProps('nome')}
            />
            {renderError('nome')}
          </StepShell>
        );
      case 'telefone':
        return (
          <StepShell
            id="telefone"
            title={nome1 ? `Qual é o seu WhatsApp, ${nome1}?` : 'Qual é o seu WhatsApp?'}
            hint="É por lá que eu vou te chamar para marcar a análise."
          >
            <input
              ref={fieldRef}
              id="telefone"
              type="tel"
              inputMode="tel"
              className={inputClass}
              placeholder="(88) 99999-0000"
              autoComplete="tel-national"
              enterKeyHint="next"
              maxLength={15}
              value={data.telefone}
              onChange={(e) => update('telefone', formatPhoneBR(e.target.value))}
              aria-required="true"
              {...errorProps('telefone')}
            />
            {renderError('telefone')}
          </StepShell>
        );
      case 'empresa':
        return (
          <StepShell
            id="empresa"
            title="Qual é o nome da sua empresa?"
            hint="Se ainda não tiver um nome, pode pular."
          >
            <input
              ref={fieldRef}
              id="empresa"
              type="text"
              className={inputClass}
              placeholder="Nome da empresa"
              autoComplete="organization"
              enterKeyHint="next"
              value={data.empresa}
              onChange={(e) => update('empresa', e.target.value)}
            />
          </StepShell>
        );
      case 'segmento':
        return (
          <StepShell
            id="segmento"
            title="Qual é o segmento do seu negócio?"
            hint="Toque na opção que mais combina com você."
            as="fieldset"
          >
            <div className="grid grid-cols-2 gap-3">
              {SEGMENTOS.map((seg, i) => {
                const Icon = SEGMENTO_ICONS[seg] ?? Building2;
                const selected = data.segmento === seg;
                return (
                  <button
                    key={seg}
                    data-autofocus={(data.segmento ? selected : i === 0) || undefined}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      update('segmento', seg);
                      advance();
                    }}
                    className={`flex flex-col items-start gap-2 text-left rounded-2xl border px-4 py-4 min-h-[88px] text-sm text-white transition-colors outline-none focus-visible:border-[#604EE9] focus-visible:bg-[#604EE9]/10 active:scale-[0.98] ${
                      selected
                        ? 'border-[#604EE9] bg-[#604EE9]/20'
                        : 'border-white/30 hover:border-[#604EE9]/70 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="size-5 text-[#604EE9]" aria-hidden="true" />
                    <span className="leading-snug">{seg}</span>
                  </button>
                );
              })}
            </div>
          </StepShell>
        );
      case 'descricao':
        return (
          <StepShell
            id="descricao"
            title="Conta rapidinho o que você vende ou faz"
            hint="É opcional, mas me ajuda a chegar na reunião já com ideias."
          >
            <textarea
              ref={fieldRef}
              id="descricao"
              rows={4}
              className={`${inputClass} resize-none`}
              placeholder="Ex.: vendo roupas femininas pelo Instagram e quero vender mais no site"
              enterKeyHint="next"
              value={data.descricao}
              onChange={(e) => update('descricao', e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  next();
                }
              }}
            />
            <p className="text-white/40 text-xs mt-2 hidden md:block">
              Enter para continuar, Shift + Enter para pular linha.
            </p>
          </StepShell>
        );
    }
  };

  const summaryRows: [string, string, number][] = [
    ['Nome', data.nome.trim(), 0],
    ['WhatsApp', data.telefone, 1],
    ['Empresa', data.empresa.trim(), 2],
    ['Segmento', data.segmento, 3],
    ['O que faço/vendo', data.descricao.trim(), 4],
  ];

  const optional = STEPS[step] === 'empresa' || STEPS[step] === 'segmento';
  const showContinue = !isSummary && (STEPS[step] !== 'segmento' || !!data.segmento);

  return (
    <div
      role="form"
      aria-label="Solicitar análise gratuita"
      onKeyDown={handleKeyDown}
      className={cardClass}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/60" aria-live="polite">
              {isSummary ? 'Revisão' : `Etapa ${step + 1} de ${TOTAL}`}
            </span>
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className={ghostBtn}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Voltar
              </button>
            )}
          </div>
          <div
            className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden"
            role="progressbar"
            aria-label="Progresso do formulário"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="h-full rounded-full bg-[#604EE9] shadow-[0_0_12px_rgba(96,78,233,0.8)] transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div key={step} ref={containerRef} className={`min-h-[220px] ${animation}`}>
          {isSummary ? (
            <div data-autofocus tabIndex={-1} className="flex flex-col gap-5 outline-none">
              <div className="flex flex-col gap-2">
                <h3 className="text-white text-2xl md:text-[28px] font-medium leading-tight">
                  Tudo certo, {nome1 || 'Chefe'}?
                </h3>
                <p className="text-[#B8B8C0] text-base">
                  Confere seus dados antes de enviar. Toque em um item para corrigir.
                </p>
              </div>
              <ul className="flex flex-col divide-y divide-white/10 rounded-2xl border border-white/15 overflow-hidden">
                {summaryRows.map(([label, value, target]) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFromSummary(true);
                        goTo(target);
                      }}
                      className="flex w-full flex-col gap-0.5 px-4 py-3 text-left hover:bg-white/5 transition-colors outline-none focus-visible:bg-white/5"
                    >
                      <span className="text-white/50 text-xs">{label}</span>
                      <span className={`break-words ${value ? 'text-white' : 'text-white/30'}`}>
                        {value || 'Não informado'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            renderStep()
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          {optional && (
            <button
              type="button"
              onClick={() => {
                if (STEPS[step] === 'empresa') update('empresa', '');
                advance();
              }}
              className={`${ghostBtn} justify-center sm:mr-auto`}
            >
              Pular
            </button>
          )}
          {showContinue && (
            <button type="button" onClick={next} className={primaryBtn}>
              Continuar
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          )}
          {isSummary && (
            <button type="button" onClick={submit} className={primaryBtn}>
              Quero minha análise
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepShell({
  id,
  title,
  hint,
  as = 'div',
  children,
}: {
  id: string;
  title: string;
  hint: string;
  as?: 'div' | 'fieldset';
  children: React.ReactNode;
}) {
  const heading = (
    <span className="block text-white text-2xl md:text-[28px] font-medium leading-tight">
      {title}
    </span>
  );
  const hintEl = <p className="text-[#B8B8C0] text-base mt-2 mb-5">{hint}</p>;

  if (as === 'fieldset') {
    return (
      <fieldset className="border-0 p-0 m-0 min-w-0">
        <legend className="p-0">{heading}</legend>
        {hintEl}
        {children}
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id}>{heading}</label>
      {hintEl}
      {children}
    </div>
  );
}
