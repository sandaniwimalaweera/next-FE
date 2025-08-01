import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DisplyType } from '@app/shared/types/data-view';
import { 
  XvuiButtonDirective, 
  XvuiIconButtonComponent, 
  XvuiMenuComponent, 
  XvuiMenuTriggerForDirective 
} from '@x-venture/xv-ui-kit';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs';
import { SchemaService } from '../../service/schema.service';
import { DataSetFilter } from '../../model/dataSet.interface';

@Component({
  selector: 'xapi-data-set-filters',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiIconButtonComponent,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
  ],
  templateUrl: './data-set-filters.component.html',
  styleUrl: './data-set-filters.component.scss'
})
export class DataSetFiltersComponent implements OnChanges {
  @Input() projectId: string = '';
  @Input() catalogueId: string = '';
  @Input() collectionId: string = '';
  @Input() dataModelId: string = '';
  @Input() displayType: DisplyType = DisplyType.Grid;
  public displayTypeChange = output<DisplyType>();
  public searchChange = output<string>();
  public filtersChange = output<DataSetFilter>();

  protected isLoadingSchemas: boolean = false;
  protected schemaOptions: any[] = [];
  protected isLoadingTypes: boolean = false;
  protected typeOptions: string[] = ['Table', 'File', 'Stream'];
  protected searchControl = new FormControl<string>('');
  protected selectedSchema: string = '';
  protected currentFilters: DataSetFilter = {};
  protected readonly DisplayTypeEnum = DisplyType;

  private readonly schemaService = inject(SchemaService);

  ngOnChanges(changes: SimpleChanges): void {
    if (this.projectId && this.catalogueId && this.collectionId && this.dataModelId) {
      this.loadSchemas();
    }
  }

  ngAfterViewInit(): void {
    this.searchControl.valueChanges
      .pipe(
        distinctUntilChanged(), 
        debounceTime(500)
      )
      .subscribe(value => {
        this.searchChange.emit(value || '');
      });
  }

  protected loadSchemas(): void {
    this.isLoadingSchemas = true;
    this.schemaService.getAllSchemas(
      this.projectId,
      this.catalogueId,
      this.collectionId,
      this.dataModelId
    )
    .pipe(finalize(() => this.isLoadingSchemas = false))
    .subscribe({
      next: (schemas) => {
        this.schemaOptions = schemas;
      },
      error: (error) => {
        console.error('Error loading schemas:', error);
        this.schemaOptions = [];
      }
    });
  }

  protected onChangeTypeFilter(option: string): void {
    this.currentFilters.dataSetTypes = [option];
    this.filtersChange.emit(this.currentFilters);
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }

  protected setDisplayType(type: DisplyType): void {
    this.displayTypeChange.emit(type);
  }

  protected hasActiveFilters(): boolean {
    return !!(this.currentFilters.dataSetTypes?.length);
  }

  protected clearAllFilters(): void {
    this.currentFilters = {};
    this.filtersChange.emit(this.currentFilters);
  }
}
