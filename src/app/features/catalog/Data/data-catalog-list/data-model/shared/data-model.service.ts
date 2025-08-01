import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { HttpService } from '@app/shared/services/http.service';
import { environment } from '@environments/environment';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataModelService {
  private readonly http = inject(HttpService);
  private readonly httpClient = inject(HttpClient);
  private readonly apiUrl = `${environment.apiDesignBaseUrl}/organizations`;

  private buildGlossaryUrl(
    organizationId: string, 
    projectId: string, 
    catalogId: string, 
    collectionId: string, 
    dataModelId: string): string {
    const basePath = `${this.apiUrl}/${organizationId}`;
    const resourcePath = `/catalogues/${catalogId}/collections/${collectionId}/data-models/${dataModelId}`;
    
    if (!projectId || projectId === 'null') {
      return `${basePath}${resourcePath}`;
    }
    return `${basePath}/projects/${projectId}${resourcePath}`;
  }

  getLinkedSources(
    organizationId: string,
    projectId: string,
    catalogId: string,
    collectionId: string,
    dataModelId: string,
  ): Observable<{ sourceIds: string[], etag: string }> {
    const url = `${
      this.buildGlossaryUrl(
        organizationId, 
        projectId, 
        catalogId, 
        collectionId, 
        dataModelId)}/sources`;
    
    return this.httpClient.get<string[]>(url, {
      params: {
        type: 'linked'
      },
      observe: 'response'
    }).pipe(
      map((response: HttpResponse<string[]>) => ({
        sourceIds: response.body || [],
        etag: response.headers.get('etag')?.replace(/['"]/g, '') || ''
      }))
    );
  }

  updateLinkedSources(
    organizationId: string,
    projectId: string,
    catalogId: string,
    collectionId: string,
    dataModelId: string,
    linkedSources: string[],
    etag: string,
  ): Observable<void> {
    const url = `${
      this.buildGlossaryUrl(
      organizationId, 
      projectId, 
      catalogId, 
      collectionId, 
      dataModelId)}/sources`;

      const headers = new HttpHeaders().set('If-Match', etag);
    
    const payload = {
      linkedSources
    };
    return this.http.makePatchRequest<void>(url, payload, { headers });
  }
}
