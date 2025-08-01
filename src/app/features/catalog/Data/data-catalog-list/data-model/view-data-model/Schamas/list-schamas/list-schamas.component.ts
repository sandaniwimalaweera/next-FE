import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationPopupComponent } from '@app/shared/components/confirmation-popup/confirmation-popup.component';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { PaginationComponent } from '@app/shared/components/pagination/pagination.component';
import { TableShimmerComponent } from '@app/shared/components/table-shimmer/table-shimmer.component';
import { ActionType } from '@app/shared/types/action.type.enum';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { UserService } from "@services/public-service/user.service";

import { TitleCasePipe } from '@angular/common';
import { Tag } from '@app/features/organization/classification/models/tag.interface';
import { ClassificationService } from '@app/features/organization/classification/service/classification.service';
import { PolicyLinkComponent } from '@app/shared/components/policy-link/policy-link.component';
import { AssetManagementService } from '@app/shared/services/asset-management.service';
import { PolicyLinkResult, UnlinkGovernanceRelation } from '@app/shared/types/assets-relations';
import { AssetType } from '@app/shared/types/assets.enum';
import { PolicyDetail } from '@app/shared/types/governance.types';
import { environment } from '@environments/environment';
import { XvuiButtonDirective, XvuiMenuComponent, XvuiMenuItemDirective, XvuiMenuTriggerForDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalComponent, NgxSmartModalModule, NgxSmartModalService } from 'ngx-smart-modal';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { map, mergeMap, tap } from 'rxjs/operators';

import { getPolicyTypeLabel } from '@app/features/organization/policy/shared/utils/policy.utils';
import { DataModelTopbarComponent } from '../../common/data-model-topbar/data-model-topbar.component';
import { MultiFilterComponent } from '../../common/multi-filter/multi-filter.component';
import { SidebarDataEditorComponent } from '../../common/sidebar-data-editor/sidebar-data-editor.component';
import { FilterGroup, FilterOption, SortDirection } from '../../model/filterGroup.interface';
import { SchemaResponse } from '../../model/schema.interface';
import { SchemaType } from '../../model/schemaType.enum';
import { SchemaService } from '../../service/schema.service';
import { CreateSchemaComponent } from '../create-schema/create-schema.component';

@Component({
  selector: 'xapi-list-schamas',
  standalone: true,
  imports: [
    CommonModule,
    EmptyResponseComponent,
    MultiFilterComponent,
    DataModelTopbarComponent,
    SidebarDataEditorComponent,
    NgxSmartModalModule,
    CreateSchemaComponent,
    XvuiButtonDirective,
    XvuiMenuComponent,
    XvuiMenuItemDirective,
    XvuiMenuTriggerForDirective,
    ConfirmationPopupComponent,
    TitleCasePipe,
    PaginationComponent,
    TableShimmerComponent,
    PolicyLinkComponent
  ],
  templateUrl: './list-schamas.component.html',
  styleUrls: ['./list-schamas.component.scss']
})
export class ListSchamasComponent implements OnInit {
  EmptyResponseType = EmptyResponseType;
  ActionType = ActionType;
  schemas: SchemaResponse[] = [];
  selectedSchema: SchemaResponse | null = null;
  isEditMode = false;
  public totalNumberOfSchemas = signal<number>(0);
  public isLoading = signal<boolean>(false);
  public showPolicyLinkComponent = signal<boolean>(false);
  protected AssetType = AssetType;
  protected getPolicyTypeLabel = getPolicyTypeLabel;
  filterGroups: FilterGroup[] = [
    {
      name: 'Type',
      options: [
        { label: 'Relational', value: SchemaType.RELATIONAL, checked: false },
        { label: 'Document', value: SchemaType.DOCUMENT, checked: false },
        { label: 'Graph', value: SchemaType.GRAPH, checked: false }
      ],
      isOpen: false,
    }
  ];

  sortFields: FilterOption[] = [
    { label: 'Last Updated', value: 'modifiedAt', checked: true }
  ];

