import { CreateBy } from "./ISource.interface";


export interface ICatalogItem {
  id: string;
  name: string;
  avatar: string;
  description: string;
  projectId: string | null;
  rootCollectionId: string;
  numberOfCollections: number;
  numberOfModels: number;
  numberOfApis: number;
  createdBy: CreateBy;
  status: string;
  productTour: boolean;
  scope: string;
  numberOfSources: number;
  numberOfDestinations: number;
  numberOfSharableDataModels: number;
  readOnly: boolean;
  project: boolean;
}

interface User {
  uid: string;
  name: string;
}

interface ConnectionConfig {
  dbType: string;
  connectionMethod: string;
  host: string;
  apiUrl: string;
  port: string;
  authenticationCredentials: string;
  schemaSyncMode: string;
}

interface Connection {
  type: string;
  name: string;
  config: ConnectionConfig;
}

export interface SourceSystem {
  dataReferenceId: string;
  organizationId: string;
  catalogueId: string;
  mostResentParent: string;
  projectId: string;
  name: string;
  referenceType: string;
  description: string;
  version: string;
  classifications: string[];
  businessOwners: string[];
  technicalOwners: string[];
  tags: string[];
  active: boolean;
  createdBy: User;
  modifiedBy: User;
  createdAt: number;
  updatedAt: number;
  sourceVersionId: string;
  purpose: string | null;
  termsAndConditions: string | null;
  dataPolicies: string[];
  termUrls: string[];
  dataModels: string[];
  connection: Connection;
  files: any | null;
  etags: string;
}
