import { inject, Injectable } from '@angular/core';
import { RecentApiCatalog } from '@app/features/organization/dashboard/shared/model/recent-view.interface';
import { HttpService, RequestOptions } from '@app/shared/services/http.service';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import {LocalStorageService} from "@services/localStorage-management/localStorage.service";
import { ICatalogItem } from '../model/ICatalog.interface';

@Injectable({
  providedIn: 'root',
})
export class ApiCatalogService {
  private readonly http = inject(HttpService);

  private readonly apiCatalogUrl = `${environment.apiDesignService}/organizations`;
  private localStorageService = inject(LocalStorageService);
  private organizationId = this.localStorageService.getOrganizationId();

  recentApiCatalogs(
    orgId: string,
    size: number,
    page: number
  ): Observable<PaginatedResponse<RecentApiCatalog>> {
    const url = `${this.apiCatalogUrl}/${orgId}/projects/catalogues/recent-project-catalogues-requests`;
    const request: RequestOptions = {
      params: {
        page: page.toString(),
        size: size.toString(),
      },
    };

    return this.http.makeGetPaginatedRequest<RecentApiCatalog>(url, request);
  }


  getCatalogDetails(projectId: string): Observable<PaginatedResponse<ICatalogItem>> {
    let url = '';
    if (!projectId) {
      url = `${this.apiCatalogUrl}/${this.organizationId}/catalogues`;
    } else {
      url = `${this.apiCatalogUrl}/${this.organizationId}/projects/${projectId}/catalogues`;
    }
    return this.http.makeGetPaginatedRequest<ICatalogItem>(url);
  }
}
