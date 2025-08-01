import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, Input, OnInit, signal } from '@angular/core';
import { ISource } from '@app/features/catalog/shared/model/ISource.interface';
import { AllProjectList } from '@app/features/project/store/allProjectList';
import { environment } from '@environments/environment';
import { DesignStatusDirective } from '@features/catalog/shared/directive/design-status.directive';
import { DataVersion } from '@features/catalog/shared/model/data-version.interface';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';
import { XvuiButtonDirective, XvuiMenuComponent, XvuiMenuItemDirective, XvuiMenuTriggerForDirective } from '@x-venture/xv-ui-kit';
import { ToastrService } from 'ngx-toastr';
import { DesignProgressOption, DesignStatus } from '../../shared/Model/design-status.enum';
import { DataModelTopbarComponent } from '../../view-data-model/common/data-model-topbar/data-model-topbar.component';
import { RightSidebarComponent } from '../../view-data-model/common/right-sidebar/right-sidebar.component';
import { SidebarDataEditorComponent } from '../../view-data-model/common/sidebar-data-editor/sidebar-data-editor.component';
import { DataModel } from '../../view-data-model/model/dataModel.enum';
import { DataModelStoreService } from '../../view-data-model/service/dataModelStore.service';
import { DataModelVersionViewComponent } from '../data-model-version-view/data-model-version-view.component';
import { DataSetListComponent } from '../../view-data-model/dataSet/list-data-set/data-set-list.component';
import { UserType } from '@app/features/organization/models/org-details.types';


@Component({
  selector: 'xapi-data-editor',
  standalone: true,
  imports: [
    CommonModule,
    XvuiButtonDirective,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    XvuiMenuItemDirective,
    SidebarDataEditorComponent,
    DataModelVersionViewComponent,
    TitleCasePipe,
    DesignStatusDirective,
    DataModelTopbarComponent,
    RightSidebarComponent,
    DataSetListComponent
  ],
  templateUrl: './data-editor.component.html',
  styleUrls: ['./data-editor.component.scss']
})
export class DataEditorComponent implements OnInit {
  @Input() version: string = '2.0.3';
  @Input() modelType: string = 'Database';
  
  private dataCatalogService = inject(DataCatalogService);
  private toasterService = inject(ToastrService);
  private dataModelStoreService = inject(DataModelStoreService);
  private allProjectDataService = inject(AllProjectList);

  public DesignStatus = DesignStatus;
  public DataModel = DataModel;
  public activeDataModelType = this.dataModelStoreService.getDataModelType();
  public listOfProject = this.allProjectDataService.getAllProjectList();
  
  // Remove hardcoded designStatus and make it dynamic
  public designStatus = signal<DataVersion | null>(null);
  public dataModelDetails = signal<ISource | null>(null); 
  public isStatusUpdating = signal<boolean>(false);
  
  public dataModelId = signal<string>('');
  public catalogId = signal<string>('');
  public versionId = signal<string>('');
  public collectionId = signal<string>('');
  public projectId = signal<string>('');
  public organizationName = signal<string>('');
  public userAssociation = signal<keyof typeof UserType | undefined>(undefined);

  public detailsOptions = [
    { label: 'View Details', action: 'view' },
    { label: 'Edit Details', action: 'edit' },
    { label: 'Delete', action: 'delete' }
  ];

  public designStatusOptions = [
    { label: 'Design in progress', value: 'in_progress' },
    { label: 'Design completed', value: 'completed' },
    { label: 'Design review', value: 'review' }
  ];


  ngOnInit(): void {
    window.addEventListener('message', this.messageHandler);
  }


  onActiveStatusChange(activeStatus: DataVersion): void {
    this.designStatus.set(activeStatus);
  }

  onDataModelDetails(dataModelDetails: ISource): void {
    this.dataModelDetails.set(dataModelDetails);
  }

  readonly messageHandler = (event: MessageEvent) => {
    if (event.origin === environment.legacyBaseUrl) {
        this.dataModelId.set(event.data.currentDataModelId);
        this.catalogId.set(event.data.currentCatalogId);
        this.versionId.set(event.data.currentVersionId);
        this.collectionId.set(event.data.currentCollectionId);
        this.projectId.set(event.data.currentProjectId);
        this.organizationName.set(event.data.currentOrganizationName);
        this.userAssociation.set(event.data.userOrganizationAssociation);
    }
  };


  getDesignStatus(value: string | undefined): string {
    if (value) {  
      return value.replaceAll('_', ' ');
    }
    return '';
  }

  getSourceType(): string {
    const sourceTypes = this.dataModelDetails()?.sourceTypes;
    if (sourceTypes && sourceTypes.length > 0) {
      return sourceTypes[0];
    }
    return 'N/A';
  }

  get hasPermissionToAction(): boolean {
    return (
      this.userAssociation() === UserType.ADMIN || 
      this.userAssociation() === UserType.OWNER || 
      this.userAssociation() === UserType.MEMBER
    );
  }

}
