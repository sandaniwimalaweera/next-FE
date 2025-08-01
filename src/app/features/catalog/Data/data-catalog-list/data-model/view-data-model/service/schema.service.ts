import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from '@app/shared/services/localStorage-management/localStorage.service';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { Schema, SchemaResponse } from '../model/schema.interface';

@Injectable({
  providedIn: 'root'
})
export class SchemaService {
  private http = inject(HttpClient);
  private localStorageService = inject(LocalStorageService);
  private organizationId = this.localStorageService.getOrganizationId();

  constructor() { }

  createSchema(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, schema: Schema): Observable<any> {
    let url = '';
    if (projectId){
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas`;
    }
    return this.http.post(url, schema);
  }

  updateSchema(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    schemaId: string,
    schema: Schema,
    version: string
  ): Observable<SchemaResponse> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    }
    return this.http.put<SchemaResponse>(url, schema, {
      headers: {
        'If-Match': version
      }
    });
  }

  getAllSchemas(projectId: string | null, catalogueId: string, collectionId: string, dataModelId: string): Observable<any> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas`;
    }
    return this.http.get(url);
  }

  getSchemaById(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    schemaId: string
  ): Observable<SchemaResponse> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    }
    return this.http.get<SchemaResponse>(url);
  }

  deleteSchema(projectId: string | null, catalogueId: string, collectionId: string, dataModelId: string, schemaId: string): Observable<any> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    }
    return this.http.delete(url);
  }

  searchSchemas(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    page: number = 0,
    size: number = 20,
    sort: string = '  ',
    searchBody: any = {}
  ): Observable<PaginatedResponse<SchemaResponse>> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/search?page=${page}&size=${size}&sort=${sort}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/search?page=${page}&size=${size}&sort=${sort}`;
    }
    
    url += `?page=${page}&size=${size}&sort=${sort}`;
    return this.http.post<PaginatedResponse<SchemaResponse>>(url, searchBody);
  }

  validateSchemaName(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    name: string
  ): Observable<any> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/validate-name-requests?name=${name}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/validate-name-requests?name=${name}`;
    }
    return this.http.get(url);
  }

  completePolicyLink(
    projectId: string, 
    catalogueId: string, 
    collectionId: string, 
    dataModelId: string, 
    schemaId: string,
    governanceRelationId: string,
    version: string
  ): Observable<SchemaResponse> {
    let url = '';
    if (projectId){
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-schemas/${schemaId}`;
    }
    return this.http.put<SchemaResponse>(url, { governanceRelationIds: [governanceRelationId] }, {
      headers: {
        'If-Match': version
      }
    });
  }
}
