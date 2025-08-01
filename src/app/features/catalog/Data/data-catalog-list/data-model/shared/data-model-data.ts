import { ModelType } from "./Model/design-status.enum";

export interface ModelTypeOption {
  value: string;
  label: string;
  disabled: boolean;
  tooltip: string;
}

export const MODEL_TYPES: ModelTypeOption[] = [
  { 
    value: ModelType.LOGICAL, 
    label: 'Logical', 
    disabled: false, 
    tooltip: 'Abstract business view of entities and their relationships, independent of implementation.' 
  },
  { 
    value: ModelType.PHYSICAL, 
    label: 'Physical', 
    disabled: false, 
    tooltip: 'Schema that directly reflects the structure of a data source, including fields, types, and layout.' 
  },
  { 
    value: ModelType.ANALYTICAL, 
    label: 'Analytical', 
    disabled: false, 
    tooltip: 'Designed for exploration, insights, or aggregations—often combining multiple sources.' 
  },
  { 
    value: ModelType.REPORTING, 
    label: 'Reporting', 
    disabled: false, 
    tooltip: 'Flattened or simplified schema built specifically for use in dashboards and static reports.' 
  },
  { 
    value: ModelType.CANONICAL, 
    label: 'Canonical', 
    disabled: false, 
    tooltip: 'A standardized and reusable data structure used to harmonize information across systems.' 
  },
  { 
    value: ModelType.ML_FEATURE, 
    label: 'ML Feature', 
    disabled: false, 
    tooltip: 'Data structure that organizes features for training, validating, or serving machine learning models.' 
  }
];

export const TAG_OPTIONS = [
  { value: 'customer', label: 'Customer Data' },
  { value: 'product', label: 'Product Data' },
  { value: 'transaction', label: 'Transaction Data' },
  { value: 'analytics', label: 'Analytics Data' },
  { value: 'master', label: 'Master Data' },
  { value: 'reference', label: 'Reference Data' },
  { value: 'operational', label: 'Operational Data' },
  { value: 'metadata', label: 'Metadata' }
];

export function getDataModelTypeLabel(value: string): string {
  if (!value) return '';
  
  const modelType = MODEL_TYPES.find(type => type.value === value);
  return modelType ? modelType.label : value;
} 