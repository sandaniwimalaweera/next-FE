import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '@app/core/services/api.service';
import {
  dispatchOrgDetailsInStore,
  dispatchOrgLevelScopes,
  dispatchProjectDetails,
} from '@app/shared/utils/organization-utils';
import { Store } from '@ngxs/store';
import {
  XvuiTabContentDirective,
  XvuiTabInitialDirective,
  XvuiTabTriggerDirective,
} from '@x-venture/xv-ui-kit';
import { OrgDetails } from '../organization/models/org-details.types';
import { OrgBrowserDataService } from '../organization/services/org-browser-data.service';
import { OrganizationState } from '../organization/state/organization.state';
import { Project } from '../project/models/project-details.interface';
import { AiCatalogListComponent } from "./AI/ai-catalog-list/ai-catalog-list.component";
import { ApiCatalogListComponent } from './API/api-catalog-list/api-catalog-list.component';
import { DataCatalogListComponent } from './Data/data-catalog-list/data-catalog-list.component';
import { Scope } from './shared/model/catalog';

@Component({
  selector: 'xapi-catalog',
  standalone: true,
  imports: [
    XvuiTabInitialDirective,
    XvuiTabTriggerDirective,
    XvuiTabContentDirective,
    ApiCatalogListComponent,
    DataCatalogListComponent,
    AiCatalogListComponent
],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly orgBrowserDataService = inject(OrgBrowserDataService);
  private readonly store = inject(Store);

  protected readonly Scope = Scope;
  protected tabList = ['API', 'Data', 'AI'];
  protected orgDetails = signal<OrgDetails>(
    this.store.selectSnapshot(OrganizationState.getOrganizationDetails)
  );
  protected projectDetails = signal<Project>(
    this.store.selectSnapshot(OrganizationState.getProjectDetails)
  );
  protected readonly isDefaultOrg = computed(() => this.orgDetails().default);
  protected readonly projectName = computed(() => this.projectDetails().name);

  constructor() {
    dispatchOrgDetailsInStore(this.store);
    dispatchOrgLevelScopes(this.store);
  }

  ngOnInit(): void {
    this.loadOrgDetails();
  }

  protected loadOrgDetails(): void {
    this.store
      .select(OrganizationState.getOrganizationDetails)
      .subscribe((orgDetails) => {
        this.orgDetails.set(orgDetails);
        this.loadOrgScopes();
      });
  }

  protected loadOrgScopes(): void {
    this.store
      .select(OrganizationState.getOrganizationScopes)
      .subscribe((scopes) => {
        this.tabList = scopes.organizationScopes;

        if (this.projectId) {
          dispatchProjectDetails(this.store);
          this.loadProjectDetails();
        }
      });
  }

  protected loadProjectDetails(): void {
    this.store.select(OrganizationState.getProjectDetails).subscribe((res) => {
      this.projectDetails.set(res);
      this.tabList = this.projectDetails().enabledScopes;
    });
  }

  get currentOrgName(): string | undefined {
    if (!this.orgBrowserDataService.getOrgName()) {
      return undefined;
    }
    return this.orgBrowserDataService.getOrgName();
  }

  get projectId(): string {
    return this.apiService.getProjectId();
  }
}
