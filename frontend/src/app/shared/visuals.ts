export const poiCategories = [
  { value: 'plaza', label: 'Plazas', icon: 'bi-bounding-box', color: '#a8432f' },
  { value: 'iglesia', label: 'Iglesias', icon: 'bi-building', color: '#8a5a2b' },
  { value: 'museo', label: 'Museos', icon: 'bi-bank', color: '#2f6b62' },
  { value: 'monumento', label: 'Monumentos', icon: 'bi-columns', color: '#6d597a' },
  { value: 'teatro', label: 'Teatros', icon: 'bi-masks', color: '#9c3d54' },
  { value: 'mercado', label: 'Mercados', icon: 'bi-basket', color: '#b1791f' },
  { value: 'otro', label: 'Otros', icon: 'bi-geo-alt', color: '#7a675c' }
] as const;

export const heritageLevels = [
  { value: 'national', label: 'Valor nacional' },
  { value: 'regional', label: 'Valor regional' },
  { value: 'local', label: 'Valor local' }
] as const;

export const routeThemes = [
  { value: 'general', label: 'Historia general' },
  { value: 'casonas', label: 'Casonas' },
  { value: 'religioso', label: 'Religioso' },
  { value: 'republicano', label: 'Republicano' }
] as const;

export const reportCategories = [
  { value: 'damage', label: 'Daño patrimonial', icon: 'bi-bricks' },
  { value: 'cleaning', label: 'Limpieza', icon: 'bi-trash3' },
  { value: 'lighting', label: 'Alumbrado', icon: 'bi-lightbulb' },
  { value: 'insecurity', label: 'Inseguridad', icon: 'bi-shield-exclamation' },
  { value: 'accessibility', label: 'Accesibilidad', icon: 'bi-universal-access' },
  { value: 'other', label: 'Otro', icon: 'bi-three-dots' }
] as const;

export function poiCategory(value?: string) {
  return poiCategories.find((item) => item.value === value) ?? poiCategories[6];
}

export function reportCategory(value?: string) {
  return reportCategories.find((item) => item.value === value) ?? reportCategories[5];
}

export function heritageLevelLabel(value?: string): string {
  return heritageLevels.find((item) => item.value === value)?.label ?? 'Patrimonio local';
}

export function themeLabel(value?: string): string {
  return routeThemes.find((item) => item.value === value)?.label ?? 'Historia general';
}

export function difficultyLabel(value?: string): string {
  if (value === 'moderate') return 'Moderada';
  if (value === 'demanding') return 'Exigente';
  return 'Fácil';
}

export function reportStatusLabel(value?: string): string {
  if (value === 'reviewing') return 'En revisión';
  if (value === 'resolved') return 'Resuelto';
  if (value === 'rejected') return 'Rechazado';
  return 'Pendiente';
}

export function publicationLabel(value?: string): string {
  if (value === 'published') return 'Publicado';
  if (value === 'archived') return 'Archivado';
  return 'Borrador';
}

export function formatMinutes(value?: number): string {
  if (!value) return 'Duración libre';
  if (value < 60) return `${value} min`;
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

export function formatDate(value?: string): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

export function mapsLink(coordinates?: [number, number] | number[]): string {
  if (!coordinates || coordinates.length < 2) return 'https://www.openstreetmap.org/#map=16/11.4055/-69.677';
  return `https://www.openstreetmap.org/?mlat=${coordinates[1]}&mlon=${coordinates[0]}#map=18/${coordinates[1]}/${coordinates[0]}`;
}
