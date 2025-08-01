import { Scope } from "@app/features/organization/configuration/models/meta-data-form";

export enum GlossaryStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  DEPRECATED = 'DEPRECATED',
  REVIEW_REQUESTED = 'REVIEW_REQUESTED'
}

export interface GlossaryTermPayload {
  termName: string;
  definition: string;
  abbreviation?: string;
  synonyms?: string[];
  relatedTermIds?: string[];
  domainTags?: string[];
  glossaryStatus: GlossaryStatus;
  fullQualifiedName?: string;
  owner?: string;
  scope?: keyof typeof Scope;
} 

export interface GlossaryTerm {
  id: string;
  organizationId: string;
  projectId?: string | null;
  glossaryId: string;
  termName: string;
  definition: string;
  abbreviation?: string;
  synonyms?: string[];
  relatedTermIds?: string[];
  relatedTerms?: RelatedTerm[];
  glossaryStatus: GlossaryStatus;
  domainTags?: string[];
  fullQualifiedName?: string;
  owner?: string;
  scope?: keyof typeof Scope;
  createdBy: Auditor;
  modifiedBy: Auditor;
  createdOn: number;
  modifiedOn: number;
  governanceRelationIds?: string[];
}

export interface RelatedTerm {
  id: string;
  termName: string;
}

export interface Auditor {
  uid: string;
  name: string;
  avatar?: string;
}

export interface GlossaryFilterState {
  search?: string;
  status?: GlossaryStatus[];
  tags?: string[];
  startDate?: string;
  endDate?: string;
  createdBy?: string[];
}

export interface StatusFilterOption {
  id: string;
  label: string;
  value: GlossaryStatus;
}

export interface CreatorOption {
  id: string;
  name: string;
  avatar?: string;
} 