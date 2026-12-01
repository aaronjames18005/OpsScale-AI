import { ScriptType } from '../types';

async function post<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`/api/ai/${path}`, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message || 'AI service request failed.');
  return body as T;
}

export const getScalingAdvice = async (context: string, query: string): Promise<string> => {
  const result = await post<{ text: string; evidenceSource: string }>('advice', { context, query });
  return `${result.text}\n\n_Evidence source: ${result.evidenceSource}. No infrastructure changes were executed._`;
};

export const generateInfrastructureScript = async (type: ScriptType, requirements: string): Promise<string> => {
  const result = await post<{ text: string; validation: string }>('scripts', { type, requirements });
  return `${result.text}\n\n# Validation status: ${result.validation}`;
};
