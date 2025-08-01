import { CommonModule } from '@angular/common';
import { Component, inject, input, OnChanges, OnInit, output, signal, SimpleChanges, ViewChild } from '@angular/core';
import { ConfirmationPopupComponent } from '@app/shared/components/confirmation-popup/confirmation-popup.component';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { PaginationComponent } from '@app/shared/components/pagination/pagination.component';
import { ActionType } from '@app/shared/types/action.type.enum';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { XvuiMenuComponent, XvuiMenuItemDirective, XvuiMenuTriggerForDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalComponent, NgxSmartModalModule } from 'ngx-smart-modal';
import { ToastrService } from 'ngx-toastr';

import { getLabelColor, getStatusColor, getStatusLabel } from '@app/features/catalog/shared/utils/status.utils';
import { CardShimmerComponent } from '@app/shared/components/card-shimmer/card-shimmer.component';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { environment } from '@environments/environment';
import { ISource } from '@features/catalog/shared/model/ISource.interface';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';
import { getDataModelTypeLabel } from '../shared/data-model-data';
import { DesignStatus } from '../shared/Model/design-status.enum';

@Component({
  selector: 'xapi-data-model-list',
  standalone: true,
  imports: [
    CommonModule,
    EmptyResponseComponent,
    PaginationComponent,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    XvuiMenuItemDirective,
    NgxSmartModalModule,
    ConfirmationPopupComponent,
    CardShimmerComponent
  ],
  templateUrl: './data-model-list.component.html',
  styleUrl: './data-model-list.component.scss'
})
export class DataModelListComponent implements OnInit, OnChanges {
  public displayType = input<string>('grid');
  public projectId = input<string>('');
  public catalogId = input<string>('');
  public collectionId = input<string>('');

  public totalDataModelCount = output<number>();

  private readonly dataCatalogService = inject(DataCatalogService);
  private readonly toastr = inject(ToastrService);

  @ViewChild('deleteConfirmationModal') deleteConfirmationModal!: NgxSmartModalComponent;

  protected dataModels = signal<ISource[]>([]);
  protected EmptyResponseType = EmptyResponseType;
  protected ActionType = ActionType;
  protected isLoading = signal(false);
  protected totalRecords = signal(0);
  protected recordsPerPage = signal(8);
  protected currentPage = signal(0);
  protected selectedModel: ISource | null = null;
  protected isLoadingDelete = signal(false);
  protected isProjectCatalog = signal(false);
  protected popupTitle = signal('');
  protected readonly getStatusColor = getStatusColor;
  protected readonly getStatusLabel = getStatusLabel;
  protected readonly getLabelColor = getLabelColor;
  protected readonly DesignStatus = DesignStatus;



  ngOnInit(): void {
    setInterval(() => {
      this.observeSouceCreated();
    }, 1000);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['catalogId'] || changes['collectionId'] || changes['projectId']) {
      this.isProjectCatalog.set(this.projectId() !== '' ? true : false);
      if (this.catalogId() || this.collectionId() || this.projectId()) {
        this.getAllDataModels();
      }
    }
  }

  getAllDataModels(): void {
    this.isLoading.set(true);
   
    this.dataCatalogService.getAllSource(
      this.catalogId(),
      this.collectionId(),
      {}, // empty filter data
      this.currentPage(),
      this.recordsPerPage(),
      this.projectId(),
      'data-models'
    ).subscribe({
      next: (response: PaginatedResponse<ISource>) => {
        this.dataModels.set(response.content);
        this.totalRecords.set(response.totalElements);
        this.totalDataModelCount.emit(response.totalElements);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.getAllDataModels();
  }

  onEdit(model: ISource): void {
    sessionStorage.setItem('dataModelId', model.id);
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({ openEditDataModel: true }, targetOrigin);
  }

  onDelete(model: ISource): void {
    this.selectedModel = model;
    this.popupTitle.set(`Are you sure you want to delete ${model.name} data model?`);
    this.deleteConfirmationModal.open();
  }

  onConfirmDelete(): void {
    if (!this.selectedModel) return;
    
    this.isLoadingDelete.set(true);
    
    this.dataCatalogService.deleteDataModel(
      this.projectId(),
      this.catalogId(),
      this.collectionId(),
      this.selectedModel.id
    ).subscribe({
      next: () => {
        // this.dataModels.update(prev => prev.filter(m => m.id !== this.selectedModel?.id));
        this.toastr.success(`The data model successfully deleted.`, `Yay, Successful!`);
        this.isLoadingDelete.set(false);
        this.deleteConfirmationModal.close();
        this.selectedModel = null;
      },
      error: (error) => {
        this.toastr.error(
          `We have encountered an error while deleting the data model. Please try again.`, 
          `Uh oh! Something went wrong!`
        );
        this.isLoadingDelete.set(false);
        // Keep modal open on error so user can retry
      }
    });
  }

  onCloseDeleteModal(): void {
    this.selectedModel = null;
    this.deleteConfirmationModal.close();
  }

  observeSouceCreated(): void {
    const isSessionHasValue = sessionStorage.getItem('isDataModelReload')
    if (isSessionHasValue) {
      this.getAllDataModels();
      sessionStorage.removeItem('isDataModelReload')
    }
  }

  getModelTypeLabel(value: string): string {
    return getDataModelTypeLabel(value);
  }

  openNewTabForEditorVersion(version?: ISource): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({
      openNewTabForEditorVersion: true,
      dataModelId: version?.id,
      catalogId: this.catalogId(),
      currentDataModelId: version?.id,
      currentCatalogId: this.catalogId(),
      currentCollectionId: this.collectionId(),
      currentProjectId: this.projectId()
    }, targetOrigin);
  }
}
