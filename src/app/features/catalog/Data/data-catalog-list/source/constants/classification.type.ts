export enum DataClassificationType {
  PERSONAL_DATA = 'Personal Data',
  SENSITIVE_PERSONAL_DATA = 'Sensitive Personal Data',
  PUBLIC_DATA = 'Public Data',
  CONFIDENTIAL_DATA = 'Confidential Data',
  RESTRICTED_DATA = 'Restricted Data',
  INTERNAL_USE_ONLY = 'Internal Use Only',
  UNCLASSIFIED = 'Unclassified'
}

export const DATA_CLASSIFICATION_TYPES = [
  DataClassificationType.PERSONAL_DATA,
  DataClassificationType.SENSITIVE_PERSONAL_DATA,
  DataClassificationType.PUBLIC_DATA,
  DataClassificationType.CONFIDENTIAL_DATA,
  DataClassificationType.RESTRICTED_DATA,
  DataClassificationType.INTERNAL_USE_ONLY,
  DataClassificationType.UNCLASSIFIED
];
