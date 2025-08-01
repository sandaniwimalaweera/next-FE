import { JsonPipe, SlicePipe } from '@angular/common';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, computed, effect, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccordianBtnComponent } from '@app/features/catalog/shared/components/accordian-btn/accordian-btn.component';
import { PathSelectorComponent } from '@app/features/catalog/shared/components/path-selector/path-selector.component';
import { urlValidator } from '@app/features/catalog/shared/FormValidator/urlValidator';
import { IFile, ISource } from '@app/features/catalog/shared/model/ISource.interface';
import { HoverOverlayDirective } from '@app/shared/directives/hover-overlay.directive';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from '@environments/environment';
import { DATA_CLASSIFICATION_TYPES } from "@features/catalog/Data/data-catalog-list/source/constants/classification.type";
import {
  Authentication_CREDENTIAL, Connection_METHOD, Schema_Sync_Mode
} from "@features/catalog/Data/data-catalog-list/source/constants/connection-info-value";
import { CONNECTION_INFORMATION } from "@features/catalog/Data/data-catalog-list/source/constants/connection-information";
import {
  DATA_SOURCE_TYPES,
  DataSourceType
} from "@features/catalog/Data/data-catalog-list/source/constants/data-source-types";
import { Policy, SAMPLE_POLICIES } from '@features/catalog/Data/data-catalog-list/source/constants/dataPolicyValue';
import { DataCatalogService } from "@features/catalog/shared/services/data-catalog.service";
import { NgSelectModule } from '@ng-select/ng-select';
import { Store } from "@ngxs/store";
import { Project } from "@project/models/project-details.interface";
import { ProjectMember } from "@project/models/projectMember.interface";
import { ProjectService } from "@project/services/project.service";
import { AllProjectList } from "@project/store/allProjectList";
import { SessionStorageService } from "@services/localStorage-management/sessionStorage.service";
import {
  XvuiButtonDirective,
  XvuiInputComponent,
  XvuiLabelDirective, XvuiLoadableButtonComponent,
  XvuiMenuComponent,
  XvuiMenuItemDirective,
  XvuiMenuTriggerForDirective, XvuiTabContentDirective,
  XvuiTabInitialDirective,
  XvuiTabListDirective, XvuiTabTriggerDirective,
} from '@x-venture/xv-ui-kit';
import { NgxSmartModalComponent, NgxSmartModalModule } from 'ngx-smart-modal';
import { ToastrService } from "ngx-toastr";
import { debounceTime, distinctUntilChanged, forkJoin, of, Subject, takeUntil } from "rxjs";
import { map, tap } from "rxjs/operators";
import { TextEditorComponent } from 'src/app/shared/components/text-editor/text-editor.component';
import { DataModel } from '../constants/dataModelValue';

interface FileWithUrl extends File {
  attachmentUrl?: string;
  fileId?: string;
  serverPath?: string;
}

@Component({
  selector: 'xapi-create-source',
  standalone: true,
  imports: [NgSelectModule,
    XvuiInputComponent,
    XvuiLabelDirective,
    TextEditorComponent,
    AccordianBtnComponent,
    XvuiButtonDirective,
    FormsModule,
    ReactiveFormsModule,
    SlicePipe, HoverOverlayDirective, XvuiMenuTriggerForDirective,
    XvuiMenuComponent, XvuiMenuItemDirective, XvuiTabInitialDirective,
    XvuiTabListDirective, XvuiTabTriggerDirective, XvuiTabContentDirective,
    XvuiLoadableButtonComponent,
    PathSelectorComponent, JsonPipe,
    NgxSmartModalModule],
  templateUrl: './create-source.component.html',
  styleUrls: ['./create-source.component-I.scss', './create-source.component.scss']
})
export class CreateSourceComponent implements OnInit, AfterViewInit, OnDestroy {
  private projectService = inject(ProjectService);
  private allProjectDataService = inject(AllProjectList);
  private dataCatalogService = inject(DataCatalogService);
  private sessionStorageService = inject(SessionStorageService);
  private toasterService = inject(ToastrService)
  protected readonly store = inject(Store);
  private http = inject(HttpClient);
  private httpBackend = inject(HttpBackend);
  private directHttp = new HttpClient(this.httpBackend);
  private observer: MutationObserver | null = null;

  public isOpenConnectionInformation = signal(false);

