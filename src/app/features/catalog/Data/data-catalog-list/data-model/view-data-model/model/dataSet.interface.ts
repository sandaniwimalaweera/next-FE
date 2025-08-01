import { DataSetType } from "./dataSetType.enum";

export interface DataSet {
    id: string;
    dataModelVersionId: string;
    organizationId: string;
    projectId?: string;
    catalogueId: string;
    collectionId: string;
    name: string;
    description: string;
    type: DataSetType;
    schema: string;
    schemaName: string;
    tags: string[];
    classifications: string[];
    assignee: string;
    governanceRelationIds: string[];
    dataFieldIds: string[];
    bgColor: string;
    createdAt: number;
    modifiedAt: number;
    createdBy: Auditor;
    modifiedBy: Auditor;
    etag: number;    
    position: { x: number; y: number };
}

export interface Auditor {
  uid: string;
  name: string;
  avatar?: string;
}

export interface DataSetFilter {
    searchTerm?: string;
    dataSetTypes?: string[];
    schema?: string;
}