export enum DataSourceType {
  DATABASE = 'DATABASE',
  DATA_WAREHOUSE = 'DATA_WAREHOUSE',
  DATA_LAKE = 'DATA_LAKE',
  API = 'API',
  FILE_SYSTEM = 'FTP',
  SAAS_APPLICATION = 'SAAS',
  STREAMING_PLATFORM = 'STREAM',
  ETL_TOOL = 'ETL',
  BUSINESS_INTELLIGENCE = 'BUSINESS_INTELLIGENCE',

}

export const DATA_SOURCE_TYPES = [
  { name: 'Database', value: DataSourceType.DATABASE },
  { name: 'Data Warehouse', value: DataSourceType.DATA_WAREHOUSE },
  { name: 'Data Lake', value: DataSourceType.DATA_LAKE },
  { name: 'API', value: DataSourceType.API },
  { name: 'File System', value: DataSourceType.FILE_SYSTEM },
  { name: 'SaaS Application', value: DataSourceType.SAAS_APPLICATION },
  { name: 'Streaming Platform', value: DataSourceType.STREAMING_PLATFORM },
  { name: 'ETL Tool', value: DataSourceType.ETL_TOOL },
  { name: 'Business Intelligence', value: DataSourceType.BUSINESS_INTELLIGENCE },
  { name: 'Other', value: 'Other' }
];

export function getSourceTypeName(value: string): string {
  const sourceType = DATA_SOURCE_TYPES.find(type => type.value === value);
  return sourceType?.name || value;
}

