import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { LocalStorageService } from "@app/shared/services/localStorage-management/localStorage.service";
import { environment } from "@environments/environment";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class DataElementService {
    private http = inject(HttpClient);
    private localStorageService = inject(LocalStorageService);
    private organizationId = this.localStorageService.getOrganizationId();

    constructor() {}

    getElements(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, dataSetId: string): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}/data-fields`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}/data-fields`;
        }
        return this.http.get(url);
    }

    createElement(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, dataSetId: string, element: any): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}/data-fields`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/data-sets/${dataSetId}/data-fields`;
        }
        return this.http.post(url, element);
    }   
}   