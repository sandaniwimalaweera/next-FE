import { TermUrl } from "./source.interface"

export interface ISource {
  id: string
  name: string
  dataVersion: any
  status: string
  description: string
  type: string
  creator: string
  projectId: string
  dataReferenceStatus: any
  createBy: CreateBy;
  createdBy: CreateBy;
  modifiedBy: CreateBy;
  latestDefaultVersion: any;
  profile?:string;
  version: string;
  businessOwners: string[];
  technicalOwners: string[];
  files?: IFile[];
  termUrls?: TermUrl[];
  dataPolicies: string[];
  dataModels: string[];
  classifications: string[];
  termsAndConditions: string;
  connection: any;
  createdOn: string;
  referenceTags: string[];
  modelType: string;
  tags: string[];
  updatedAt: number;
  createdAt: number;
  linkedSources: string[];
  sourceTypes: string[];
  connectionType: string;
  dataReferenceId: string;
  dataModelVersionId: string;
  etags: string;
  organizationId: string;
  catalogueId: string;
  projectName: string;
  activeSwitch: string;
}


export interface CreateBy {
  uid: string
  name: string
  avatar?: string
} 

export interface IFile{
  fileId: string | null,
  fileName: string,
  fileExtension: string,
  fileSize: number,
  serverPath: string | null
  attachmentUrl: string | null;
}
