import { DataSet } from "./dataSet.interface";

export interface User {
  uid: string;
  name: string;
}

export interface DataElement {
  name: string;
  description: string;
  dataType: string;
  defaultValue: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  nullable: boolean;
  tags: string[];
  classifications: string[];
  glossaryTerm: string;
  governanceRelationIds: string[] | null;
  id: string;
  dataModelVersionId: string;
  dataSetId: string;
  organizationId: string;
  projectId: string;
  catalogueId: string;
  collectionId: string;
  createdAt: number;
  modifiedAt: number;
  createdBy: User;
  modifiedBy: User;
  etag: number;
}

export interface IDataTable extends DataSet{
    dataFields: DataElement[];
}