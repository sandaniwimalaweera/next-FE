import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from '@environments/environment';
import { HttpService } from '@shared/services/http.service';
import { Observable } from 'rxjs';
import { GlossaryStatus, GlossaryTerm, GlossaryTermPayload } from './models/glossary.model';

@Injectable({
  providedIn: 'root',
})
export class GlossaryService {
  private readonly apiUrl = `${environment.apiDesignBaseUrl}/organizations`;
  private readonly httpService = inject(HttpService);

  private buildGlossaryUrl(organizationId: string, projectId: string): string {
    if (!projectId || projectId === 'null') {
      return `${this.apiUrl}/${organizationId}/glossary-terms`;
    }
    return `${this.apiUrl}/${organizationId}/projects/${projectId}/glossary-terms`;
  }

  createGlossaryTerm(
    organizationId: string,
    projectId: string,
    term: GlossaryTermPayload,
  ): Observable<void> {
    return this.httpService.makePostRequest<void>(
      this.buildGlossaryUrl(organizationId, projectId),
      term
    );
  }

  getGlossaryTerms(
    organizationId: string, 
    projectId: string,
    page = 0, 
    size = 10, 
    searchString?: string,
    glossaryStatus?: GlossaryStatus[],
    domainTags?: string[],
    startDate?: string,
    endDate?: string,
    createdBy?: string[],
    sort?: string
  ): Observable<PaginatedResponse<GlossaryTerm>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    if (sort) {
      params = params.set('sort', sort);
    } else {
      params = params.set('sort', 'modifiedOn,desc');
    }
    
    if (searchString?.trim()) {
      params = params.set('searchString', searchString.trim());
    }
    
    if (glossaryStatus && glossaryStatus.length > 0) {
      params = params.set('glossaryStatus', glossaryStatus.join(','));
    }
    
    if (domainTags && domainTags.length > 0) {
      params = params.set('domainTags', domainTags.join(','));
    }
    
    if (startDate) {
      params = params.set('startDate', startDate);
    }

    if (endDate) {
      params = params.set('endDate', endDate);
    }
    
    if (createdBy && createdBy.length > 0) {
      params = params.set('createdBy', createdBy.join(','));
    }
    
    return this.httpService.makeGetRequest<PaginatedResponse<GlossaryTerm>>(
      this.buildGlossaryUrl(organizationId, projectId),
      { params }
    );
  }

  getGlossaryTermById(
    organizationId: string,
    termId: string,
    projectId: string
  ): Observable<GlossaryTerm> {
    return this.httpService.makeGetRequest<GlossaryTerm>(
      `${this.buildGlossaryUrl(organizationId, projectId)}/${termId}`
    );
  }

  updateGlossaryTerm(
    organizationId: string,
    projectId: string,
    termId: string,
    term: GlossaryTermPayload,
  ): Observable<GlossaryTerm> {
    return this.httpService.makePutRequest<GlossaryTerm>(
      `${this.buildGlossaryUrl(organizationId, projectId)}/${termId}`,
      term
    );
  }

  completePolicyLink(
    organizationId: string,
    projectId: string,
    termId: string,
    governanceRelationId: string,
  ): Observable<GlossaryTerm> {
    return this.httpService.makePutRequest<GlossaryTerm>(
      `${this.buildGlossaryUrl(organizationId, projectId)}/${termId}`,
      { governanceRelationIds: [governanceRelationId] }
    );
  }

  deleteGlossaryTerm(
    organizationId: string,
    projectId: string,
    termId: string,
  ): Observable<void> {
    return this.httpService.makeDeleteRequest<void>(
      `${this.buildGlossaryUrl(organizationId, projectId)}/${termId}`
    );
  }

  updateTermStatus(
    organizationId: string,
    projectId: string,
    termId: string,
    status: GlossaryStatus,
  ): Observable<void> {
    return this.httpService.makePutRequest<void>(
      `${this.buildGlossaryUrl(organizationId, projectId)}/${termId}/status`,
      {},
      { params: { status } }
    );
  }

  cloneGlossaryTerm(
    organizationId: string,
    projectId: string,
    term: GlossaryTerm,
  ): Observable<GlossaryTerm> {
    return this.httpService.makePostRequest<GlossaryTerm>(
      this.buildGlossaryUrl(organizationId, projectId),
      term
    );
  }

  getRelatedTerms(
    organizationId: string,
    projectId: string,
    searchTerm?: string
  ): Observable<{ id: string; name: string }[]> {
    let params = new HttpParams();
    
    if (searchTerm && searchTerm.trim()) {
      params = params.set('searchString', searchTerm.trim());
    }
    const url = `${this.buildGlossaryUrl(organizationId, projectId)}/names`;
    return this.httpService.makeGetRequest<{ id: string; name: string }[]>(
      url,
      { params }
    );
  }

  getCreators(
    organizationId: string,
    projectId: string
  ): Observable<{ id: string; name: string }[]> {
    const url = `${this.buildGlossaryUrl(organizationId, projectId)}/creators`;
    return this.httpService.makeGetRequest<{ id: string; name: string }[]>(url);
  }

  getSynonyms(organizationId: string): Observable<string[]> {
    return this.httpService.makeGetRequest<string[]>(
      `${this.apiUrl}/${organizationId}/glossary-terms/synonyms`
    );
  }

  getAbbreviations(organizationId: string): Observable<string[]> {
    return this.httpService.makeGetRequest<string[]>(
      `${this.apiUrl}/${organizationId}/glossary-terms/abbreviations`
    );
  }
} 