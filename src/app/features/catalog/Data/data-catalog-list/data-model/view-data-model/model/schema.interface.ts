import { CreatedBy, ModifiedBy } from "@app/features/organization/configuration/models/meta-data-form";

export interface Schema {
  name: string;
  description: string;
  type: string;
  tags: string[];
}


export interface SchemaResponse {
    id: string
    dataModelVersionId: string
    organizationId: string
    projectId: string
    catalogueId: string
    collectionId: string
    name: string
    description: string
    type: string
    tags: string[]
    dataSetCount: number
    dataFieldCount: number
    createdAt: number
    modifiedAt: number
    createdBy: CreatedBy
    modifiedBy: ModifiedBy
    etag: number
    isExpanded: boolean
    governanceRelationIds?: string[];
  }