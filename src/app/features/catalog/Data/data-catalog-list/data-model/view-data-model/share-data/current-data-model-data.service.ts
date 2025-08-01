import { Injectable, Signal, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ISource } from '@features/catalog/shared/model/ISource.interface';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';

@Injectable({
  providedIn: 'root'
})
export class CurrentDataModelDataService {
  private currentDataModel = signal<ISource | null>(null);
  private isLoading = signal<boolean>(false);

  constructor(private dataCatalogService: DataCatalogService) {}

  // Get the current data model as an observable
  getCurrentDataModel(): Signal<ISource | null> {
    return this.currentDataModel;
  }

  // Get loading state as an observable
  getLoadingState(): Signal<boolean> {
    return this.isLoading;
  }

  // Initialize and load data model
  loadDataModel(
    catalogId: string,
    collectionId: string,
    sourceId: string,
    isProjectCatalog: boolean,
    projectId: string
  ): void {
    this.isLoading.set(true);
    this.dataCatalogService
      .getSourceDataById(catalogId, collectionId, sourceId, isProjectCatalog, projectId, 'data-models')
      .subscribe({
        next: (dataModel: ISource) => {
          this.currentDataModel.set(dataModel);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.currentDataModel.set(null);
          this.isLoading.set(false);
        }
      });
  }

  // Update current data model
  updateCurrentDataModel(dataModel: ISource): void {
    this.currentDataModel.set(dataModel);
  }

  // Clear current data model
  clearCurrentDataModel(): void {
    this.currentDataModel.set(null);
  }
}
