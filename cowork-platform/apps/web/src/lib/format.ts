// lib/format.ts
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// A data de entrega é um dia, guardado à meia-noite UTC. Exibir em horário local
// mostraria o dia anterior no fuso do Brasil, então a exibição é sempre em UTC.
export function formatDueDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'short' });
}

// Valor para <input type="date"> (AAAA-MM-DD)
export function toDateInputValue(iso: string | null) {
  return iso ? iso.slice(0, 10) : '';
}

export function isOverdue(iso: string) {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return iso.slice(0, 10) < today;
}