  streams = DATA_SOURCE_TYPES;
  classifications = DATA_CLASSIFICATION_TYPES;
  public connectionInformation = CONNECTION_INFORMATION;
  public DataSourceType = DataSourceType;
  sourceStatus = [{
    name: 'Approved',
    disabled: false
  },
    {
      name: 'Draft',
      disabled: false
    }

  ];
  // public termsAndConditionsTempUrl = signal('');
  public listOfSelectedTermsAndConditionsUrl = signal<{ url: string, name: string, date: string }[]>([
    {
      url: '',
      name: '',
      date: new Date().toISOString().split('T')[0]
    }
  ]);
  public listOfTechnology = signal<string[]>([]);
  public listOfAuthenticationAndCredentials = signal<string[]>(Authentication_CREDENTIAL);
  public listOfConnectionMethod = signal<string[]>(Connection_METHOD);
  public listOfSchemaSyncMode = signal<string[]>(Schema_Sync_Mode);
  public listOfProjectMembers = signal<ProjectMember[]>([]);
  public listOfProject = computed(() => this.allProjectDataService.getAllProjectList()());
  public listOfDataPolicy = signal<Policy[]>(SAMPLE_POLICIES);
  public listOfDataModel = signal<DataModel[]>([]);
  public isLoadingDataModels = signal(false);
  public selectedDataPolicy = signal<Policy[]>([]);
  public selectedDataModel = signal<DataModel[]>([]);
  public selectedTermFile = signal<FileWithUrl[]>([]);

  public getDataModelEdit = signal<string[]>([]);

  // Add computed property for sorted and grouped project members
  public sortedProjectMembers = computed(() => {
    
    return (this.listOfProjectMembers() || []).slice().sort((a, b) => {
      const nameA = a?.resourceIdentifier?.userName?.toLowerCase() || '';
      const nameB = b?.resourceIdentifier?.userName?.toLowerCase() || '';
      return nameA.localeCompare(nameB);
    });
  });

  // Add function to get the first letter for grouping
  public groupByFirstLetter = (item: ProjectMember) => {
    return item?.resourceIdentifier?.userName?.[0]?.toLowerCase() || '';
  };

  public isLoadAllProject = computed(() => this.allProjectDataService.getIsAllProjectLoading()());
  public isLoadMember = signal(false);
  public isProjectCatalog = signal(true);
  public isSourceNameDuplicate = signal(true);
  public isSourceNameDuplicateChecking = signal(false);

  public isConnectionMethodShow = signal(false);
  public isHostShow = signal(false);
  public isPortShow = signal(false);
  public isSyncModeShow = signal(false);
  public isPortRequired = signal(false);
  public isCreateLoading = signal(false);
  public isShowTermEditor = signal(true);
  public isShowFileUpload = signal(true);
  public isShowAddUrl = signal(true);
  public isAPIURL = signal(true);

  public hasProjectCatalog = signal(true);
  public organizationCatalogId = signal('');
  public projectId = signal('');
  public policySearchControl = new FormControl('');
  public dataModelSearchControl = new FormControl('');
  public policySearchTerm = signal('');
  public dataModelSearchTerm = signal('');

  private collectionId = signal('');
  private catalogId = signal('');

  public currentOrganizationName = signal('');
  public catalogType = signal('');

  private destroy$ = new Subject<void>();


  @ViewChild('pathSelector') pathSelector!: NgxSmartModalComponent;
  @ViewChild('parentDiv') parentDivRef!: ElementRef;
  //edit
  public selectedSourceId = signal('');
  public organizationName = signal('');

  public filteredPolicies = computed(() => {
    const searchTerm = this.policySearchTerm().toLowerCase();
    const selectedPolicyIds = new Set(this.selectedDataPolicy().map(p => p.id));
    
    return this.listOfDataPolicy()
      .filter(policy =>
        !searchTerm || 
        policy.title.toLowerCase().includes(searchTerm) ||
        policy.description.toLowerCase().includes(searchTerm)
      )
      .map(policy => ({
        ...policy,
        isSelected: selectedPolicyIds.has(policy.id)
      }));
  });

  public filteredDataModels = computed(() => {
    const searchTerm = this.dataModelSearchTerm().toLowerCase();
    if (!searchTerm) {
      return this.listOfDataModel();
    }
    return this.listOfDataModel().filter(model =>
      model.title.toLowerCase().includes(searchTerm) ||
      model.description.toLowerCase().includes(searchTerm)
    );
  });

