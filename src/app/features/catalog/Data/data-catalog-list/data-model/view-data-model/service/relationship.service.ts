import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@environments/environment";
import { LocalStorageService } from "@app/shared/services/localStorage-management/localStorage.service";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
  })
export class RelationshipService {
    private http = inject(HttpClient);
    private localStorageService = inject(LocalStorageService);
    private organizationId = this.localStorageService.getOrganizationId();

    constructor() { }

    getAllRelationship(projectId: string, catalogueId: string, collectionId: string, dataModelId: string,): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships`;
        }
        return this.http.get(url);
    }

    createRelationship(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, relationship: any): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships`;
        }
        return this.http.post(url, relationship);
    }

    updateRelationship(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, relationshipId: string, relationship: any): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships/${relationshipId}`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships/${relationshipId}`;
        }
        return this.http.put(url, relationship);
    }

    deleteRelationship(projectId: string, catalogueId: string, collectionId: string, dataModelId: string, relationshipId: string): Observable<any> {
        let url = '';
        if (projectId){
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/projects/${projectId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships/${relationshipId}`;
        } else {
            url = `${environment.apiDesignService}/organizations/${this.organizationId}/catalogues/${catalogueId}/collections/${collectionId}/data-models/${dataModelId}/relationships/${relationshipId}`;
        }
        return this.http.delete(url);
    }
}