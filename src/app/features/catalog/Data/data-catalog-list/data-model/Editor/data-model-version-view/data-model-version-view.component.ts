import { Component, inject, input, OnInit, effect, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';
import { forkJoin } from 'rxjs';
import { DataVersion } from '@features/catalog/shared/model/data-version.interface';
import { ISource } from '@features/catalog/shared/model/ISource.interface';
import { AllProjectList } from '@project/store/allProjectList';
import { Project } from '@project/models/project-details.interface';
import { UserService } from '@app/shared/services/public-service/user.service';
import { DATA_SOURCE_TYPES } from '@features/catalog/Data/data-catalog-list/source/constants/data-source-types';
import { CurrentDataModelDataService } from '../../view-data-model/share-data/current-data-model-data.service';
import { findProjectById } from '@app/shared/utils/project-utils';
import { AssigneeComponent } from '@app/shared/components/assignee/assignee.component';
import { DataModelAdditionalDataComponent } from '../../view-data-model/data-model-additional-data/data-model-additional-data.component';
import { DataModelLinkComponent } from "../../view-data-model/data-model-link/data-model-link.component";
import { environment } from '@environments/environment';

@Component({
  selector: 'xapi-data-model-version-view',
  standalone: true,
  imports: [
    CommonModule,
    XvuiButtonDirective,
    AssigneeComponent,
    DataModelAdditionalDataComponent,
    DataModelLinkComponent
],
  templateUrl: './data-model-version-view.component.html',
  styleUrl: './data-model-version-view.component.scss'
})
export class DataModelVersionViewComponent implements OnInit {
  private dataCatalogService = inject(DataCatalogService);
  private allProjectDataService = inject(AllProjectList);
  private userService = inject(UserService);
  public currentDataModelDataService = inject(CurrentDataModelDataService);

  dataModelVersion: DataVersion | null = null;
  sourceData: ISource | null = null;
  loading = true;
  currentProject: Project | null = null;
  defaultAvatar = 'assets/images/users/default-user.png';

  // Project data
  isLoadAllProject = this.allProjectDataService.getIsAllProjectLoading();

  // Input signals
  projectId = input.required<string>();
  catalogId = input.required<string>();
  collectionId = input.required<string>();
  dataModelId = input.required<string>();
  versionId = input.required<string>();
  organizationName = input.required<string>();
  listOfProject = input.required<Project[]>();
  // Output to emit activeStatus
  getDataVersionDetails = output<DataVersion>();
  getDataModelDetails = output<ISource>();

  constructor() {
    // Use effect to react to input changes
    effect(() => {
      if ( this.catalogId() && this.collectionId() && this.dataModelId() && this.versionId()) {
        // this.loadDataModelVersionAndSource();
      }
    });

    effect(() => {
      if (this.currentDataModelDataService.getLoadingState()) {
        this.loading = this.currentDataModelDataService.getLoadingState()();  
      }

      if (this.currentDataModelDataService.getCurrentDataModel()) {
        this.sourceData = this.currentDataModelDataService.getCurrentDataModel()();
        console.log('dataModelName', this.sourceData);
        sessionStorage.setItem('dataModelName', this.sourceData?.name || '');
        sessionStorage.setItem('dataModelId', this.sourceData?.dataReferenceId || '');
        sessionStorage.setItem('dataModelVersion', this.sourceData?.dataModelVersionId || '');

        if (this.sourceData){
          const memberIDs = [
            { platformUserId: this.sourceData?.createdBy?.uid },
            { platformUserId: this.sourceData?.modifiedBy?.uid }
          ].filter(member => member.platformUserId); // Filter out undefined uids

          if (memberIDs.length > 0) {
            this.userService.getBulkAvatar(memberIDs).subscribe({
              next: (avatarData) => {
                if (this.sourceData?.createdBy) {
                  this.sourceData.createdBy.avatar = avatarData[0]?.avatar || this.defaultAvatar;
                }
                if (this.sourceData?.modifiedBy) {
                  this.sourceData.modifiedBy.avatar = avatarData[1]?.avatar || this.defaultAvatar;
                }
              } 
            });
          }
        }
      }
    });

    // Effect to find current project when project list or data model version changes
    effect(() => {
      if (this.listOfProject()) {
        this.findCurrentProject();
      }
    });
  }

  ngOnInit(): void {
    // Get all project data using the same approach as create data model
    this.allProjectDataService.getAllProjectData();
  }

  private findCurrentProject(): void {
    this.currentProject = findProjectById(this.listOfProject(), this.sourceData?.projectId);
  }

  private loadDataModelVersionAndSource(): void {
    this.loading = true;

    // const dataModelVersion$ = this.dataCatalogService.getDataModelVersionById(
    //   this.projectId(),
    //   this.catalogId(),
    //   this.collectionId(),
    //   this.dataModelId(),
    //   this.versionId()
    // );

    const sourceData$ = this.dataCatalogService.getSourceDataById(
      this.catalogId(),
       this.collectionId(),
      this.dataModelId(),
      true, // isProjectCatalog
      this.projectId(),
      'data-models' // type for data models
    );

    forkJoin({
      sourceData: sourceData$
    }).subscribe({
      next: (response) => {
        this.sourceData = response.sourceData;
        this.loading = false;
        console.log('sourceData', this.sourceData);
        // Find current project after data is loaded
        this.findCurrentProject();
        // Emit activeStatus if available
        if (this.dataModelVersion) {
          this.getDataVersionDetails.emit(this.dataModelVersion);
          this.getDataModelDetails.emit(this.sourceData);
        }
      },
      error: (error) => {
        this.loading = false;
      }
    });
  }

  getTime(time: number | undefined): string {
    return time ? (time * 1000).toString() : '';
  }

  getSourceTypeDisplayName(sourceTypeValue: string[] | undefined): string {
    const sourceType = DATA_SOURCE_TYPES.find(type => type.value === sourceTypeValue?.[0]);
    return sourceType ? sourceType.name : sourceTypeValue?.[0] || '';
  }

  onEdit(): void {
    console.log('sourceData', this.sourceData);
    sessionStorage.setItem('dataModelId', this.sourceData?.dataReferenceId || '');
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({ openEditDataModel: true }, targetOrigin);
  }
}
