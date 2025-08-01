import { Component, computed, effect, EventEmitter, inject, input, Input, OnChanges, OnInit, Output, signal, Signal, SimpleChanges } from '@angular/core';
import { DbManagementFlowComponent, EDatabaseAction, ETableColumnKey, ETableColumnType, ETableRelationType, IDatabaseAction, IDatabaseStorage, ITableStorageModel } from '@x-venture/xv-ui-kit';
import { NgxSmartModalComponent } from 'ngx-smart-modal';
import { RelationshipService } from '../../service/relationship.service';
import { ToastrService } from 'ngx-toastr';
import { IDataTable } from '../../model/dataElement.interface';
import { DataSetService } from '../../service/dataSet.service';
import { forkJoin, map, switchMap } from 'rxjs';
import { DataElementService } from '../../service/dataElement.service';

@Component({
  selector: 'xapi-view-relationship',
  standalone: true,
  imports: [DbManagementFlowComponent ],
  templateUrl: './view-relationship.component.html',
  styleUrl: './view-relationship.component.scss'
})
export class ViewRelationshipComponent implements OnInit, OnChanges {
  @Input() popupModel!: NgxSmartModalComponent;
  @Input() projectId!: string;
  @Input() catalogueId!: string;
  @Input() collectionId!: string;
  @Input() dataModelId!: string;

  @Output() updateRequest = new EventEmitter<{ id: string; newValue: Partial<IDataTable> }>();

  public availableDatasets = signal<IDataTable[]>([]);
  private readonly colors = ['#7847FF','#5CC277', '#FF5A1F', '#E4503A', '#479DFF', '#484E5C', '#479DFF', '#F9AB01', '#5CC277', '#F9AB01'];
  private readonly assignedColors = new Map<string, string>();
  private readonly usedColors = new Set<string>();   


  currentDatasets: Signal<ITableStorageModel[]> = computed(() => this.availableDatasets().map((item) => {
    return {
      id: item.id,
      name: item.name,
      position: item.position || this.getRandomPosition(),
      columns: item.dataFields.map((field) => {
        return {
          id: field.id, 
          name: field.name,
          type: ETableColumnType.INT,
        }
      }),
      headerColor: this.getRandomColor(item.id),
     
    }
  }));

  private getRandomColor(identifier: string): string {
    // Return already assigned color
    if (this.assignedColors.has(identifier)) {
      return this.assignedColors.get(identifier)!;
    }
  
    // Get list of unused colors
    const availableColors = this.colors.filter(c => !this.usedColors.has(c));
  
    // Fallback: if all colors are used, return default or reuse
    if (availableColors.length === 0) {
      return '#CCCCCC'; // or reuse logic
    }
  
    // Randomly pick one from available colors
    const index = Math.floor(Math.random() * availableColors.length);
    const selectedColor = availableColors[index];
  
    // Assign and track
    this.usedColors.add(selectedColor);
    this.assignedColors.set(identifier, selectedColor);
  
    return selectedColor;
  } 

  private relationshipService = inject(RelationshipService);
  private datasetService = inject(DataSetService);
  private dataElementService = inject(DataElementService);
  private toastService = inject(ToastrService);

  constructor() {
    effect(() => {
      const datasets = this.currentDatasets();
      if (datasets.length > 0) {
        this.databaseStorage = {
          ...this.databaseStorage,
          tables: [...datasets]
        };
      }
    }, { allowSignalWrites: true });
  }

  public databaseStorage: IDatabaseStorage = {
    tables: [],
    connections: [],
    groups: []
  }; 

  private getRandomPosition() {
    const x = Math.floor(Math.random() * 11 - 5) * 100;
    const y = Math.floor(Math.random() * 7 - 3) * 100;
    return { x, y };
  }

