import type { Form, Submission, Insight } from './model';

/** Contracts for the later backend request. Implement server-side authentication and schema validation there. */
export interface FormRepository {
  list(): Promise<Form[]>;
  get(id: string): Promise<Form>;
  save(form: Form): Promise<Form>;
  remove(id: string): Promise<void>;
  listSubmissions(formId: string): Promise<Submission[]>;
  getPublished(id: string): Promise<Form>;
  submit(formId: string, answers: Submission['answers']): Promise<void>;
  upload(formId: string, file: File): Promise<string>;
}
export interface FormAI {
  generate(brief: string): Promise<Form>;
  improve(form: Form, instruction: string): Promise<Form>;
  analyze(form: Form, submissions: Submission[]): Promise<Insight>;
}
export class IntegrationPendingError extends Error { constructor() { super('Le raccordement au backend est prévu dans la prochaine étape.'); } }
const pending = async (): Promise<never> => { throw new IntegrationPendingError(); };
export const repository: FormRepository = { list: pending, get: pending, save: pending, remove: pending, listSubmissions: pending, getPublished: pending, submit: pending, upload: pending };
export const formAI: FormAI = { generate: pending, improve: pending, analyze: pending };
