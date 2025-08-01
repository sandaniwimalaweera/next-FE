import { Component, inject, Input, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  XvuiButtonDirective, 
  XvuiDialogComponent, 
  XvuiDialogContentComponent, 
  XvuiDialogContentDirective, 
  XvuiDialogTriggerDirective, 
  XvuiIconButtonComponent 
} from '@x-venture/xv-ui-kit';
import { SendEventToLegacyService } from '@app/shared/services/sendEventToLegacy.service';
import { CreateDataSetComponent } from '../../dataSet/create-data-set/create-data-set.component';

export type SidebarItem = 'overview' | 'schemas' | 'datasets' | 'model-details';

export interface Dataset {
  id: string;
  name: string;
  schemaName?: string; // Optional - if null/undefined, goes to "No Schema Assign"
  icon?: string; // Optional icon for the dataset
}

export interface SchemaGroup {
  schemaName: string;
  datasets: Dataset[];
  isExpanded: boolean;
}

@Component({
  selector: 'xapi-sidebar-data-editor',
  standalone: true,
  imports: [
    CommonModule, 
    XvuiButtonDirective, 
    XvuiDialogComponent,
    XvuiDialogContentComponent,
    XvuiDialogContentDirective,
    XvuiDialogTriggerDirective,
    XvuiIconButtonComponent,
    CreateDataSetComponent
  ],
  templateUrl: './sidebar-data-editor.component.html',
  styleUrl: './sidebar-data-editor.component.scss'
})
export class SidebarDataEditorComponent implements OnInit, OnChanges {
  @Input() projectId: string = '';
  @Input() catalogId: string = '';
  @Input() collectionId: string = '';
  @Input() dataModelId: string = '';
  @Input() dataModelVersionId: string = '';
  @Input() selectedItem: SidebarItem = 'overview';
  @Input() datasets: Dataset[] = [
    // Sample data - replace with real data from your service
    { id: '1', name: 'Customer_profile', schemaName: 'Customer Schema' },
    { id: '2', name: 'Transactions', schemaName: 'Customer Schema' },
    { id: '3', name: 'Order details', schemaName: 'Orders Schema' },
    { id: '4', name: 'Order history', schemaName: 'Orders Schema' },
    { id: '5', name: 'Legacy details' }, // No schema - goes to "No Schema Assign"
    { id: '6', name: 'TempData' }, // No schema - goes to "No Schema Assign"
    { id: '7', name: 'Rejections' } // No schema - goes to "No Schema Assign"
  ];

  // Expansion states for collapsible sections
  isDatasetsExpanded: boolean = true;
  
  // Dynamic schema groups
  schemaGroups: SchemaGroup[] = [];
  noSchemaDatasets: Dataset[] = [];
  isNoSchemaExpanded: boolean = true;

  private sendEventToLegacyService = inject(SendEventToLegacyService);

  ngOnInit(): void {
    this.categorizeDatasets();
    // Uncomment this when you want to fetch real data
    // this.loadDatasets();
  }

  ngOnChanges(): void {
    this.categorizeDatasets();
  }

  // Uncomment and modify this method to fetch real datasets
  // private async loadDatasets(): void {
  //   try {
  //     // Replace with your actual service call
  //     // const response = await this.dataService.getDatasets(this.dataModelVersionId);
  //     // this.datasets = response.datasets;
  //     // this.categorizeDatasets();
  //   } catch (error) {
  //     console.error('Error loading datasets:', error);
  //   }
  // }

  private categorizeDatasets(): void {
    // Reset groups
    this.schemaGroups = [];
    this.noSchemaDatasets = [];

    // Group datasets by schema
    const schemaMap = new Map<string, Dataset[]>();

    this.datasets.forEach(dataset => {
      if (dataset.schemaName) {
        if (!schemaMap.has(dataset.schemaName)) {
          schemaMap.set(dataset.schemaName, []);
        }
        schemaMap.get(dataset.schemaName)!.push(dataset);
      } else {
        this.noSchemaDatasets.push(dataset);
      }
    });

    // Convert map to schema groups
    schemaMap.forEach((datasets, schemaName) => {
      this.schemaGroups.push({
        schemaName,
        datasets,
        isExpanded: true // Default to expanded
      });
    });
  }

  onSchemaClick(): void {
    this.sendEventToLegacyService.sendEventToLegacy({
      schemaSelected: true,
      projectId: this.projectId,
      catalogId: this.catalogId,
      collectionId: this.collectionId,
      modelVersionId: '687638fdd14e4e13b86640cd'
    });
  }

  onDatasetClick(): void {
    console.log(this.dataModelVersionId)
    this.sendEventToLegacyService.sendEventToLegacy({
      dataSetSelected: true,
      projectId: this.projectId,
      catalogId: this.catalogId,
      collectionId: this.collectionId,
      modelVersionId: this.dataModelVersionId
    });
  }


  onItemSelect(item: SidebarItem): void {
    // this.selectedItem = item;
  }

  toggleDatasetsExpanded(): void {
    this.isDatasetsExpanded = !this.isDatasetsExpanded;
  }

  toggleSchemaExpanded(schemaName: string): void {
    const schemaGroup = this.schemaGroups.find(group => group.schemaName === schemaName);
    if (schemaGroup) {
      schemaGroup.isExpanded = !schemaGroup.isExpanded;
    }
  }

  toggleNoSchemaExpanded(): void {
    this.isNoSchemaExpanded = !this.isNoSchemaExpanded;
  }

  getDatasetIcon(): string {
    return 'assets/images/icons/common/Dataset.svg';
  }
}
