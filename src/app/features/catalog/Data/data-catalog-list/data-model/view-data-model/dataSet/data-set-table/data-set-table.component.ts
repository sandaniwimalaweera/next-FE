import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, input, Input, output, signal } from '@angular/core';
import { NgxSmartModalModule, NgxSmartModalService } from 'ngx-smart-modal';
import { 
  XvuiMenuComponent, 
  XvuiMenuTriggerForDirective, 
  XvuiTableComponent, 
  XvuiTdComponent, 
  XvuiThComponent, 
  XvuiTrowComponent 
} from '@x-venture/xv-ui-kit';
import { DataSet } from '../../model/dataSet.interface';
import { ApiService } from '@app/core/services/api.service';
import { ActionType } from '@app/shared/types/action.type.enum';
import { ConfirmationPopupComponent } from '@app/shared/components/confirmation-popup/confirmation-popup.component';

@Component({
  selector: 'xapi-data-set-table',
  standalone: true,
  imports: [
    CommonModule,
    NgxSmartModalModule,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    XvuiTableComponent,
    XvuiThComponent,
    XvuiTrowComponent,
    XvuiTdComponent,
    DatePipe,
    ConfirmationPopupComponent
  ],
  templateUrl: './data-set-table.component.html',
  styleUrl: './data-set-table.component.scss'
})
export class DataSetTableComponent {
  @Input() dataSetList: DataSet[] = [];
  @Input() hasPermissionToAction: boolean = false;
  public isMenuVisibleWithHover = input<boolean>(false);

  private readonly ngxSmartModalService = inject(NgxSmartModalService);
  private readonly apiService = inject(ApiService);

  public dataSetClick = output<any>();
  public actionSelected = output<{
    action: 'edit' | 'create-relationship' | 'delete';
    dataSet: DataSet;
  }>();

  public isMenuOpened = false;
  public selectedDataSet: DataSet | null = null;
  public confirmationTitle = signal('');
  public confirmationMessage = signal('');
  public confirmationButtonText = signal('Yes, proceed');
  protected pendingAction: 'delete' | null = null;
  protected readonly modalId = `dataSetConfirmationModal_${Math.random().toString(36).substr(2, 9)}`;

  onDataSetClick(dataSet: DataSet): void {
    this.dataSetClick.emit(dataSet);
  }

  toggleMenu(): void {
    this.isMenuOpened = !this.isMenuOpened;
  }

  onActionSelected(
    action: 'edit' | 'create-relationship' | 'delete', 
    dataSet: DataSet
  ): void {
    this.actionSelected.emit({ action, dataSet });
  }

  onDelete(dataSet: DataSet): void {   
    this.selectedDataSet = dataSet; 
    this.confirmationTitle.set(`Are you sure you want to delete the dataset ${this.selectedDataSet.name} ? \nThis action cannot be undone.`);
    this.confirmationMessage.set(
      'Deleting this data set will permanently remove all associations with the linked schema definitions, metadata, policies, and lineage connections.'
    );
    this.confirmationButtonText.set('Yes, delete');
    this.pendingAction = 'delete';
    this.ngxSmartModalService.get(this.modalId).open();
  }

  getConfirmationAction(): ActionType {
    switch (this.pendingAction) {
      case 'delete':
        return ActionType.DELETE;
      default:
        return ActionType.CONFIRM;
    }
  }

  getIsButtonReversed(): boolean {
    switch (this.pendingAction) {
      case 'delete':
        return false;
      default:
        return true;
    }
  }

  getButtonClass(): string {
    switch (this.pendingAction) {
      case 'delete':
        return '!bg-destructive !text-brightest';
      default:
        return '!bg-primary !text-brightest';
    }
  }

  onConfirmAction(): void {
    this.onActionSelected('delete', this.selectedDataSet!);
    this.onCloseConfirmation();
  }

  onCloseConfirmation(): void {
    this.pendingAction = null;
    this.ngxSmartModalService.get(this.modalId).close(); 
  }
}
