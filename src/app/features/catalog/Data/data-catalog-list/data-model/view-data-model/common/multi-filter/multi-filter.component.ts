import { Component, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  XvuiButtonDirective,
  XvuiMenuComponent,
  XvuiMenuItemDirective,
  XvuiMenuTriggerForDirective,
} from '@x-venture/xv-ui-kit';
import { FilterGroup, FilterOption, SortDirection } from '../../model/filterGroup.interface';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'xapi-multi-filter',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    XvuiMenuItemDirective,
  ],
  templateUrl: './multi-filter.component.html',
  styleUrl: './multi-filter.component.scss'
})
export class MultiFilterComponent implements OnInit, OnDestroy {
  @Input() filterGroups: FilterGroup[] = [];
  @Input() sortFields: FilterOption[] = [];
  @Input() sortDirections: SortDirection[] = [];
  @Output() filterChange = new EventEmitter<{group: string, option: string, checked: boolean}>();
  @Output() sortChange = new EventEmitter<{field: string, direction: 'asc' | 'desc'}>();
  @Output() searchChange = new EventEmitter<string>();

  searchControl = new FormControl('');
  private destroy$ = new Subject<void>();

  ngOnInit() {
    // Setup search debounce
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {
        this.searchChange.emit(value || '');
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onOptionChange(group: FilterGroup, option: FilterOption) {
    this.filterChange.emit({
      group: group.name,
      option: option.value,
      checked: option.checked
    });
  }

  onSortFieldChange(field: FilterOption) {
    // Uncheck other sort fields when one is selected
    this.sortFields.forEach(f => {
      if (f.value !== field.value) {
        f.checked = false;
      }
    });

    // Emit sort change event
    this.emitSortChange();
  }

  onSortDirectionChange(direction: SortDirection) {
    // Ensure only one direction is checked
    this.sortDirections.forEach(d => {
      d.checked = d.value === direction.value;
    });

    // Emit sort change event
    this.emitSortChange();
  }

  private emitSortChange() {
    const selectedField = this.sortFields.find(f => f.checked);
    const selectedDirection = this.sortDirections.find(d => d.checked);

    if (selectedField) {
      this.sortChange.emit({
        field: selectedField.value,
        direction: selectedDirection?.value || 'asc'
      });
    }
  }
}