  private convertPositionToPoint(position: number | undefined): { x: number; y: number } {
    if (position === undefined || position === null) {
      return this.getRandomPosition();
    }
    const baseX = (position % 10) * 150;
    const baseY = Math.floor(position / 10) * 150; 
    return { x: baseX, y: baseY };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId'] || changes['catalogueId'] || changes['collectionId'] || changes['dataModelId']) {
      if (this.projectId && this.catalogueId && this.collectionId) {
        this.loadRelationships();
        this.getAllDatasets();
      }
    }
  }

  private loadRelationships(): void {
    const dataModelVersionId = sessionStorage.getItem('dataModelVersion') || '';
    this.relationshipService.getAllRelationship(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId).subscribe((res) => {
      const connections = res.map((item: any) => {
        return {
          id: item.id,
          from: item.sourceDataset,
          to: item.targetDataset,
          type: this.convertFromCardinality(item.cardinality),
          description: item.description
        }
      });
      this.databaseStorage = {
        ...this.databaseStorage,
        connections: [ ...connections]
      };
    });
  }

  ngOnInit(): void {
    
  }

  onDatabaseAction(databaseAction: IDatabaseAction): void {
    if (databaseAction.action ===  EDatabaseAction.CONNECTION_CREATED) {
      this.createConnection(databaseAction.data);
    } else if (databaseAction.action === EDatabaseAction.CONNECTION_REMOVED) {
      this.deleteConnection(databaseAction.id);
    } else if (databaseAction.action === EDatabaseAction.CONNECTION_DESCRIPTION_CHANGED || databaseAction.action === EDatabaseAction.CONNECTION_TYPE_CHANGED) {
      this.updateConnection(databaseAction.id, databaseAction.data);
    } else if (databaseAction.action === EDatabaseAction.TABLE_MOVED) {
      this.updateDataset(databaseAction.id, databaseAction.data);
    }
  }

  onDatabaseStorageChange(databaseStorage: IDatabaseStorage): void {
  }


  createConnection(data: any): void {
    const body =  [{
        sourceDataset: data.outputId,
        targetDataset: data.inputId,
        description: '',
        cardinality: 'ONE_TO_ONE'
      }]

    const dataModelVersionId = sessionStorage.getItem('dataModelVersion') || '';
    this.relationshipService.createRelationship(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId, body )
    .subscribe((res) => {
      this.loadRelationships();
      this.toastService.success('The connection successfully created', 'Yay, Successful!');
    }, error => {
      this.toastService.error('We have encountered an error while creating connection. Please try again.', 'Uh oh, Something went wrong.');
    });
  }

  deleteConnection(connectionId: string): void {
    const dataModelVersionId = sessionStorage.getItem('dataModelVersion') || '';
    this.relationshipService.deleteRelationship(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId, connectionId)
    .subscribe((res) => {
        this.toastService.success('The connection successfully deleted', 'Yay, Successful!');
      }, error => {
        this.toastService.error('We have encountered an error while deleting connection. Please try again.', 'Uh oh, Something went wrong.');
    });
  }

  updateConnection(connectionId: string, data: any): void {

    const updateConnection  = this.databaseStorage.connections.find((item: any) => item.id === connectionId);
    const dataModelVersionId = sessionStorage.getItem('dataModelVersion') || '';
    

    const body: any = {
      sourceDataset: updateConnection?.from,
      targetDataset: updateConnection?.to,
    
    }

    if (data.description) {
      body.description = data.description;
    } else {
      body.description = updateConnection?.description;
    }
    if (data.type) {
      body.cardinality = this.convertToCardinality(data.type);
    } else {
      body.cardinality = this.convertToCardinality(updateConnection?.type || '');
    }
    this.relationshipService.updateRelationship(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId, connectionId, body)
    .subscribe((res) => {
        this.toastService.success('The connection successfully updated', 'Yay, Successful!');
      }, error => {
        this.toastService.error('We have encountered an error while updating connection. Please try again.', 'Uh oh, Something went wrong.');
      });
  }

  updateDataset(datasetId: string, data: any): void {
    const dataset = this.availableDatasets().find((item) => item.id === datasetId);
    const dataModelId = sessionStorage.getItem('dataModelVersion') || '';
    const body = {
      name: dataset?.name,
      type: dataset?.type,
      position: data.position
    }
    this.datasetService.editDataSet(this.projectId, this.catalogueId, this.collectionId, dataModelId, datasetId, dataset?.etag || 0, body )
    .subscribe();
  }



  getAllDatasets(): void {
    const dataModelVersionId = sessionStorage.getItem('dataModelVersion') || '';
    this.datasetService.getAllDataSets(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId)
      .pipe(
        switchMap((datasets: any[]) => {
          const datasetObservables = datasets.map((dataset: any) => 
            this.dataElementService.getElements(this.projectId, this.catalogueId, this.collectionId, dataModelVersionId, dataset.id)
              .pipe(
                map((elements: any) => ({
                  ...dataset,
                  dataFields: elements
                } as IDataTable))
              )
          );
          return forkJoin(datasetObservables);
        })
      )
      .subscribe({
        next: (dataItems: IDataTable[]) => {
          this.availableDatasets.set(dataItems);
        }
      });
  }

  onCancel(): void {
    this.popupModel.close();
  }

  
  convertToCardinality(type: string): string {
    if (type === '1:1') {
      return 'ONE_TO_ONE';
    } else if (type === '1:N') {
      return 'ONE_TO_MANY';
    } else if (type === 'N:1') {
      return 'MANY_TO_ONE';
    } else if (type === 'N:N') {
      return 'MANY_TO_MANY';
    }
    return 'MANY_TO_ONE';
  }

  convertFromCardinality(cardinality: string): string {
    if (cardinality === 'ONE_TO_ONE') {
      return '1:1';
    } else if (cardinality === 'ONE_TO_MANY') {
      return '1:N';
    } else if (cardinality === 'MANY_TO_ONE') {
      return 'N:1';
    } else if (cardinality === 'MANY_TO_MANY') {
      return 'N:N';
    }
    return 'N:1';
  }

}
