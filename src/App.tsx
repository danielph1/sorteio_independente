import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Gift, LockKeyhole, MessageCircle, ShieldCheck, Ticket, X } from 'lucide-react';
import { configured, configMessage, db, type PublicStatus, type RegistrationResult } from './supabase';
import './style.css';
import { enableMetaPixel, getPixelConsentChoice, setPixelConsent, trackConfirmedLead } from './pixel';
import { getCadastroSource } from './origem';
import { normalizeBrazilianMobile, validateBrazilianMobile } from './telefone';

const states = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
const origins = ['Instagram', 'Facebook', 'WhatsApp', 'Indicação', 'Outros'];

interface FormValues {
  name: string; cpf: string; phone: string; weeks: string; city: string;
  state: string; email: string; dueDate: string; origin: string;
  employed: ''|'yes'|'no'; rules: boolean; marketing: boolean; trap: string;
}
const initial: FormValues = {
  name: '', cpf: '', phone: '', weeks: '', city: '', state: '', email: '',
  dueDate: '', origin: '', employed: '', rules: false, marketing: false, trap: ''
};
const numbersOnly = (value: string) => value.replace(/\D/g, '');
const formatCPF = (raw: string) => numbersOnly(raw).slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2');
const formatPhone = (raw: string) => {
  const n = normalizeBrazilianMobile(raw).slice(0, 11);
  if (n.length <= 2) return n;
  const mask = n.length <= 7 ? n.slice(2) : n.slice(2, 7) + '-' + n.slice(7);
  return `(${n.slice(0, 2)}) ${mask}`;
};
function validCPF(input: string) {
  const cpf = numbersOnly(input);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let length = 9; length <= 10; length++) {
    const sum = [...cpf.slice(0, length)].reduce((total, digit, i) => total + Number(digit) * (length + 1 - i), 0);
    const digit = (sum * 10) % 11 % 10;
    if (digit !== Number(cpf[length])) return false;
  }
  return true;
}
function BrazilianDate({value, onChange, ...props}: {value: string; onChange: (v:string) => void; required?: boolean}) {
  // Input nativo permite teclado/seleção de data em celular, mantendo data no formato ISO para o banco.
  return <input type="date" value={value} onChange={event => onChange(event.target.value)} {...props} />;
}
function Terms({onClose}: {onClose: () => void}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="terms-title">
      <header className="modal-heading"><h2 id="terms-title">Termos de Uso e regulamento</h2><button className="close" type="button" aria-label="Fechar termos" onClick={onClose}><X size={20}/></button></header>
      <div className="modal-body">
        <p><strong>1. Participação.</strong> O cadastro é gratuito e reservado a gestantes. Para participar, forneça informações verdadeiras e complete os campos obrigatórios.</p>
        <p><strong>2. Cadastro único.</strong> Cada CPF poderá possuir uma única inscrição nesta campanha. Caso já tenha se inscrito, o sistema mostrará o mesmo número de participação, sem criar um novo cadastro.</p>
        <p><strong>3. Dados pessoais.</strong> Nome, CPF, contato e informações sobre a gestação serão utilizados para validar a inscrição, administrar o sorteio e contatar a contemplada. O consentimento para receber novidades no WhatsApp é separado do aceite deste termo.</p>
        <p><strong>4. Número.</strong> Após o cadastro válido, será atribuído um número entre 00000 e 99999. O método efetivo de apuração, data do resultado, organizador e entrega do prêmio devem constar no regulamento definitivo.</p>
        <p><strong>5. Direitos.</strong> A organizadora deve informar um canal de contato e o prazo de retenção para solicitações de acesso, correção e exclusão, conforme a legislação aplicável.</p>
        <p><strong>6. Pixel de publicidade.</strong> Com a sua autorização opcional, o site utiliza o Meta Pixel para medir visualizações e novas inscrições. Essa escolha pode ser alterada a qualquer momento no formulário. Não enviamos nome, CPF, telefone ou dados da gestação ao Pixel.</p>
      </div>
      
    </section>
  </div>;
}

