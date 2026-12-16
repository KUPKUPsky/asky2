import { createContext, useContext, useState, type ReactNode } from 'react';
import { examples, exampleSubmissions } from './examples';
import type { Form, Submission } from './model';
interface DemoStore { forms: Form[]; submissions: Submission[]; save: (form: Form) => void; remove: (id: string) => void; submit: (submission: Submission) => void; }
const Context = createContext<DemoStore | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [forms, setForms] = useState<Form[]>(() => structuredClone(examples));
  const [submissions, setSubmissions] = useState<Submission[]>(() => structuredClone(exampleSubmissions));
  return <Context.Provider value={{ forms, submissions, save: form => setForms(previous => previous.some(f => f.id === form.id) ? previous.map(f => f.id === form.id ? form : f) : [form, ...previous]), remove: id => { setForms(previous => previous.filter(f => f.id !== id)); setSubmissions(previous => previous.filter(s => s.formId !== id)); }, submit: submission => setSubmissions(previous => [submission, ...previous]) }}>{children}</Context.Provider>;
}
export function useDemo() { const store = useContext(Context); if (!store) throw new Error('DemoProvider absent'); return store; }