  sortDirections: SortDirection[] = [
    { label: 'Asc', value: 'asc', checked: false },
    { label: 'Desc', value: 'desc', checked: true }
  ];

  @ViewChild('createSchemaModal') createSchemaModal!: NgxSmartModalComponent;
  @ViewChild('deleteSchemaModal') deleteSchemaModal!: NgxSmartModalComponent;
  @ViewChild('editSchemaModal') editSchemaModal!: NgxSmartModalComponent;
  

  public dataModeVersionlId = signal<string>('');
  public catalogId = signal<string>('');
  public versionId = signal<string>('');
  public collectionId = signal<string>('');
  public projectId = signal<string>('');
  public organizationName = signal<string>('');

  public filterType = signal<string[]>([]);
  public sortField = signal<string>('modifiedAt');
  public sortDirection = signal<'asc' | 'desc'>('desc');
  public searchQuery = signal<string>('');

  public isLoadConformBtnForDelete = signal<boolean>(false);

  public tagsOptions: Tag[] = [];
  public enableAction = true; // TODO: Set based on permissions
  public schemaLinkedPolicies = signal<Record<string, PolicyDetail[]>>({});
  public loadingPoliciesForSchema = signal<Record<string, boolean>>({});

  public pageSize = signal(8);
  public currentPage = signal(0);
  public dataModelName = signal<string>('');

  private toasterService = inject(ToastrService); 
  private classificationService = inject(ClassificationService);
  private userService = inject(UserService);
  private schemaService = inject(SchemaService);
  private ngxSmartModalService = inject(NgxSmartModalService);
  private assetManagementService = inject(AssetManagementService);

  ngOnInit() {
    window.addEventListener('message', this.messageHandler);
    this.getAllTags();
    this.dataModelName.set(sessionStorage.getItem('dataModelName') || '');
    this.dataModeVersionlId.set(sessionStorage.getItem('dataModelVersion') || '');
  }

  loadSchemas() {
    if (this.catalogId() && this.collectionId() && this.dataModeVersionlId()) {
      this.schemaService.getAllSchemas(
        this.projectId(), 
        this.catalogId(), 
        this.collectionId(), 
        this.dataModeVersionlId()
      ).subscribe({
        next: (response) => {
          this.schemas = response.map((schema: any) => ({
            id: schema.id,
            name: schema.name,
            description: schema.description,
            type: schema.type,
            datasets: schema.dataSetCount || 0,
            fields: schema.dataFieldCount || 0,
            lastUpdated: new Date(schema.modifiedAt || schema.createdAt),
            isExpanded: false,
            createdBy: {
              name: schema.createdBy?.name || 'Unknown',
              avatar: schema.createdBy?.avatar || 'assets/users/default-user.png'
            }
          }));
        },
        error: (error) => {
        }
      });
    }
  }