export default function App() {
  const [form, setForm] = useState<FormValues>(initial);
  const [raffle, setRaffle] = useState<PublicStatus|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [ticketNumber, setTicketNumber] = useState<number|null>(null);
  const [protocol, setProtocol] = useState('');
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [consentBannerOpen, setConsentBannerOpen] = useState(() => getPixelConsentChoice() === null);
  const updatePixelChoice = (granted: boolean) => {
    setPixelConsent(granted);
    setConsentBannerOpen(false);
  };
  const change = <K extends keyof FormValues>(field: K, value: FormValues[K]) => setForm(old => ({...old, [field]: value}));
  const phoneStatus = validateBrazilianMobile(form.phone);
  const phoneFeedback = (phoneTouched || normalizeBrazilianMobile(form.phone).length === 11) && form.phone.length > 0 && !phoneStatus.valid ? phoneStatus.message : '';

  useEffect(() => { enableMetaPixel(); }, []);

  useEffect(() => {
    if (!db) { setLoading(false); return; }
    let live = true;
    db.rpc('public_status').then(({data, error:err}) => {
      if (!live) return;
      if (err || !data) setError('Não foi possível consultar o sorteio. Verifique a configuração do Supabase.');
      else setRaffle(data as PublicStatus);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);
  const isOpen = raffle?.status === 'open' && (!raffle.registration_closes_at || Date.now() <= new Date(raffle.registration_closes_at).getTime());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (form.trap) return;
    if (!db || !raffle || !isOpen) { setError('Inscrições indisponíveis no momento.'); return; }
    if (!validCPF(form.cpf)) { setError('Confira o CPF informado.'); return; }
    const phoneCheck = validateBrazilianMobile(form.phone);
    if (!phoneCheck.valid) { setPhoneTouched(true); setError(phoneCheck.message); return; }
    const digits = normalizeBrazilianMobile(form.phone);
    const weeks = Number(form.weeks);
    if (!Number.isInteger(weeks) || weeks < 1 || weeks > 45) { setError('Informe as semanas de gestação (1 a 45).'); return; }
    if (!form.name.trim() || !form.city.trim() || !form.state || !form.email.trim() || !form.dueDate || !form.origin || !form.employed || !form.rules) {
      setError('Preencha todos os campos obrigatórios e aceite o regulamento e os Termos de Uso.'); return;
    }
    setSaving(true);
    try {
      const {data, error: rpcError} = await db.rpc('register_entry', {
        p: {
          full_name: form.name.trim(),
          cpf: numbersOnly(form.cpf),
          phone: digits,
          gestation_weeks: weeks,
          city: form.city.trim(),
          state: form.state,
          email: form.email.trim(),
          due_date: form.dueDate,
          discovery_source: form.origin,
          formal_job: form.employed === 'yes',
          privacy_consent: form.rules,
          marketing_consent: form.marketing,
          whatsapp_confirmation_consent: true,
          source: getCadastroSource()
        }
      });
      if (rpcError) { setError(rpcError.message); return; }
      const result = data as RegistrationResult | null;
      const number = Number(result?.raffle_number);
      if (!result || !Number.isInteger(number) || number < 0 || number > 99999) {
        setError('Não foi possível confirmar o número. Entre em contato com a organização.'); return;
      }
      setAlreadyRegistered(result.existing === true);
      setProtocol(result.protocol || '');
      setTicketNumber(number);
      if (result.existing !== true) trackConfirmedLead();
    } catch { setError('Não foi possível concluir a inscrição. Confira a conexão e tente novamente.'); }
    finally { setSaving(false); }
  }
  const readyError = !configured ? (configMessage || 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY na Vercel.') : !loading && raffle && !isOpen ? 'As inscrições não estão abertas neste momento.' : '';
  return <>
    <main className="page">
      <header className="site-brand"><div className="brand-mark">♥</div><div><strong>Sorteio Cesta Bebê</strong><span>EXCLUSIVO PARA GESTANTES</span></div></header>
      <div className="heading"><div className="tag">♥ SÓ PARA GESTANTES</div><h1>Preencha o formulário para garantir o<br className="desktop-break"/> seu número do sorteio</h1><p>Cesta completa para o bebê · participação gratuita · número sai na hora</p></div>
      <section className="form-card" aria-label="Inscrição no sorteio">
        {ticketNumber !== null ? <div className="confirmed"><CheckCircle2 size={35} color="#20a56c"/><h2>{alreadyRegistered ? 'Inscrição já existente!' : 'Inscrição confirmada!'}</h2><p>Este é o seu número para o sorteio:</p><div className="ticket-number"><Ticket size={20}/>{String(ticketNumber).padStart(5,'0')}</div><p>Guarde este número e o protocolo. Se informar novamente o mesmo CPF, receberá o mesmo número.</p><p>Protocolo: <strong>{protocol}</strong></p><button type="button" className="submit-button" onClick={() => { setTicketNumber(null); setProtocol(''); setAlreadyRegistered(false); setPhoneTouched(false); setForm(initial); }}>Voltar ao formulário</button></div> : <>
          <h2>Garanta o seu número</h2><p className="form-note">100% gratuito, só para gestantes. O número sai na hora.<br/><span>Todos os campos são obrigatórios, exceto as novidades por WhatsApp.</span></p>
          <form onSubmit={submit}>
            <label className="field full">Nome completo<input required minLength={3} maxLength={120} autoComplete="name" placeholder="Como no seu documento" value={form.name} onChange={e => change('name',e.target.value)} /></label>
            <div className="field-grid"><label className="field">CPF<input required inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={form.cpf} onChange={e => change('cpf',formatCPF(e.target.value))} maxLength={14}/></label><label className="field">WhatsApp com DDD<input required inputMode="tel" type="tel" autoComplete="tel-national" placeholder="(00) 00000-0000" value={form.phone} maxLength={15} onBlur={() => setPhoneTouched(true)} onChange={e => { change('phone', formatPhone(e.target.value)); setError(''); }} aria-invalid={Boolean(phoneFeedback)} aria-describedby={phoneFeedback ? 'phone-error' : undefined} />{phoneFeedback && <small id="phone-error" className="phone-validation-message" role="alert">{phoneFeedback}</small>}</label></div>
            <div className="field-grid"><label className="field">Semanas de gestação<input required inputMode="numeric" type="number" min={1} max={45} placeholder="Ex.: 24" value={form.weeks} onChange={e => change('weeks',e.target.value)} /></label><label className="field">Cidade<input required minLength={2} maxLength={100} placeholder="Sua cidade" value={form.city} onChange={e => change('city',e.target.value)} /></label></div>
            <label className="field short-field">Estado<select required value={form.state} onChange={e => change('state',e.target.value)}><option value="">UF</option>{states.map(state => <option key={state} value={state}>{state}</option>)}</select></label>
            <label className="field full">E-mail<input required type="email" maxLength={254} autoComplete="email" placeholder="seuemail@exemplo.com" value={form.email} onChange={e => change('email',e.target.value)} /></label>
            <div className="field-grid"><label className="field">Data prevista do parto<BrazilianDate required value={form.dueDate} onChange={value => change('dueDate',value)}/></label><label className="field">Como conheceu o sorteio?<select required value={form.origin} onChange={e => change('origin',e.target.value)}><option value="">Selecione</option>{origins.map(source => <option key={source} value={source}>{source}</option>)}</select></label></div>
            <fieldset className="employment"><legend>Você trabalha de carteira assinada?</legend><div className="employment-options"><label className={form.employed==='yes'?'picked':''}><input type="radio" name="employed" required checked={form.employed==='yes'} onChange={() => change('employed','yes')}/>Sim</label><label className={form.employed==='no'?'picked':''}><input type="radio" name="employed" checked={form.employed==='no'} onChange={() => change('employed','no')}/>Não</label></div></fieldset>
            <div className="consent"><label><input type="checkbox" required checked={form.rules} onChange={e => change('rules',e.target.checked)}/><span>Aceito o regulamento e autorizo o uso dos meus dados nesta promoção, conforme os <button className="text-link" type="button" onClick={() => setTermsOpen(true)}>Termos de Uso</button>. <strong>(obrigatório)</strong></span></label><label><input type="checkbox" checked={form.marketing} onChange={e => change('marketing',e.target.checked)}/><span>Autorizo receber novidades e os próximos sorteios no WhatsApp. <strong>(opcional)</strong></span></label></div>
            <div className="hint"><MessageCircle size={17}/><span>Ao enviar, autorizo receber pelo WhatsApp informado informações sobre esta inscrição e pela página <b>Mamãe, seu direito é prioridade.</b></span></div>
            <input className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.trap} onChange={e => change('trap',e.target.value)} />
            {(error || readyError) && <div className="error" role="alert">{error || readyError}</div>}
            <button className="submit-button" type="submit" disabled={saving || loading || !isOpen || !configured}><Gift size={16}/>{saving ? 'Enviando inscrição...' : 'Enviar e receber meu número'}</button>
            <p className="secure"><LockKeyhole size={12}/> Dados protegidos. Sem cobrança, nunca.</p>
          </form>
        </>}
      </section>
      <div className="trust"><span><CheckCircle2 size={12}/>100% gratuito</span><span><ShieldCheck size={12}/>Consulte o regulamento para o resultado</span><span><Ticket size={12}/>Número de 00000 a 99999</span></div>
      <button className="privacy-preferences-link" type="button" onClick={() => setConsentBannerOpen(true)}>Configurar medição de visitas</button>
    </main>
    {consentBannerOpen && <section className="pixel-consent-banner" role="region" aria-label="Privacidade e tecnologias de medição">
      <div className="pixel-consent-copy">
        <strong>Privacidade e tecnologias de medição</strong>
        <p>Com sua autorização, usamos o Meta Pixel para medir anúncios e visitas. Você pode aceitar ou recusar sem afetar sua inscrição. Saiba mais nos <button type="button" className="pixel-consent-link" onClick={() => setTermsOpen(true)}>Termos de Uso</button>.</p>
      </div>
      <div className="pixel-consent-actions">
        <button type="button" className="pixel-consent-deny" onClick={() => updatePixelChoice(false)}>Recusar</button>
        <button type="button" className="pixel-consent-accept" onClick={() => updatePixelChoice(true)}>Aceitar medição</button>
      </div>
    </section>}
    {termsOpen && <Terms onClose={() => setTermsOpen(false)}/>}
  </>;
}
