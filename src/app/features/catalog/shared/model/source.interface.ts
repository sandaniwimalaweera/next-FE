import { IFile } from "./ISource.interface"

export interface Source {
  name: string
  version: string
  description: string
  classification: string[]
  businessOwners: string[]
  technicalOwners: string[]
  terms: string
  termUrls: TermUrl[]
  dataPolicy: string
  status: string
  connections: Connection[]
  referenceType: string
  avatar: string
  files: IFile[];
}

export interface TermUrl {
  url: string
  date: string;
  name: string;
}

export interface Connection {
  type: string
  name: string
  config: Config
}

export interface Config {
  dbType: string
  connectionMethod: string
  host: string
  apiUrl: string
  port: string
  authenticationCredentials: string
  schemaSyncMode: string
}
