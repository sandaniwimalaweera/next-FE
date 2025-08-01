import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, SimpleChanges, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { NgxSmartModalComponent, NgxSmartModalModule } from 'ngx-smart-modal';
import { finalize, map, mergeMap, of, tap } from 'rxjs';
import { 
  XvuiDialogComponent, 
  XvuiDialogContentComponent, 
  XvuiDialogContentDirective, 
  XvuiDialogService, 
  XvuiDialogTriggerDirective 
} from '@x-venture/xv-ui-kit';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { DisplyType } from '@app/shared/types/data-view';
import { convertToMillis } from '@app/shared/utils/daysDifference';
import { BreadcrumbComponent } from '@app/shared/components/breadcrumb/breadcrumb.component';
import { CardShimmerComponent } from '@app/shared/components/card-shimmer/card-shimmer.component';
import { TableShimmerComponent } from '@app/shared/components/table-shimmer/table-shimmer.component';
import { PaginationComponent } from '@app/shared/components/pagination/pagination.component';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { DataSetTableComponent } from '../data-set-table/data-set-table.component';
import { DataSetFiltersComponent } from '../data-set-filters/data-set-filters.component';
import { CreateDataSetComponent } from '../create-data-set/create-data-set.component';
import { ViewRelationshipComponent } from '../../Relationship/view-relationship/view-relationship.component';
import { DataSet, DataSetFilter } from '../../model/dataSet.interface';
import { UserService } from '@app/shared/services/public-service/user.service';
import { DataSetService } from '../../service/dataSet.service';

@Component({
  selector: 'xapi-data-set-list',
  standalone: true,
  imports: [
    CommonModule,
    XvuiDialogComponent,
    XvuiDialogContentComponent,
    XvuiDialogContentDirective,
    XvuiDialogTriggerDirective,
    BreadcrumbComponent,
    DataSetFiltersComponent,
    CardShimmerComponent,
    TableShimmerComponent,
    DataSetTableComponent,
    EmptyResponseComponent,
    PaginationComponent,
    CreateDataSetComponent,
    ViewRelationshipComponent,
    NgxSmartModalModule
  ],
  templateUrl: './data-set-list.component.html',
  styleUrl: './data-set-list.component.scss'
})
export class DataSetListComponent implements OnChanges {
  @ViewChild('editDataSet') editDataSet!: XvuiDialogService;
  @ViewChild('relationModal') relationModal!: NgxSmartModalComponent;

  private readonly _vcr = inject(ViewContainerRef);
  private _contentTemplate: TemplateRef<unknown> | undefined;

  @Input() projectId: string = '';
  @Input() catalogueId: string = '';
  @Input() collectionId: string = '';
  @Input() dataModelId: string = '';
  @Input() hasPermissionToAction: boolean = false;

  public isLoadingDataSets: boolean = false;
  public displayType: DisplyType = DisplyType.Table;
  public searchText: string = '';
  public currentFilters: DataSetFilter = {};
  public dataSetList: DataSet[] = [];
  public currentPage: number = 0;
  public totalRecords: number = 0;
  public recordsPerPage: number = 10;
  public selectedDataSet: DataSet | null = null;
  protected readonly DisplayTypeEnum = DisplyType;

  private readonly userService = inject(UserService);
  private readonly dataSetService = inject(DataSetService);
  private readonly toastr = inject(ToastrService);

  ngOnChanges(changes: SimpleChanges): void {
    this.currentPage = 0;
    if (this.projectId && this.catalogueId && this.collectionId && this.dataModelId) {
      this.loadDataSets();
    }
  }

  protected onSearchChange(searchText: string): void {
    this.searchText = searchText;
    this.currentPage = 0;
    this.loadDataSets();
  }
    
  protected onDisplayTypeToggle(displayType: DisplyType): void {
    this.displayType = displayType;
  }

  protected onFiltersChange(filters: DataSetFilter): void {
    this.currentFilters = filters;
    this.currentPage = 0;
    this.loadDataSets();
  }

  private loadDataSets(): void {
    this.isLoadingDataSets = true;
    this.dataSetService.filterAndGetAllDataSets(
      this.projectId,
      this.catalogueId,
      this.collectionId,
      this.dataModelId,
      this.currentPage,
      {...this.currentFilters, "searchTerm": this.searchText},
    )
    .pipe(
      mergeMap((response: PaginatedResponse<DataSet>) => {
        const dataSetList = response.content;
        const memberIds: { platformUserId: string }[] = [];
        const userIdSet = new Set<string>();
        const defaultAvatar = 'assets/images/users/user.svg';
  
        dataSetList.forEach(dataSet => {
          if (dataSet.modifiedAt) {
            dataSet.modifiedAt = convertToMillis(dataSet.modifiedAt);
          }

          if (dataSet.modifiedBy?.uid && !userIdSet.has(dataSet.modifiedBy.uid)) {
            memberIds.push({ platformUserId: dataSet.modifiedBy.uid });
            userIdSet.add(dataSet.modifiedBy.uid);
          }
        });
  
        if (memberIds.length === 0) {
          dataSetList.forEach(dataSet => {
            if (dataSet.modifiedBy) {
              dataSet.modifiedBy = {
                ...dataSet.modifiedBy,
                avatar: defaultAvatar
              };
            }
          });
          return of({ ...response, content: dataSetList });
        }
  
        return this.userService.getBulkAvatar(memberIds).pipe(
          tap((avatarData) => {
            dataSetList.forEach(dataSet => {
              if (dataSet.modifiedBy) {
                const modifiedByAvatar = avatarData?.find(a => a && a.userId === dataSet.modifiedBy?.uid);
                dataSet.modifiedBy = {
                  ...dataSet.modifiedBy,
                  avatar: modifiedByAvatar?.avatar || defaultAvatar
                };
              }
            });
          }),
          map(() => ({ ...response, content: dataSetList }))
        );
      }),

      finalize(() => this.isLoadingDataSets = false)
    )
    .subscribe({
      next: (response: PaginatedResponse<DataSet>) => {
        this.dataSetList = response.content;
        this.totalRecords = response.totalElements;
      },
      error: (error) => {
        console.error('Error loading glossary terms:', error);
        this.dataSetList = [];
        this.totalRecords = 0;
      },
    });
  }

  protected onDataSetClick(dataSet: any): void {
  //   this.termClick.emit(term);
  }

  protected onActionSelected(
    event: { 
      action: 'edit' | 'create-relationship' | 'delete'; 
      dataSet: DataSet; 
    }
  ): void {
    this.selectedDataSet = event.dataSet;
    if (event.action === 'edit') {
      this.editDataSet.open(this._vcr, this._contentTemplate!)
    }
    else if (event.action === 'delete') {
      this.dataSetService.deleteDataSet(
        this.projectId, 
        this.catalogueId, 
        this.collectionId, 
        this.dataModelId, 
        event.dataSet.id
      )
      .subscribe({
        next: () => {
          this.toastr.success(`The dataset successfully deleted.`, `Yay, Successful!`);
        },
        error: () => {
          this.toastr.error(
            `We have encountered an error while deleting the ${event.dataSet.name}. Please try again.`, 
            `Uh oh, Something went wrong.`);
        },
      });
    }
  }

  protected onPageChange(page: number): void {
    this.currentPage = page;
    this.loadDataSets();
  }

  protected searchOrFilterApplied(): boolean {
    return this.searchText !== '' || Object.keys(this.currentFilters).length > 0;
  }

  protected openRelationModal() {
    this.relationModal.open();
  }
}
