import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, effect, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ISource } from '@app/features/catalog/shared/model/ISource.interface';
import { Project } from '@app/features/project/models/project-details.interface';
import { environment } from '@environments/environment';
import { SourceSystem } from '@features/catalog/shared/model/ICatalog.interface';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';
import { Tag } from '@features/organization/classification/models/tag.interface';
import { ClassificationService } from '@features/organization/classification/service/classification.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { AllProjectList } from '@project/store/allProjectList';
import { XvuiButtonDirective, XvuiInputComponent, XvuiLabelDirective, XvuiTextAreaComponent } from '@x-venture/xv-ui-kit';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MODEL_TYPES, TAG_OPTIONS } from '../shared/data-model-data';

interface FormValues {
  name: string | null;
  version: string | null;
  modelType: string | null;
  project: string | null;
  path: string | null;
  tags: string[] | null;
  sourceSystems: string[] | null;
  description: string | null;
  businessOwner: string[] | null;
  technicalOwner: string[] | null;
  [key: string]: string | string[] | null;
}

@Component({
  selector: 'xapi-create-data-model',
  standalone: true,
  imports: [
    NgSelectModule, XvuiInputComponent, XvuiLabelDirective,
    XvuiButtonDirective, ReactiveFormsModule,
    CommonModule, XvuiTextAreaComponent],
  templateUrl: './create-data-model.component.html',
  styleUrl: './create-data-model.component.scss'
})
export class CreateDataModelComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('formContainer') formContainer!: ElementRef;
  private allProjectDataService = inject(AllProjectList);
  private dataCatalogService = inject(DataCatalogService);
  private classificationService = inject(ClassificationService);
  private toasterService = inject(ToastrService);

  public projectId = signal('');
  public relatedProjectId = signal('');
  public catalogId = signal('');
  public collectionId = signal('');
  public selectedDataModelId = signal('');
  public currentOrganizationName = signal('');
  public isLoadingSourceSystems = signal(false);
  public etag = signal('');

  modelTypes = MODEL_TYPES;
  statusOptions = [ 'Draft', 'Published' ];
  sourceSystems: SourceSystem[] = [];
  tagOptions = TAG_OPTIONS;

  listOfProject = this.allProjectDataService.getAllProjectList();
  isLoadAllProject = this.allProjectDataService.getIsAllProjectLoading();

  isNameDuplicate = true;
  isNameDuplicateChecking = false;
  isCreateLoading = false;

  createDataModelForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9 _-]+$/)]),
    version: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[a-zA-Z0-9._:-]+$/)
    ]),
    modelType: new FormControl('', [Validators.required]),
   
    project: new FormControl('', [Validators.required]),
    path: new FormControl(''),
    tags: new FormControl<string[]>([]),
    sourceSystems: new FormControl<string[]>([]),
    description: new FormControl('', [Validators.maxLength(256)]),
    businessOwner: new FormControl<string[]>([]),
    technicalOwner: new FormControl<string[]>([]),
    createdBy: new FormControl(''),
    createdDate: new FormControl(''),
  });

  tagsOptions: Tag[] = [];

  private heightObserver: MutationObserver | null = null;
  protected activeTooltip: string | null = null;
  private initialFormValues: FormValues | null = null;
  protected hasFormChanges = signal(false);

  constructor(){
    effect(() => {
      if (this.selectedDataModelId() || this.listOfProject()) {
        const currentProjectId = this.createDataModelForm.get('project')?.value;
        const selectedProject = this.listOfProject().find((project: Project) => project.id === currentProjectId);
        if (selectedProject) {
          if (this.projectId()) {
            this.createDataModelForm.get('path')?.setValue(`${selectedProject.name} catalog`);
          } else {
            this.createDataModelForm.get('path')?.setValue(`${this.currentOrganizationName()} catalog`);
          }
          this.initialFormValues = { ...this.createDataModelForm.value } as FormValues;
          this.hasFormChanges.set(false);
        }
      }
    }, { allowSignalWrites: true });

    effect(() => {
      if (this.listOfProject()) {
        const projectId = this.projectId() || this.relatedProjectId();
        if (this.projectId()) {
          this.getSourceSystems(this.projectId());
        }
        
        if (projectId) {
          this.createDataModelForm.get('project')?.setValue(projectId);
          this.createDataModelForm.get('project')?.disable();
          
          if (this.relatedProjectId()) {
            this.createDataModelForm.get('project')?.enable();
          }
        } else {
          this.createDataModelForm.get('project')?.setValue('');
          this.createDataModelForm.get('project')?.enable();
        }
        this.initialFormValues = { ...this.createDataModelForm.value } as FormValues;
        this.hasFormChanges.set(false);
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    this.allProjectDataService.getAllProjectData();
    this.getAllTags();
  
    window.addEventListener('message', this.messageHandler);

    // Check for edit mode - similar to create source component
    const selectedDataModelIdFromSession = sessionStorage.getItem('dataModelId');
    if (selectedDataModelIdFromSession) {
      setTimeout(() => {
        this.selectedDataModelId.set(selectedDataModelIdFromSession);
        sessionStorage.removeItem('dataModelId');
        this.getDataForSpecificComponent();
      }, 500);
    } else {
      this.createDataModelForm.get('modelType')?.setValue('LOGICAL');
    }

    // Subscribe to form changes
    this.createDataModelForm.valueChanges.subscribe(() => {
      if (this.selectedDataModelId()) {
        this.checkFormChanges();
      }
    });
  }

  ngAfterViewInit(): void {
    this.createDataModelForm.get('name')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe(value => {
        if (!value) {
          this.isNameDuplicate = true;
          return;
        }
        this.isNameDuplicateChecking = true;
        const isProjectCatalog = this.projectId() ? true : false;
        this.dataCatalogService.isSourceOrDataModelExist(value, isProjectCatalog, 'DATA_MODEL', this.projectId())
          .subscribe(data => {
            this.isNameDuplicateChecking = false;
            // If editing, allow the name to be the same as the current data model
            if (!this.selectedDataModelId()) {
              this.isNameDuplicate = data.available;
            } else {
              this.isNameDuplicate = true;
            }
          }, () => {
            this.isNameDuplicateChecking = false;
            this.isNameDuplicate = true;
          });
      });

    // Setup continuous height monitoring
    this.setupHeightObserver();

    // Monitor form value changes for height updates
    this.createDataModelForm.valueChanges.subscribe(() => {
      this.measureTotalHeight();
    });
  }

  private setupHeightObserver(): void {
    const containerElement = document.querySelector('.create-source-container');
    const footerElement = document.querySelector('.create-source-footer');

    if (containerElement && footerElement) {
      this.heightObserver = new MutationObserver(() => {
        this.measureTotalHeight();
      });

      // Observe both container and footer for any changes
      this.heightObserver.observe(containerElement, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });

      this.heightObserver.observe(footerElement, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });

      // Initial measurement
      this.measureTotalHeight();
    }
  }

  private measureTotalHeight(): void {
    const containerElement = document.querySelector('.create-source-container');
    const footerElement = document.querySelector('.create-source-footer');
    
    if (containerElement && footerElement) {
      const totalHeight = containerElement.getBoundingClientRect().height + footerElement.getBoundingClientRect().height;
      
      // You can also emit this height to parent component if needed
      // window?.parent?.postMessage({ type: 'heightUpdate', height: totalHeight }, environment.legacyBaseUrl);
    }
  }

  ngOnDestroy(): void {
    // Cleanup observer when component is destroyed
    if (this.heightObserver) {
      this.heightObserver.disconnect();
      this.heightObserver = null;
    }
  }

  onProjectChange(event: { id: string; name: string }): void {
    if (event?.id) {
      this.getSourceSystems(event.id);
      if (this.projectId()) {
        this.createDataModelForm.get('path')?.setValue(`${event.name} catalog`);
      }
    }
  }

  cancelCreateDataModel(): void {
    this.relatedProjectId.set('');
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({cancelCreateDataModel: true}, targetOrigin);
  }

  successDataModelCreation(): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({successCreateDataModel: true}, targetOrigin);
  }

  successDataModelEdit(): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({successEditDataModel: true}, targetOrigin);
  }

  createDataModel(): void {
    if (this.createDataModelForm.invalid || this.isNameDuplicateChecking || !this.isNameDuplicate) return;
    this.isCreateLoading = true;

    const formData = this.createDataModelForm.value;

    const dataModelData = {
      name: formData.name,
      version: formData.version,
      modelType: formData.modelType?.toUpperCase(),
      path: formData.path,
      tags: formData.tags,
      description: formData.description,
      businessOwner: formData.businessOwner,
      technicalOwner: formData.technicalOwner,
      referenceType: "DATA_MODEL",
      linkedSources: formData.sourceSystems || [],
      relatedProject: formData.project,
    };

    if (this.selectedDataModelId()) {
      // Update existing data model
      const isProjectCatalog = this.projectId() ? true : false;
      this.dataCatalogService.updateSource(
        this.catalogId(), 
        this.collectionId(), 
        this.selectedDataModelId(), 
        isProjectCatalog, 
        dataModelData, 
        this.projectId(),
        'data-models',
        this.etag()
      )
        .subscribe({
          next: () => {
            this.toasterService.success('The data model successfully updated', 'Yay, Successful!');
            this.isCreateLoading = false;
            sessionStorage.setItem('isDataModelReload', 'yes');
            this.successDataModelEdit();
            this.hasFormChanges.set(false);
          },
          error: () => {
            this.toasterService.error(
              'We have encountered an error while updating the data model.', 
              'Uh oh, Something went wrong.');
            this.isCreateLoading = false;
          }
        });
    } else {
      // Create new data model
      const isProjectCatalog = this.projectId() ? true : false;
      this.dataCatalogService.createSource(this.projectId(), this.catalogId(), this.collectionId(), isProjectCatalog, dataModelData, 'data-models')
        .subscribe({
          next: () => {
            this.toasterService.success('The data model successfully created', 'Yay, Successful!');
            this.isCreateLoading = false;
            sessionStorage.setItem('isDataModelReload', 'yes');
            this.successDataModelCreation();
          },
          error: () => {
            this.toasterService.error(
              'We have encountered an error while creating the data model.', 
              'Uh oh, Something went wrong.');
            this.isCreateLoading = false;
          }
        });
    }
  }

  getDataForSpecificComponent(): void {
    if (!this.selectedDataModelId() || !this.catalogId() || !this.collectionId()) {
      return;
    }

    const isProjectCatalog = this.projectId() ? true : false;
    this.dataCatalogService.getSourceDataById(
      this.catalogId(), this.collectionId(), 
      this.selectedDataModelId(), 
      isProjectCatalog, 
      this.projectId(), 
      'data-models'
    )
      .subscribe({
        next: (res: ISource) => {
          // Populate form with existing data
          this.createDataModelForm.get('name')?.setValue(res.name);
          this.createDataModelForm.get('version')?.setValue(res.version);
          this.createDataModelForm.get('modelType')?.setValue(res.modelType);
          this.createDataModelForm.get('description')?.setValue(res.description || '');
          this.createDataModelForm.get('businessOwner')?.setValue(res.businessOwners || []);
          this.createDataModelForm.get('technicalOwner')?.setValue(res.technicalOwners || []);
          this.createDataModelForm.get('tags')?.setValue(res.tags || []);
          this.etag.set(res.etags);
          
          if (res.projectId) {
            this.relatedProjectId.set(res.projectId);
            this.getSourceSystems(res.projectId);
            if (res.linkedSources && res.linkedSources.length > 0) {
              setTimeout(() => {
                this.createDataModelForm.get('sourceSystems')?.setValue(res.linkedSources);
              }, 100);
            }
          }

          // Store initial values after a delay to ensure all values are set
          setTimeout(() => {
            this.initialFormValues = { ...this.createDataModelForm.value } as FormValues;
            this.hasFormChanges.set(false);
          }, 100);
        },
        error: () => {
          this.toasterService.error('Error loading data model data', 'Load Failed');
        }
      });
  }

  getAllTags(): void {
    this.classificationService.getAllTags().subscribe({
      next: (tags: Tag[]) => {
        this.tagsOptions = tags;
      },
      error: () => {
        this.toasterService.error(
          'We have encountered an error while fetching tags. Please try again.', 
          'Uh oh, Something went wrong.');
      }
    });
  }

  private getSourceSystems(projectId: string): void {
    this.isLoadingSourceSystems.set(true);
    this.sourceSystems = [];
    this.dataCatalogService.getSourceSystems(projectId)
      .subscribe({
        next: (response) => {
          this.sourceSystems = response;
          const currentSelection = this.createDataModelForm.get('sourceSystems')?.value || [];
          if (currentSelection.length > 0) {
            const validSelection = currentSelection.filter((id: string) => 
              this.sourceSystems.some(system => system.sourceVersionId === id)
            );
            if (validSelection.length !== currentSelection.length) {
              this.createDataModelForm.get('sourceSystems')?.setValue(validSelection);
            }
          }
          this.isLoadingSourceSystems.set(false);
        },
        error: () => {
          console.error('Failed to fetch source types. Please try again.');
          this.isLoadingSourceSystems.set(false);
        }
      });
  }

  readonly messageHandler = (event: MessageEvent) => {
    if (event.origin === environment.legacyBaseUrl) {
      if (event.data.projectId) {
        this.projectId.set(event.data.projectId);
      }else{
        this.createDataModelForm.get('path')?.setValue(`${event.data.currentOrganizationName} catalog`);    
        this.createDataModelForm.get('path')?.disable();
      }
      if (event.data.catalogueId) {
        this.catalogId.set(event.data.catalogueId);
      }
      if (event.data.collectionId) {
        this.collectionId.set(event.data.collectionId);
      } 
      if (event.data.currentOrganizationName) {
        this.currentOrganizationName.set(event.data.currentOrganizationName);
      }
    }
  };

  protected showTooltip(event: MouseEvent, tooltip: string): void {
    event.stopPropagation();
    this.activeTooltip = tooltip;
    
    const iconElement = event.target as HTMLElement;
    const rect = iconElement.getBoundingClientRect();
    
    setTimeout(() => {
      const tooltipElement = document.querySelector('.model-type-tooltip') as HTMLElement;
      if (tooltipElement) {
        let top = rect.top - tooltipElement.offsetHeight - 8;
        let left = rect.left - tooltipElement.offsetWidth + 32; // 32px accounts for arrow position

        if (top < 0) {
          top = rect.bottom + 8; // Show below if not enough space above
        }
        if (left < 8) {
          left = 8; // Keep minimum margin from left edge
        } else if (left + tooltipElement.offsetWidth > window.innerWidth - 8) {
          left = window.innerWidth - tooltipElement.offsetWidth - 8; // Keep minimum margin from right edge
        }

        tooltipElement.style.top = `${top}px`;
        tooltipElement.style.left = `${left}px`;
      }
    });
  }

  protected hideTooltip(): void {
    this.activeTooltip = null;
  }

  get isTagsSelected(): boolean {
    return (this.createDataModelForm.get('tags')?.value?.length || 0) > 0;
  }

  private checkFormChanges(): void {
    if (!this.initialFormValues) {
      return;
    }

    const currentValues = this.createDataModelForm.value as FormValues;
    const hasChanges = Object.keys(this.initialFormValues).some(key => {
      const initialValue = this.initialFormValues?.[key];
      const currentValue = currentValues[key];

      // Special handling for arrays
      if (Array.isArray(initialValue)) {
        const initialArray = [...(initialValue || [])].sort();
        const currentArray = [...(currentValue as string[] || [])].sort();
        return JSON.stringify(initialArray) !== JSON.stringify(currentArray);
      }
      return initialValue !== currentValue;
    });

    this.hasFormChanges.set(hasChanges);
  }
}
