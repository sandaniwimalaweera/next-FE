import { HttpClient, HttpHeaders } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { LocalStorageService } from "@app/shared/services/localStorage-management/localStorage.service";
import { PaginatedResponse } from "@app/shared/types/api.types";
import { environment } from "@environments/environment";
import { Observable } from "rxjs";
import { DataSet, DataSetFilter } from "../model/dataSet.interface";

@Injectable({
  providedIn: 'root'
})
export class DataSetService {
  private http = inject(HttpClient);
  private localStorageService = inject(LocalStorageService);
  private organizationId = this.localStorageService.getOrganizationId();

  constructor() { }

  validateDataSetName(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    searchString: string
  ): Observable<any> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/validate-name-requests?name=${searchString}`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/validate-name-requests?name=${searchString}`;
    }

    return this.http.get(url);
  }

  createDataSet(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    data: any
  ): Observable<any> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets`;
    }

    return this.http.post(url, data);
  }

  filterAndGetAllDataSets(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    pageNo: number,
    data: DataSetFilter
  ): Observable<PaginatedResponse<DataSet>> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/search?page=${pageNo}&size=8&sort=modifiedAt,desc`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/search?page=${pageNo}&size=8&sort=modifiedAt,desc`;
    }

    return this.http.post<PaginatedResponse<DataSet>>(url, data);
  }

  editDataSet(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    dataSetId: string,
    etag: number,
    data: any
  ): Observable<any> {
    const headers = new HttpHeaders().set('If-Match', etag.toString());
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    }
    
    return this.http.put(url, data, { headers });
  }

  deleteDataSet(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    dataSetId: string
  ): Observable<any> {
    let url = '';
    if (projectId) {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    } else {
      url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    }

    return this.http.delete(url);
  }

  getAllDataSets(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
  ): Observable<any> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets`;
    }

    return this.http.get(url);
  }

  getDataSetById(
    projectId: string | null,
    catalogueId: string,
    collectionId: string,
    dataModelId: string,
    dataSetId: string
  ): Observable<any> {
    let url = '';
    if (projectId) {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    } else {
        url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}`;
    }

    return this.http.get(url);
  }
}