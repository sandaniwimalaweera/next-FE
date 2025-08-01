export enum DesignStatus {
  TO_DO = 'TO_DO',
  DESIGN_IN_PROGRESS = 'DESIGN_IN_PROGRESS',
  REVIEW_IN_PROGRESS = 'REVIEW_IN_PROGRESS',
  DONE = 'DONE'
}

export interface DesignProgressOption {
  label: string;
  value: DesignStatus;
  action: 'forward' | 'backward';
} 

export enum ModelType {
  LOGICAL = 'LOGICAL',
  PHYSICAL = 'PHYSICAL',
  ANALYTICAL = 'ANALYTICAL',
  REPORTING = 'REPORTING',
  CANONICAL = 'CANONICAL',
  ML_FEATURE = 'ML_FEATURE'
}