  public selectedTotalFileSize = computed(() => {
    let totalSize = 0;
    this.selectedTermFile().forEach(file => {
      totalSize += file.size;
    });
    const totalSizeMB = totalSize / (1024 * 1024);
    return +totalSizeMB.toFixed(2); // Convert fixed string to number
  });

  createSourceForm = new FormGroup<any>({
    name: new FormControl('', [Validators.required]),
    version: new FormControl('', [Validators.required]),
    stream: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    classification: new FormControl([]),
    project: new FormControl('', [Validators.required]),
    status: new FormControl('', [Validators.required]),
    businessOwner: new FormControl({value: [], disabled: true}),
    technicalOwner: new FormControl({value: [], disabled: true}),
    path: new FormControl(''),
    termAndConditionDescription: new FormControl('',),

    termAndConditionUrl: new FormControl([]),
    connectionName: new FormControl('', [Validators.required]),
    connTechnology: new FormControl('', [Validators.required]),
    connectionMethod: new FormControl(''),
    connectionUrlHost: new FormControl('', [urlValidator()]),
    connectionAPIUrl: new FormControl('', [urlValidator()]),
    connectionPort: new FormControl('',[Validators.pattern(/^\d+$/)]),
    connectionAuthenticationCredentials: new FormControl(''),
    connectionSchemaSyncMode: new FormControl('')
  });

