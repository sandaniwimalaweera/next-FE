import { Component, computed, effect, EventEmitter, inject, Input, input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { XvuiMenuComponent, XvuiMenuTriggerForDirective, XvuiMenuItemDirective, XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { ToastrService } from 'ngx-toastr';
import { DataCatalogService } from '@app/features/catalog/shared/services/data-catalog.service';
;
import { DesignProgressOption, DesignStatus } from '../../../shared/Model/design-status.enum';
import { environment } from '@environments/environment';
import { DataVersion } from '@app/features/catalog/shared/model/data-version.interface';
import { ISource } from '@app/features/catalog/shared/model/ISource.interface';
import { DesignStatusDirective } from '@app/features/catalog/shared/directive/design-status.directive';
import { CurrentDataModelDataService } from '../../share-data/current-data-model-data.service';
import { DataModel, DataModelType } from '../../model/dataModel.enum';
import { DataModelStoreService } from '../../service/dataModelStore.service';
import { Project } from '@app/features/project/models/project-details.interface';
import { findProjectById } from '@app/shared/utils/project-utils';
import { getLabelColor, getStatusColor, getStatusLabel } from '@app/features/catalog/shared/utils/status.utils';

@Component({
  selector: 'xapi-data-model-topbar',
  standalone: true,
  imports: [
    CommonModule,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    XvuiMenuItemDirective,
    XvuiButtonDirective,
    DesignStatusDirective,
  ],
  templateUrl: './data-model-topbar.component.html',
  styleUrl: './data-model-topbar.component.scss'
})
export class DataModelTopbarComponent {
    @Input() version: string = '2.0.3';
    @Input() modelType: string = 'Database';
    listOfProject = input<Project[]>();
    // @Output() onDetailsDataModel = new EventEmitter<ISource>();

    private dataCatalogService = inject(DataCatalogService);
    private toasterService = inject(ToastrService);
    private currentDataModelDataService = inject(CurrentDataModelDataService);
    private dataModelStoreService = inject(DataModelStoreService);

    public activeDataModelType = this.dataModelStoreService.getDataModelType();
    public DataModel = DataModel;
    public DataModelType = DataModelType;

    public DesignStatus = DesignStatus;

    // Remove hardcoded designStatus and make it dynamic
    public designStatus = signal<DesignStatus | null>(null);
    public dataModelDetails = signal<ISource | null>(null);
    public isStatusUpdating = signal<boolean>(false);

    public dataModelId = signal<string>('');
    public catalogId = signal<string>('');
    public versionId = signal<string>('');
    public collectionId = signal<string>('');
    public projectId = signal<string>('');
    public organizationName = signal<string>('');
    currentProject: Project | null = null;
    public detailsOptions = [
      { label: 'View Details', action: 'view' },
      { label: 'Edit Details', action: 'edit' },
      { label: 'Delete', action: 'delete' }
    ];

    public statusOptions: DesignProgressOption[] = [
      { label: 'To Do', value: DesignStatus.TO_DO, action: 'forward' },
      { label: 'Design In Progress', value: DesignStatus.DESIGN_IN_PROGRESS, action: 'forward' },
      { label: 'Review In Progress', value: DesignStatus.REVIEW_IN_PROGRESS, action: 'forward' },
      { label: 'Done', value: DesignStatus.DONE, action: 'forward' }
    ];

    constructor() {
      effect(() => {
        if (this.currentDataModelDataService.getCurrentDataModel()) {
          this.dataModelDetails.set(this.currentDataModelDataService.getCurrentDataModel()());
          this.designStatus.set(this.dataModelDetails()?.activeSwitch as DesignStatus);
          // this.onDetailsDataModel.emit(this.dataModelDetails()!);
          console.log(this.dataModelDetails());
        }
      }, { allowSignalWrites: true });

      effect(() => {
        if (this.listOfProject()) {
          this.findCurrentProject();
        }
      });
    }

    private findCurrentProject(): void {
      if (this.listOfProject() !== undefined && this.projectId() !== undefined) {
        const projectList = this.listOfProject()!;
        this.currentProject = findProjectById(projectList, this.projectId());
      }
    }

    ngOnInit(): void {
      window.addEventListener('message', this.messageHandler);
    }

    readonly messageHandler = (event: MessageEvent) => {
      if (event.origin === environment.legacyBaseUrl) {
          this.dataModelId.set(event.data.currentDataModelId);
          this.catalogId.set(event.data.currentCatalogId);
          this.versionId.set(event.data.currentVersionId);
          this.collectionId.set(event.data.currentCollectionId);
          this.projectId.set(event.data.currentProjectId);
          this.organizationName.set(event.data.currentOrganizationName);
          const isProjectCatalog = event.data.currentProjectId !== '';
          const modelId = this.dataModelId() ? this.dataModelId() : sessionStorage.getItem('dataModelId');
          this.currentDataModelDataService.loadDataModel(
            this.catalogId(),
            this.collectionId(),
            modelId || '',
            isProjectCatalog,
            this.projectId()
          );
      }
    };


    getDesignStatus(value: string | undefined): string {
      return getStatusLabel(value);
    }

    getStatusIcon(status: string | undefined): string {
      switch (status) {
        case DesignStatus.TO_DO:
          return 'assets/images/icons/common/todo.svg';
        case DesignStatus.DESIGN_IN_PROGRESS:
          return 'assets/images/icons/common/design.svg';
        case DesignStatus.REVIEW_IN_PROGRESS:
          return 'assets/images/icons/common/review.svg';
        // case DesignStatus.DONE:
        //   return 'assets/images/icons/common/done.svg';
        default:
          return '';
      }
    }

    getStatusTextColor(status: string | undefined): string {
      return getLabelColor(status);
    }

    getSourceType(): string {
      const sourceTypes = this.dataModelDetails()?.sourceTypes;
      if (sourceTypes && sourceTypes.length > 0) {
        return sourceTypes[0];
      }
      return 'N/A';
    }

    changeDataModelType(type: DataModel): void {
      this.dataModelStoreService.setDataModelType(type);
    }

    getModelTypeBackgroundColor(modelType: string | undefined): string {
      if (!modelType) return 'bg-luxury';

      switch (modelType.toUpperCase()) {
        case DataModelType.LOGICAL:
          return 'bg-blue-500';
        case DataModelType.PHYSICAL:
          return 'bg-green-500';
        case DataModelType.ANALITICAL:
          return 'bg-purple-500';
        case DataModelType.REPORTING:
          return 'bg-orange-500';
        case DataModelType.CANONICAL:
          return 'bg-red-500';
        case DataModelType.ML_FEATURE:
          return 'bg-indigo-500';
        default:
          return 'bg-luxury';
      }
    }

    getAvailableStatusTransitions(): DesignProgressOption[] {
      const currentStatus = this.designStatus();
      const transitions: DesignProgressOption[] = [];

      switch (currentStatus) {
        case DesignStatus.TO_DO:
          transitions.push({
            label: 'Design in Progress',
            value: DesignStatus.DESIGN_IN_PROGRESS,
            action: 'forward'
          });
          break;

        case DesignStatus.DESIGN_IN_PROGRESS:
          transitions.push({
            label: 'Review in Progress',
            value: DesignStatus.REVIEW_IN_PROGRESS,
            action: 'forward'
          });
          transitions.push({
            label: 'Todo',
            value: DesignStatus.TO_DO,
            action: 'backward'
          });
          break;

        case DesignStatus.REVIEW_IN_PROGRESS:
          transitions.push({
            label: 'Done',
            value: DesignStatus.DONE,
            action: 'forward'
          });
          transitions.push({
            label: 'Design in Progress',
            value: DesignStatus.DESIGN_IN_PROGRESS,
            action: 'backward'
          });
          break;

        case DesignStatus.DONE:
          transitions.push({
            label: 'Review in Progress',
            value: DesignStatus.REVIEW_IN_PROGRESS,
            action: 'backward'
          });
          break;

        default:
          // If no status is set, allow moving to TO_DO
          transitions.push({
            label: 'Todo',
            value: DesignStatus.TO_DO,
            action: 'forward'
          });
          break;
      }

      return transitions;
    }

    getStatusButtonClass(status: string): string {
      return getStatusColor(status);
    }

    onDesignProgressSelect(transition: DesignProgressOption): void {
      const dataModelDetails = this.dataModelDetails();
      if (!dataModelDetails?.dataModelVersionId) {
        this.toasterService.error('Data model version ID is not available', 'Error');
        return;
      }
      
      this.dataCatalogService.updateDataModelVersionStatus(
        this.projectId(),
        this.catalogId(),
        this.collectionId(),
        this.dataModelId(),
        transition.value,
        Number(dataModelDetails.etags?.split('|')[1])
      ).subscribe({
        next: (response) => {
          // Update the local status
          this.toasterService.success('The version status has been successfully updated', 'Yay, Successful!');
          this.designStatus.set(transition.value as DesignStatus);
          window.location.reload();
        },
        error: (error) => {
          this.toasterService.error('We have encountered an error while updating the version status. Please try again.', 'Uh oh, Something went wrong.');
        },
        complete: () => {
          // Set loading state back to false
          this.isStatusUpdating.set(false);
        }
      });
    }

}