  searchSchemas() {
    this.isLoading.set(true);
    let filter: any = {};
    if (this.filterType().length > 0) {
       filter = {
        schemaTypes: this.filterType()
      }
    }
    if (this.searchQuery()) {
      filter.searchTerm = this.searchQuery();
    }
    
    this.schemaService.searchSchemas(
      this.projectId(),
      this.catalogId(),
      this.collectionId(),
      this.dataModeVersionlId(),
      this.currentPage(),
      this.pageSize(),
      `${this.sortField()},${this.sortDirection()}`,
      filter
    ).pipe(
      mergeMap((resp) => {
        const avatarRequests = resp.content.map((item) => {
          const memberID = [{ platformUserId: item.modifiedBy.uid }];
          return this.userService.getBulkAvatar(memberID).pipe(
            tap((avatarData) => {
              item.modifiedBy.profilePicture = avatarData[0]?.avatar;
            }),
            map(() => item) 
          );
        });
        
        if(resp.content.length === 0){
          this.isLoading.set(false);
        }

        return forkJoin(avatarRequests).pipe(
          map((updatedContent) => ({
            ...resp,
            content: updatedContent
          }))
        );
      })
    )
    .subscribe({
      next: (response) => {
        this.schemas = response.content.map((data) => {
          const fullTagDetails = this.tagsOptions.filter(tagOption => 
            (data.tags || []).some(dataTag => dataTag === tagOption.id)
          );
          
          return {
            ...data,
            tags: fullTagDetails.map(tag => tag.name)
          }
        });

        this.totalNumberOfSchemas.set(response.totalElements);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.searchSchemas();
  }

  toggleRow(schema: SchemaResponse) {
    schema.isExpanded = !schema.isExpanded;
    if (schema.isExpanded && !this.schemaLinkedPolicies()[schema.id]) {
      this.loadLinkedPoliciesForSchema(schema);
    }
  }

  onCreateSchema() {
   this.createSchemaModal.open();
  }

  viewSchema(schema: SchemaResponse) {
  }

  editSchema(schema: SchemaResponse) {
    this.selectedSchema = schema;
    this.isEditMode = true;
    this.editSchemaModal.open();
  }

  deleteSchema(schema: SchemaResponse) {
    this.selectedSchema = schema;
    this.deleteSchemaModal.open();
  }

  onDeleteConfirm(action: ActionType) {
    if (action === ActionType.DELETE && this.selectedSchema) {
      this.isLoadConformBtnForDelete.set(true);
      this.schemaService.deleteSchema(
        this.projectId(),
        this.catalogId(),
        this.collectionId(),
        this.dataModeVersionlId(),
        this.selectedSchema.id
      ).subscribe({
        next: () => {
          this.toasterService.success('The schema successfully deleted', 'Yay, Successful!');
          this.deleteSchemaModal.close();
          this.selectedSchema = null;
          this.isLoadConformBtnForDelete.set(false);
          this.searchSchemas();
        },
        error: (error) => {
          this.toasterService.error('We have encountered an error while deleting schema. Please try again.', 'Uh oh, Something went wrong.');
          this.isLoadConformBtnForDelete.set(false);
        }
      });
    }
  }

  onDeleteCancel() {
    this.deleteSchemaModal.close();
    this.selectedSchema = null;
  }

  readonly messageHandler = (event: MessageEvent) => {
    if (event.origin === environment.legacyBaseUrl) {
      this.catalogId.set(event.data.currentCatalogId);
      this.versionId.set(event.data.currentVersionId);
      this.collectionId.set(event.data.currentCollectionId);
      this.projectId.set(event.data.currentProjectId);
      this.organizationName.set(event.data.currentOrganizationName);
      this.searchSchemas();
    }
  };

  onSchemaCreated(schema: any) {
    this.searchSchemas();
  }

  onFilterChange(event: any) {
    if (event.group === 'Type') {
      if (event.checked) {
        this.filterType.set([...this.filterType(), event.option]);
      } else {
        this.filterType.set(this.filterType().filter(type => type !== event.option));
      }
    }
    this.currentPage.set(0);
    this.searchSchemas();
  }

  onSortChange(event: {field: string, direction: 'asc' | 'desc'}) {
    this.sortField.set(event.field);
    this.sortDirection.set(event.direction);
    this.currentPage.set(0);
    this.searchSchemas();
  }

  getAllTags(): void {
    this.classificationService.getAllTags().subscribe({
      next: (tags) => {
        this.tagsOptions = tags;
      },
      error: (error) => {
        this.toasterService.error('We have encountered an error while fetching tags. Please try again.', 'Uh oh, Something went wrong.');
      }
    });
  }

  onSearchChange(event: string) {
    this.searchQuery.set(event);
    this.currentPage.set(0);
    this.searchSchemas();
  }

  // Policy Link Methods
  protected onPolicyLinked(schema: SchemaResponse): void {
    this.selectedSchema = schema;
    this.showPolicyLinkComponent.set(true);
    this.ngxSmartModalService.get('policyLinkModal').open();
  }

  protected onPolicyLinkSuccess(result: PolicyLinkResult): void {
    if(!this.selectedSchema){
      console.error('No schema selected');
      return;
    }

    this.schemaService.completePolicyLink(
      this.selectedSchema?.projectId || '', 
      this.selectedSchema?.catalogueId, 
      this.selectedSchema?.collectionId, 
      this.selectedSchema?.dataModelVersionId,
      this.selectedSchema?.id,
      result.createdRelation.id,
      this.selectedSchema?.etag.toString()
    ).subscribe({
      next: () => {
        this.toasterService.success('The policy successfully linked', 'Yay, Successful!');
        this.onClosePolicyLink();
        this.searchSchemas();
      },
      error: (error) => {
        console.error('Error linking policy:', error);
        this.toasterService.error(
          'We have encountered an error while linking policy. Please try again.', 
          'Uh oh, Something went wrong.');
      }
    });
  }

  protected onClosePolicyLink(): void {
    this.showPolicyLinkComponent.set(false);
    this.ngxSmartModalService.get('policyLinkModal').close();
    this.selectedSchema = null;
  }

  private loadLinkedPoliciesForSchema(schema: SchemaResponse): void {
    if (!schema.governanceRelationIds || schema.governanceRelationIds.length === 0) {
      return;
    }

    const schemaId = schema.id;
    this.loadingPoliciesForSchema.update(loading => ({
      ...loading,
      [schemaId]: true
    }));

    const organizationId = schema.organizationId;
    const requests = schema.governanceRelationIds.map(relationId => 
      this.assetManagementService.getLinkedPolicyDetails(organizationId, relationId)
    );

    forkJoin(requests).subscribe({
      next: (policyDetailsArray) => {
        const allPolicies: PolicyDetail[] = [];
        
        policyDetailsArray.forEach((policyDetailsResponse, index) => {
          if (policyDetailsResponse?.policyDetails) {
            const relationId = schema.governanceRelationIds![index];
            const policiesWithRelationId = policyDetailsResponse.policyDetails.map(policy => ({
              ...policy,
              governanceRelationId: relationId
            }));
            allPolicies.push(...policiesWithRelationId);
          }
        });

        this.schemaLinkedPolicies.update(current => ({
          ...current,
          [schemaId]: allPolicies
        }));
        
        this.loadingPoliciesForSchema.update(loading => ({
          ...loading,
          [schemaId]: false
        }));
      },
      error: (error) => {
        console.error('Error loading linked policy details:', error);
        this.loadingPoliciesForSchema.update(loading => ({
          ...loading,
          [schemaId]: false
        }));
      }
    });
  }

  protected removePolicyFromSchema(schema: SchemaResponse, policy: PolicyDetail): void {
    const organizationId = schema.organizationId;

    const unlinkPayload: UnlinkGovernanceRelation = {
      targetIdsToUnlink: [policy.targetId]
    };

    this.assetManagementService.unlinkGovernanceRelation(
      organizationId, 
      policy.governanceRelationId, 
      unlinkPayload
    ).subscribe({
      next: () => {
        this.schemaLinkedPolicies.update(current => {
          const schemaId = schema.id;
          const updatedPolicies = (current[schemaId] || []).filter(p => p.targetId !== policy.targetId);
          return {
            ...current,
            [schemaId]: updatedPolicies
          };
        });
        this.toasterService.success('The policy successfully unlinked.', 'Yay, Successful!');
      },
      error: (error) => {
        console.error('Error unlinking policy:', error);
        this.toasterService.error(
          'We have encountered an error while unlinking the policy. Please try again.',
          'Uh oh! Something went wrong!');
      }
    });
  }

  protected getLinkedPoliciesForSchema(schemaId: string): PolicyDetail[] {
    return this.schemaLinkedPolicies()[schemaId] || [];
  }

  protected isLoadingPoliciesForSchema(schemaId: string): boolean {
    return this.loadingPoliciesForSchema()[schemaId] || false;
  }
}
