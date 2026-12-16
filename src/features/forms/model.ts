import { z } from 'zod';

export const blockTypes = ['text', 'textarea', 'email', 'number', 'choice', 'checkbox', 'dropdown', 'rating', 'scale', 'date', 'file', 'heading', 'paragraph', 'divider'] as const;
export type BlockType = typeof blockTypes[number];
export const labels: Record<BlockType, string> = { text: 'Texte court', textarea: 'Texte long', email: 'Email', number: 'Nombre', choice: 'Choix unique', checkbox: 'Cases à cocher', dropdown: 'Liste déroulante', rating: 'Note étoiles', scale: 'Échelle', date: 'Date', file: 'Fichier', heading: 'Titre', paragraph: 'Texte informatif', divider: 'Séparateur' };
export const blockSchema = z.object({ id: z.string().min(1), type: z.enum(blockTypes), label: z.string().max(500), help: z.string().max(1000), required: z.boolean(), options: z.array(z.string().max(200)).max(30), defaultValue: z.string().max(1000), max: z.number().int().min(2).max(10) });
export type Block = z.infer<typeof blockSchema>;
export const ruleSchema = z.object({ id: z.string(), source: z.string(), operator: z.enum(['equals', 'notEquals', 'contains', 'greater', 'less', 'answered']), value: z.string().max(500), target: z.string(), action: z.enum(['show', 'hide']) });
export type Rule = z.infer<typeof ruleSchema>;
export const calculationSchema = z.object({ id: z.string(), label: z.string().min(1).max(100), unit: z.string().max(20), initial: z.number().finite(), terms: z.array(z.object({ source: z.string(), multiplier: z.number().finite() })).max(50) });
export type Calculation = z.infer<typeof calculationSchema>;
export const formSchema = z.object({ id: z.string(), title: z.string().trim().min(1).max(150), description: z.string().max(2000), category: z.string().max(100), icon: z.string().max(8), status: z.enum(['draft', 'published']), updated: z.string(), blocks: z.array(blockSchema).max(100), rules: z.array(ruleSchema).max(100), calculations: z.array(calculationSchema).max(20), thankYou: z.string().max(1000), theme: z.enum(['mint', 'ink', 'lavender']) });
export type Form = z.infer<typeof formSchema>;
export type Answer = string | number | string[];
export type Answers = Record<string, Answer>;
export interface Submission { id: string; formId: string; date: string; answers: Answers; }
export interface Insight { summary: string; themes: string[]; sentiment: { positive: number; neutral: number; negative: number }; recommendations: string[]; }
export function newBlock(type: BlockType): Block { return { id: crypto.randomUUID(), type, label: labels[type], help: '', required: false, options: ['Option 1', 'Option 2', 'Option 3'], defaultValue: '', max: 5 }; }
export function newForm(): Form { return { id: crypto.randomUUID(), title: 'Formulaire sans titre', description: '', category: 'Général', icon: '✳', status: 'draft', updated: new Date().toISOString(), blocks: [], rules: [], calculations: [], thankYou: 'Merci ! Votre réponse a bien été reçue.', theme: 'mint' }; }
export function isInformative(block: Block) { return ['heading', 'paragraph', 'divider'].includes(block.type); }
export function conditionMatches(rule: Rule, answers: Answers): boolean {
  const answer = answers[rule.source];
  const text = Array.isArray(answer) ? answer.join(', ') : String(answer ?? '');
  switch (rule.operator) {
    case 'equals': return text === rule.value;
    case 'notEquals': return text !== rule.value;
    case 'contains': return Array.isArray(answer) ? answer.includes(rule.value) : text.includes(rule.value);
    case 'answered': return text.trim() !== '';
    case 'greater': return text !== '' && Number.isFinite(Number(text)) && Number(text) > Number(rule.value);
    case 'less': return text !== '' && Number.isFinite(Number(text)) && Number(text) < Number(rule.value);
  }
}
export function visibleBlocks(form: Form, answers: Answers): Block[] {
  // Only earlier questions can drive visibility. Hidden answers cannot affect downstream rules.
  const effective: Answers = {};
  return form.blocks.filter(block => {
    const rules = form.rules.filter(rule => rule.target === block.id);
    const shows = rules.filter(rule => rule.action === 'show');
    const hides = rules.filter(rule => rule.action === 'hide');
    const visible = (shows.length === 0 || shows.some(rule => conditionMatches(rule, effective))) && !hides.some(rule => conditionMatches(rule, effective));
    if (visible && answers[block.id] !== undefined) effective[block.id] = answers[block.id]!;
    return visible;
  });
}
export function cleanAnswers(form: Form, answers: Answers): Answers { return Object.fromEntries(visibleBlocks(form, answers).filter(b => !isInformative(b)).map(b => [b.id, answers[b.id] ?? b.defaultValue])); }
export function calculate(form: Form, answers: Answers) {
  const clean = cleanAnswers(form, answers);
  return form.calculations.map(c => ({ ...c, total: c.terms.reduce((sum, term) => { const value = clean[term.source]; const n = typeof value === 'number' || typeof value === 'string' ? Number(value) : 0; return sum + (Number.isFinite(n) ? n : 0) * term.multiplier; }, c.initial) }));
}
export function validateAnswers(form: Form, answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const b of visibleBlocks(form, answers)) {
    if (isInformative(b)) continue;
    const value = answers[b.id] ?? b.defaultValue;
    const empty = value === undefined || String(value).trim() === '' || (Array.isArray(value) && value.length === 0);
    if (empty) { if (b.required) errors[b.id] = 'Cette réponse est obligatoire.'; continue; }
    if (String(value).length > 5000) errors[b.id] = 'Réponse trop longue (5 000 caractères maximum).';
    if (b.type === 'email' && !z.email().safeParse(value).success) errors[b.id] = 'Saisissez une adresse email valide.';
    if (b.type === 'number' && !Number.isFinite(Number(value))) errors[b.id] = 'Saisissez un nombre valide.';
    if (['choice', 'dropdown'].includes(b.type) && !b.options.includes(String(value))) errors[b.id] = 'Choisissez une option proposée.';
    if (b.type === 'checkbox' && (!Array.isArray(value) || value.some(v => !b.options.includes(v)))) errors[b.id] = 'Choisissez uniquement les options proposées.';
    if (['rating', 'scale'].includes(b.type) && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > b.max)) errors[b.id] = `Choisissez une note entre 1 et ${b.max}.`;
    if (b.type === 'date' && !z.iso.date().safeParse(value).success) errors[b.id] = 'Choisissez une date valide.';
  }
  return errors;
}
export function validateStructure(form: Form): string | null {
  const parsed = formSchema.safeParse(form); if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Formulaire invalide.';
  if (!form.blocks.some(b => !isInformative(b))) return 'Ajoutez au moins une question.';
  for (const b of form.blocks) { if (!isInformative(b) && !b.label.trim()) return 'Chaque question doit avoir un libellé.'; if (['choice', 'checkbox', 'dropdown'].includes(b.type) && (b.options.length === 0 || b.options.some(o => !o.trim()) || new Set(b.options).size !== b.options.length)) return 'Les options doivent être non vides et uniques.'; }
  for (const r of form.rules) { const source = form.blocks.findIndex(b => b.id === r.source); const target = form.blocks.findIndex(b => b.id === r.target); if (source < 0 || target <= source) return 'Une règle doit cibler une question située après sa source.'; }
  return null;
}
export function csvFor(form: Form, submissions: Submission[]): string {
  const safe = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replaceAll('"', '""')}"`;
  const blocks = form.blocks.filter(b => !isInformative(b));
  return '\uFEFF' + [['Date', ...blocks.map(b => b.label)], ...submissions.map(s => [s.date, ...blocks.map(b => String(s.answers[b.id] ?? ''))])].map(row => row.map(safe).join(';')).join('\r\n');
}
