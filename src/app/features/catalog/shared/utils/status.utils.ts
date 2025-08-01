export function getStatusColor(status?: string): string {
  if (!status) return 'hsla(var(--bright-gray), 0.24)';
  
  const statusColors: Record<string, string> = {
    'TO_DO': 'hsla(var(--bright-gray), 0.24)',
    'DESIGN_IN_PROGRESS': 'hsla(var(--luxury-color), 0.24)',
    'REVIEW_IN_PROGRESS': 'hsla(var(--warning-color), 0.24)',
    'DONE': 'hsla(var(--success-color), 0.24)'
  };
  return statusColors[status] || statusColors['TO_DO'];
}

export function getLabelColor(status?: string): string {
  if (!status) return 'hsl(var(--bright-gray))';
  
  const labelColors: Record<string, string> = {
    'TO_DO': 'hsl(var(--bright-gray))',
    'DESIGN_IN_PROGRESS': 'hsl(var(--luxury-color))',
    'REVIEW_IN_PROGRESS': 'hsl(var(--warning-color))',
    'DONE': 'hsl(var(--success-color))'
  };
  return labelColors[status] || labelColors['TO_DO'];
}

export function getStatusLabel(status?: string): string {
  if (!status) return 'To do';
  
  const statusLabels: Record<string, string> = {
    'TO_DO': 'To do',
    'DESIGN_IN_PROGRESS': 'Design in Progress',
    'REVIEW_IN_PROGRESS': 'Review in Progress',
    'DONE': 'Done'
  };
  return statusLabels[status] || statusLabels['TO_DO'];
}

export enum CatalogStatus {
  TO_DO = 'TO_DO',
  DESIGN_IN_PROGRESS = 'DESIGN_IN_PROGRESS',
  REVIEW_IN_PROGRESS = 'REVIEW_IN_PROGRESS',
  DONE = 'DONE'
} 