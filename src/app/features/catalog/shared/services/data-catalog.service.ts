import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from "@environments/environment";
import { ISource } from "@features/catalog/shared/model/ISource.interface";
import { Source } from "@features/catalog/shared/model/source.interface";
import { LocalStorageService } from "@services/localStorage-management/localStorage.service";
import { Observable } from "rxjs";
import { DataVersion } from "../model/data-version.interface";
import { SourceSystem } from "../model/ICatalog.interface";

@Injectable({
  providedIn: 'root'
})

export class DataCatalogService {
  private readonly http = inject(HttpClient);
  private localStorageService = inject(LocalStorageService);
  private organizationId = this.localStorageService.getOrganizationId();

  getCatalogues(projectId: string): Observable<any> {
    const url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues`;
    return this.http.get(url);
  }

  createSource(projectId: string, catalogId: string, collectionId: string, isProjectCatalog: boolean, data: any, type: string): Observable<Source> {
    let url;
    if (isProjectCatalog){
    url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/${type}`;
    }else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/${type}`;
    }
    return this.http.post<Source>(url, data)
  }

  getAllSource(catalogId: string, collectionId: string, data: any, page: number, pageSize: number, projectId: string, type: string = 'sources'): Observable<PaginatedResponse<ISource>>{
    let url;
    if (projectId){
      url = `${environment.globalSearchRead}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/${type}/filter?page=${page}&size=${pageSize}`
    }else{
      url = `${environment.globalSearchRead}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/${type}/filter?page=${page}&size=${pageSize}`;
    }   
    return this.http.post<PaginatedResponse<ISource>>(url, data)
  }

  isSourceOrDataModelExist(name: string, isProjectCatalog: boolean,type: string, projectId?: string): Observable<any>{
    let url;
    if (isProjectCatalog){
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/data-references/validate-name-requests?name=${name}&type=${type}`;

    }else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/data-references/validate-name-requests?name=${name}&type=${type}`;

    }
    return this.http.get(url)
  }

  deleteSource(projectId: string, catalogId: string, collectionId: string, sourceId: string): Observable<any>{
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/sources/${sourceId}`;
    }else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/sources/${sourceId}`;
    }
    return this.http.delete(url)
  }

  deleteDataModel(projectId: string, catalogId: string, collectionId: string, dataModelId: string): Observable<any>{
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-models/${dataModelId}`;
    }else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-models/${dataModelId}`;
    }
    return this.http.delete(url)
  }

  getSourceDataById(catalogId: string, collectionId: string, sourceId: string, isProjectCatalog: boolean, projectId: string, type: string = 'sources'): Observable<ISource> {
    let url;
    if (isProjectCatalog){
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/${type}/${sourceId}`;
    }else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/${type}/${sourceId}`;
    }
    return this.http.get<ISource>(url)

  }

  updateSource(
    catalogId: string, 
    collectionId: string, 
    sourceId: string, 
    isProjectCatalog: boolean, 
    data: any, 
    projectId: string,
    type: string,
    etag?: string
  ): Observable<ISource> {
    let url;
    if (isProjectCatalog){
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/${type}/${sourceId}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/${type}/${sourceId}`;
    }
      const headers = {
        'If-Match': etag?.toString() || ''
      };
    return this.http.put<ISource>(url, data, { headers });
  }

  getSourceTypes(projectId: string, catalogId: string): Observable<any> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/connection-types`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/connection-types`;
    }
    return this.http.get(url);
  }

  getDataModelVersions(projectId: string, catalogId: string, collectionId: string, dataModelId: string, page: number = 0, pageSize: number = 10): Observable<PaginatedResponse<DataVersion>> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/search?page=${page}&size=${pageSize}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/search?page=${page}&size=${pageSize}`;
    }
    return this.http.post<PaginatedResponse<DataVersion>>(url, {});
  }

  getDataModelVersionById(projectId: string, catalogId: string, collectionId: string, dataModelId: string, versionId: string): Observable<DataVersion> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }
    return this.http.get<DataVersion>(url);
  }

  deleteDataModelVersion(projectId: string, catalogId: string, collectionId: string, dataModelId: string, versionId: string, eTag: number): Observable<any> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }
    const headers = {
      'If-Match': eTag.toString()
    };
    return this.http.delete(url, { headers });
  }

  createDataModelVersion(projectId: string, catalogId: string, collectionId: string, dataModelId: string, versionData: any): Observable<any> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions`;
    }
    return this.http.post(url, versionData);
  }

  updateDataModelVersion(projectId: string, catalogId: string, collectionId: string, dataModelId: string, versionId: string, versionData: any, eTag: number): Observable<any> {
    const headers = {
      'If-Match': eTag.toString()
    };
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }
    return this.http.put(url, versionData, { headers });
  }

  
  toggleDataModelVersionStatus(
    projectId: string, 
    catalogId: string, 
    collectionId: string, 
    dataModelId: string, 
    versionId: string, 
    eTag: number, 
    isActiveVersion: boolean, 
    description?: string
  ): Observable<any> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-references/${dataModelId}/versions/${versionId}`;
    }
    const headers = {
      'If-Match': eTag.toString()
    };
    const body = {
      isActiveVersion: isActiveVersion
    };
      return this.http.put(url, body, { headers });
  }

  updateDataModelVersionStatus(
    projectId: string, 
    catalogId: string, 
    collectionId: string, 
    dataModelId: string, 
    status: string,
    eTag: number
  ): Observable<any> {
    let url;
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogId}/collections/${collectionId}/data-models/${dataModelId}?status=${status}`;
    }else{
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogId}/collections/${collectionId}/data-models/${dataModelId}?status=${status}`;
    }
    const headers = {
      'If-Match': eTag.toString()
    };
    return this.http.patch(url, {}, { headers });
  }

  getSourceSystems(projectId: string): Observable<SourceSystem[]> {
    const url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/sources`;
    return this.http.get<SourceSystem[]>(url);
  }
}