  cancelCreateSource(): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({cancelCreateSource: true}, targetOrigin);
  }
   
  createSourceDataSuccess(): void{
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({createSourceDataSuccess: true}, targetOrigin);
  }

  createSourceDataError(): void{
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({createSourceDataError: true}, targetOrigin);
  }

  UpdateSourceDataSuccess(): void{
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({UpdateSourceDataSuccess: true}, targetOrigin);
  }

  createSource(): void {
    const connection = {
      type: this.createSourceForm.get('stream')?.value.toUpperCase(),
      name: this.createSourceForm.get('connectionName')?.value,
      config: {
        dbType: this.createSourceForm.get('connTechnology')?.value,
        connectionMethod: this.createSourceForm.get('connectionMethod')?.value,
        host: this.createSourceForm.get('connectionUrlHost')?.value,
        apiUrl: this.createSourceForm.get('connectionAPIUrl')?.value,
        port: this.createSourceForm.get('connectionPort')?.value,
        authenticationCredentials: this.createSourceForm.get('connectionAuthenticationCredentials')?.value,
        schemaSyncMode: this.createSourceForm.get('connectionSchemaSyncMode')?.value,
      }
    }

    const data: any = {
      name: this.createSourceForm.get('name')?.value,
      version: this.createSourceForm.get('version')?.value,
      description: this.createSourceForm.get('description')?.value,
      classifications: this.createSourceForm.get('classification')?.value,
      connectionRef: this.createSourceForm.get('connectionRef')?.value,
      businessOwners: this.createSourceForm.get('businessOwner')?.value,
      technicalOwners: this.createSourceForm.get('technicalOwner')?.value,
      dataPolicies: this.selectedDataPolicy().map(policy => policy.id),
      status: this.createSourceForm.get('status')?.value.toUpperCase(),
      relatedProject: this.createSourceForm.get('project')?.value,
      connection: connection,
      referenceType: 'SOURCE',
      avatar: "data:image/pngiVBORw0KGgoAAAANSUhEUgAAA"
    };

    const termsDescription = this.createSourceForm.get('termAndConditionDescription')?.value;
    if (termsDescription) {
      data.termsAndConditions = termsDescription;
    }

    const termUrls = this.listOfSelectedTermsAndConditionsUrl();
    const validTermUrls = termUrls.filter(term => term.url && term.url.trim() !== '');
    if (validTermUrls.length > 0) {
      data.termUrls = validTermUrls;
    }

    if (this.selectedTermFile().length > 0) {
      data.files = this.selectedTermFile().map(file => {
        const fileNameParts = file.name.split('.');
        const fileExtension = fileNameParts.length > 1 ? fileNameParts[fileNameParts.length - 1] : '';
        return {
          fileName: fileNameParts[0],
          fileExtension: fileExtension,
          fileSize: file.size,
          fileId: file.fileId,
          serverPath: file.serverPath
        }
      });
    }else{
      data.files = [];
    }

    if (this.selectedDataPolicy().length > 0) {
      data.dataPolices = this.selectedDataPolicy().map(policy => policy.id);
    }

    if (this.selectedDataModel().length > 0) {
      data.dataModels = this.selectedDataModel().map((model) => {
        return model.id
      })
    }

    this.isCreateLoading.set(true);

    if (this.selectedSourceId()) {
      const isProjectCatalog = this.projectId() ? true : false;
      this.dataCatalogService.updateSource(this.catalogId(), this.collectionId(), this.selectedSourceId(), isProjectCatalog, data, this.projectId(), 'sources')
        .subscribe({
          next: (response: any) => {
            // this.toasterService.success('Source updated successfully', 'Success');
            if (this.selectedTermFile().length > 0 && response.files && response.files.length > 0) {
              const uploadObservables = this.selectedTermFile().map(localFile => {
                const fileNameParts = localFile.name.split('.');
                const apiFileData = response.files.find((apiFile: IFile) => apiFile.fileName === fileNameParts[0]);

                if (apiFileData && apiFileData.attachmentUrl && !localFile.fileId) {
                  return this.directHttp.put(apiFileData.attachmentUrl, localFile, {
                    headers: {
                      'Content-Type': localFile.type
                    }
                  });
                } else {
                  return of(null);
                }
              }).filter(obs => obs !== null);

              if (uploadObservables.length > 0) {
                forkJoin(uploadObservables).subscribe({
                  next: () => {
                    this.UpdateSourceDataSuccess();
                    sessionStorage.setItem('isScouceReload', 'yes');
                  },
                  error: (uploadError) => {
                    this.toasterService.error('Error uploading files', 'Upload Failed');
                    this.isCreateLoading.set(false);
                  }
                });
              } else {
                this.UpdateSourceDataSuccess();
              }
            } else {
              sessionStorage.setItem('isScouceReload', 'yes');
              this.UpdateSourceDataSuccess();
              // this.toasterService.success('created', 'ddd')
            }
            this.isCreateLoading.set(false);
          },
          error: (error) => {
            this.toasterService.error('Error updating source', 'Update Failed');
            this.isCreateLoading.set(false);
          }
        });
    } else {
      const isProjectCatalog = this.projectId() ? true : false;
      this.dataCatalogService.createSource(this.projectId(), this.catalogId(), this.collectionId(), isProjectCatalog, data, 'sources')
        .subscribe((response) =>{
          this.toasterService.success('Source created successfully', 'Success');

          if (this.selectedTermFile().length > 0 && response.files && response.files.length > 0) {
            const uploadObservables = this.selectedTermFile().map(localFile => {
              const fileNameParts = localFile.name.split('.');
              const apiFileData = response.files.find((apiFile: IFile) => apiFile.fileName === fileNameParts[0]);

              if (apiFileData && apiFileData.attachmentUrl) {
                return this.directHttp.put(apiFileData.attachmentUrl, localFile, {
                  headers: {
                    'Content-Type': localFile.type
                  }
                });
              } else {
                return of(null);
              }
            }).filter(obs => obs !== null);

            if (uploadObservables.length > 0) {
              forkJoin(uploadObservables).subscribe({
                next: () => {
                  this.createSourceDataSuccess();
                  sessionStorage.setItem('isScouceReload', 'yes');
                },
                error: (uploadError) => {
                  this.toasterService.error('Error uploading files', 'Upload Failed');
                  this.isCreateLoading.set(false);
                }
              });
            } else {
              this.cancelCreateSource();
            }
          } else {
            sessionStorage.setItem('isScouceReload', 'yes');
            this.createSourceDataSuccess();
          }
          this.isCreateLoading.set(false);
        });
    }
  }


  addUrl(): void {
    this.createSourceForm.get('termAndConditionUrl')?.setValue(this.listOfSelectedTermsAndConditionsUrl());
  }

  addUrlFromInput(): void {

  }

  removeUrl(index: number): void {
    this.listOfSelectedTermsAndConditionsUrl.update(items =>
      items.filter((_, i) => i !== index)
    );
    this.createSourceForm.get('termAndConditionUrl')?.setValue(this.listOfSelectedTermsAndConditionsUrl());
  }


  onStreamChange(data: { name: string, value: DataSourceType }, isClearConnectionData = true): void {
    const event = data.value
    this.listOfTechnology.set(this.connectionInformation[event].technology);
    this.isHostShow.set(this.connectionInformation[event].isFieldHost);
    this.isPortShow.set(this.connectionInformation[event].isFieldPort);
    this.isSyncModeShow.set(this.connectionInformation[event].isFieldSyncMode);
    this.isConnectionMethodShow.set(this.connectionInformation[event].isFieldMethod);
    this.isPortRequired.set(this.connectionInformation[event].isPortRequired);
    this.isAPIURL.set(this.connectionInformation[event].isAPIURL);
    if (isClearConnectionData) {
      this.clearConnectionInfo();
    }
    
   
    if (event === DataSourceType.DATABASE || event === DataSourceType.STREAMING_PLATFORM) {
      this.createSourceForm.get('connectionPort')?.setValidators([Validators.required, Validators.pattern(/^\d+$/)]);
    } else {
      this.createSourceForm.get('connectionPort')?.setValidators([Validators.pattern(/^\d+$/)]);
    }
    this.createSourceForm.get('connectionPort')?.updateValueAndValidity();

    if(event === DataSourceType.API){
      this.createSourceForm.get('connectionAPIUrl')?.setValidators([Validators.required,urlValidator()])
    } else {
      this.createSourceForm.get('connectionAPIUrl')?.setValidators([urlValidator()]);
    }
    this.createSourceForm.get('connectionAPIUrl')?.updateValueAndValidity();

    if(this.isHostShow()){
      this.createSourceForm.get('connectionUrlHost')?.setValidators([Validators.required, urlValidator()]);
    } else {
      this.createSourceForm.get('connectionUrlHost')?.setValidators([urlValidator()]);
    }
    this.createSourceForm.get('connectionUrlHost')?.updateValueAndValidity();
    
    if(!this.isOpenConnectionInformation()){
      this.isOpenConnectionInformation.set(true);
    }

    this.measureHeight();
  }

  clearConnectionInfo(): void {
    this.createSourceForm.get('connectionName')?.setValue('');
    this.createSourceForm.get('connTechnology')?.setValue('');
    this.createSourceForm.get('connectionMethod')?.setValue('');
    this.createSourceForm.get('connectionUrlHost')?.setValue('');
    this.createSourceForm.get('connectionAPIUrl')?.setValue('');
    this.createSourceForm.get('connectionPort')?.setValue('');
    this.createSourceForm.get('connectionAuthenticationCredentials')?.setValue('');
    this.createSourceForm.get('connectionSchemaSyncMode')?.setValue('');
  }




  ngOnInit(): void {
    // this.getProjectMembersDetails(this.projectId());
    this.allProjectDataService.getAllProjectData();
    window.addEventListener('message', this.messageHandler);
    this.createSourceForm.get('status')?.setValue(this.sourceStatus[1].name);
    this.createSourceForm.get('status')?.disable()
    
    // Subscribe to search control changes and update signals
    this.policySearchControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.policySearchTerm.set(value || '');
      });
    
    this.dataModelSearchControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataModelSearchTerm.set(value || '');
      });

      if(this.projectId()){
        this.getAllDataModels();
      }
    
    // Try to load data models (will retry if IDs not available yet)
    
    
   

  }

  constructor() {
    effect(() => {
      if (this.listOfProject()) {
        if(!this.selectedSourceId()){  
          this.createSourceForm.get('project')?.setValue(this.projectId());
        } 
      } else {
        this.createSourceForm.get('project')?.setValue('');
      }
    });

    effect(() => {
      const currentProject = this.listOfProject().filter(item => item.id === this.createSourceForm.get('project')?.value);
      if (currentProject.length > 0 && this.projectId()) {
      this.createSourceForm.get('path')?.setValue(`${currentProject[0]?.name} catalog`);
      }else{
        this.createSourceForm.get('path')?.setValue(`${this.currentOrganizationName()} catalog`);
      }
    });

    effect(() => {
      this.selectedDataModel.set(this.listOfDataModel().filter((model) => {
        return this.getDataModelEdit().includes(model.id);
      }));
    }, { allowSignalWrites: true })


    effect(() => {
      if (this.projectId()) {
        this.createSourceForm.get('path')?.setValue(`${this.currentOrganizationName()} catalog`);
      }
    })

  }

  onProjectChange(event: Project): void {
    this.getProjectMembersDetails(event.id)
    if (!this.catalogId() || this.projectId() === 'null') {
      this.getAllDataModels();
    }
  }

  getProjectMembersDetails(projectId: string): void {
    const attchProjectId = this.createSourceForm.get('project')?.value;
    let selectedProjectId = projectId;
    if (!projectId || projectId === 'null') {
      selectedProjectId = attchProjectId;
    }

    this.isLoadMember.set(true);
    this.projectService.getAllMemberFromProject(selectedProjectId, 0, 99)
      .subscribe((res) => {
        this.listOfProjectMembers.set(res.content);
        this.isLoadMember.set(false);
      }, error => {
        this.isLoadMember.set(false);
      })
  }

  getAllDataModels(): void {
    if (true) {
      let projectId = this.projectId();
      if (!projectId || projectId === 'null') {
        projectId = this.createSourceForm.get('project')?.value;
      if (projectId) {
        this.isLoadingDataModels.set(true);
        this.dataCatalogService.getCatalogues(projectId)
        .pipe(
          map((Response: any) =>  Response.content[0])
        )
        .subscribe({
          next: (catalogueResponse: any) => {
            if (true) {

              const catalogue = catalogueResponse[0]; 



              this.fetchDataModels(projectId, catalogueResponse.id, catalogueResponse.rootCollectionId);
            } else {
            
              this.isLoadingDataModels.set(false);
              this.listOfDataModel.set([]);
            }
          },
          error: (error: Error) => {
            this.isLoadingDataModels.set(false);
            this.listOfDataModel.set([]);
          }
        });
      } else {
        // If still no project ID, try again after a short delay
        // setTimeout(() => this.getAllDataModels(), 500);
      } 
    }else{
      this.fetchDataModels(projectId, this.catalogId(), this.collectionId());
    }
    }

    // let projectId = this.projectId();
    // if (!projectId || projectId === 'null') {
    //   projectId = this.createSourceForm.get('project')?.value;
    // }

    // this.fetchDataModels(projectId);
  }

  private fetchDataModels(projectId: string, catalogId: string, collectionId: string): void {
    this.isLoadingDataModels.set(true);
    
    this.dataCatalogService.getAllSource(
      catalogId,
      collectionId,
      {}, // empty filter data
      0, // page
      100, // pageSize - get more items for dropdown
      projectId,
      'data-models'
    ).subscribe({
      next: (response: PaginatedResponse<ISource>) => {
        // Convert ISource[] to DataModel[] format
        const dataModels: DataModel[] = response.content.map((source: ISource) => ({
          id: source.id,
          version: source.version || '1.0.0',
          title: source.name,
          description: source.description || ''
        }));
        
        this.listOfDataModel.set(dataModels);
        this.isLoadingDataModels.set(false);
      },
      error: (error: Error) => {
        this.isLoadingDataModels.set(false);
        // Keep empty array on error
        this.listOfDataModel.set([]);
      }
    });
  }

  readonly messageHandler = (event: MessageEvent) => {
    if (event.origin === environment.legacyBaseUrl) {
      let shouldFetchDataModels = false;

      if (event.data.hasProjectCatalog) {
        this.hasProjectCatalog.set(event.data.hasProjectCatalog);
      } else {
        this.hasProjectCatalog.set(false);
      }
      if (!this.hasProjectCatalog()) {
        this.organizationCatalogId.set(event.data.organizationCatalogId);
      }
      if (event.data.organizationName) {
        this.organizationName.set(event.data.organizationName);
      }
      if (event.data.catalogueId) {
        this.catalogId.set(event.data.catalogueId);
        shouldFetchDataModels = true;
      }
      if (event.data.collectionId) {
        this.collectionId.set(event.data.collectionId);
        shouldFetchDataModels = true;
      }



      if (event.data.currentOrganizationName) {
        this.currentOrganizationName.set(event.data.currentOrganizationName);
      } 

      if (event.data.projectId) {
        this.projectId.set(event.data.projectId);
        this.getProjectMembersDetails(this.projectId());
      } 
      const selectedSourceIdFromSession = sessionStorage.getItem('sourceId');
  
      if (selectedSourceIdFromSession) {
        setTimeout(() => {
          this.selectedSourceId.set(selectedSourceIdFromSession);
          sessionStorage.removeItem('sourceId');
          this.getDataForSpecificComponent();
        }, 500);
  
      }

      
      
      // Fetch data models when required IDs become available
      if (shouldFetchDataModels && this.catalogId() && this.collectionId() && this.projectId()) {
        this.getAllDataModels();
      }
    }
  };

  deletePolicy(index: number): void {
    this.selectedDataPolicy.update(policies => policies.filter((_, i) => i !== index));
    this.measureHeight();
  }

  selectPolicy(policy: Policy): void {
    this.selectedDataPolicy.update(policies => [...policies, policy]);
    this.measureHeight();
  }

  deleteDataModel(index: number): void {
    this.selectedDataModel.update(models => models.filter((_, i) => i !== index));
    this.measureHeight();
  }

  selectDataModel(model: DataModel): void {
    this.selectedDataModel.update(models => [...models, model]);
    this.measureHeight();
  }

  showTermEditor(): void {
    this.isShowTermEditor.set(true);
  }

  showFileUpload(): void {
    this.isShowFileUpload.set(true);
  }

  showAddUrl(): void {
    this.isShowAddUrl.set(true);
    const newValue = {
      url: 'https://xapihub.io/',
      name: 'xapi',
      date: '25-05-2025'
    }
    this.listOfSelectedTermsAndConditionsUrl.update((url) => [...url, newValue])


  }


  addMoreUrl(): void {

    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    const newValue = {
      url: '',
      name: '',
      date: formattedDate
    }
    this.listOfSelectedTermsAndConditionsUrl.update((url) => [...url, newValue])
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (files && files.length > 0) {
      const fileArray: File[] = Array.from(files);
      const pdfFiles = fileArray.filter(file => file.type === 'application/pdf');
      const filesWithUrl: FileWithUrl[] = pdfFiles.map(file => {
        const fileWithUrl = file as FileWithUrl;
        fileWithUrl.attachmentUrl = undefined;
        return fileWithUrl;
      });
      this.selectedTermFile.update(existingFiles => [
        ...existingFiles,
        ...filesWithUrl
      ]);
      input.value = '';
    }
  }

  removeFile(fileToRemove: File) {
    const updatedFiles = this.selectedTermFile().filter(file => file !== fileToRemove);
    this.selectedTermFile.set(updatedFiles);
  }

  deleteUrl(termToDelete: { name: string; url: string; date: string }) {
    const current = this.listOfSelectedTermsAndConditionsUrl();
    const updated = current.filter(term => term !== termToDelete);
    this.listOfSelectedTermsAndConditionsUrl.set(updated);

    if (this.listOfSelectedTermsAndConditionsUrl().length === 0) {
      this.listOfSelectedTermsAndConditionsUrl.set([{
        url: '',
        name: '',
        date: new Date().toISOString().split('T')[0]
      }
      ])
    }
  }

  private measureHeight(): void {
    if (this.parentDivRef?.nativeElement) {
      const height = this.parentDivRef.nativeElement.offsetHeight;
     

      const targetOrigin = environment.legacyBaseUrl;
      window?.parent?.postMessage({createSourceheight: height}, targetOrigin);
    }
  }

  ngAfterViewInit(): void {
    this.createSourceForm.get('name')?.valueChanges
      .pipe(
        tap(() => this.isSourceNameDuplicateChecking.set(true)),
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe(value => {
        const isProjectCatalog = this.hasProjectCatalog();
        this.dataCatalogService.isSourceOrDataModelExist(value, isProjectCatalog, 'SOURCE', this.projectId())
          .subscribe(data => {
              this.isSourceNameDuplicateChecking.set(false);
              if (!this.selectedSourceId()) {
                if (value) {
                  this.isSourceNameDuplicate.set(data.available);
                } else {
                  this.isSourceNameDuplicate.set(true);
                }
              } else {
                this.isSourceNameDuplicate.set(true);
              }

            }
          )

      })

      this.createSourceForm.get('project')?.valueChanges
      .subscribe((project) => {
        if(project){
          this.createSourceForm.get('businessOwner')?.enable();
          this.createSourceForm.get('technicalOwner')?.enable();
        }
      })

    this.measureHeight();

    // Set up a mutation observer to detect content changes
    this.observer = new MutationObserver(() => {
      this.measureHeight();
    });

    // Observe changes to the parent div and its descendants
    this.observer.observe(this.parentDivRef.nativeElement, {
      childList: true,
      subtree: true,
      attributes: true
    });
  }


  getDataForSpecificComponent(): void {
    const isProjectCatalog = this.projectId() ? true : false;
   
    this.dataCatalogService.getSourceDataById(this.catalogId(), this.collectionId(), this.selectedSourceId(), isProjectCatalog, this.projectId())
      .subscribe((res) => {
        this.createSourceForm.get('name')?.setValue(res.name);
        this.createSourceForm.get('version')?.setValue(res.version)
        this.createSourceForm.get('businessOwner')?.setValue(res.businessOwners)
        this.createSourceForm.get('technicalOwner')?.setValue(res.technicalOwners)
        this.createSourceForm.get('status')?.setValue(res.status);
        this.createSourceForm.get('project')?.setValue(res.projectId)
        this.createSourceForm.get('description')?.setValue(res.description);
        this.createSourceForm.get('termAndConditionDescription')?.setValue(res.termsAndConditions);
        this.createSourceForm.get('classification')?.setValue(res.classifications);
        this.createSourceForm.get('project')?.setValue(res.projectId);
        this.createSourceForm.get('path')?.disable();
        this.createSourceForm.get('project')?.disable();


      
        this.getAllDataModels();
        this.getProjectMembersDetails(this.projectId());
        if (res.files) {
          const sourceFile: FileWithUrl[] = res.files.map((data: IFile) => {
            const file = new File(
              [new Blob()],
              data.fileName,
              {
                type: data.fileExtension,
                lastModified: new Date().getTime()
              }
            ) as FileWithUrl;
            file.attachmentUrl = data.attachmentUrl || undefined;
            file.fileId = data.fileId || undefined;
            file.serverPath = data.serverPath || undefined;
            return file;
          });
          this.selectedTermFile.set(sourceFile);
        }
        if (res.termUrls) {
          this.listOfSelectedTermsAndConditionsUrl.set(res.termUrls)
        } else {
          this.listOfSelectedTermsAndConditionsUrl.set([{
            url: '',
            name: '',
            date: new Date().toISOString().split('T')[0]
          }])
        }
        if (res.dataModels) {
          const selectedDataModels = this.listOfDataModel().filter((model) => {
            return res.dataModels.includes(model.id);
          });
          this.selectedDataModel.set(selectedDataModels);
          this.getDataModelEdit.set(res.dataModels);
        }

        if (res.dataPolicies) {
          const selectedPolicies = this.listOfDataPolicy().filter((policy) => {
            return res.dataPolicies.includes(policy.id);
          });
          this.selectedDataPolicy.set(selectedPolicies);
        }

        this.createSourceForm.get('connectionName')?.setValue(res.connection.name);
        this.createSourceForm.get('connTechnology')?.setValue(res.connection.config?.dbType);
        this.createSourceForm.get('connectionMethod')?.setValue(res.connection.config?.connectionMethod);
        this.createSourceForm.get('connectionUrlHost')?.setValue(res.connection.config?.host);
        this.createSourceForm.get('connectionPort')?.setValue(res.connection.config?.port);
        this.createSourceForm.get('connectionAPIUrl')?.setValue(res.connection.config?.apiUrl);
        this.createSourceForm.get('connectionAuthenticationCredentials')?.setValue(res.connection.config?.authenticationCredentials);
        this.createSourceForm.get('connectionSchemaSyncMode')?.setValue(res.connection.config?.schemaSyncMode);
        this.createSourceForm.get('stream')?.setValue(res.connection.type);
        this.onStreamChange({name: '', value: res.connection.type}, false);
      })
  }

  openPathModel(): void {
    this.pathSelector.open()
  }

  downloadFile(file: FileWithUrl): void {
    if (file.attachmentUrl) {
      window.open(file.attachmentUrl, '_blank');
    }
  }

  isValidUrl(urlString: string): boolean {
    if (!urlString) {
      return true;
    }
    try {
      new URL(urlString);
      return true;
    } catch (e) {
      return false;
    }
  }

  checkAllUrlValid(): boolean {
    const allUrlValid = this.listOfSelectedTermsAndConditionsUrl().every(url => this.isValidUrl(url.url));
    return allUrlValid;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.observer) {
      this.observer.disconnect();
    }
  }


  selectdCatalogEmitData(data: {catalogId:string, catalogName:string, catalogType:string}): void {
    if (!this.selectedSourceId()) {
      this.createSourceForm.get('path')?.setValue(`${data.catalogName} catalog`);
      this.catalogId.set(data.catalogId);
      this.catalogType.set(data.catalogType);
    }
   
    // const isOrganizationCatalogType = data.catalogType === 'organization catalog' ? true : false;
    // this.hasProjectCatalog.set(!isOrganizationCatalogType);
    // if (!isOrganizationCatalogType) {
    //   // this.projectId.set();
    // }

  
  }

  selectedCollectionEmitData(data: string): void {
    this.collectionId.set(data);
  } 

}
