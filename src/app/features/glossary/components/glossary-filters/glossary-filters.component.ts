import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, input, OnInit, output, signal, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  XvuiButtonDirective,
  XvuiIconButtonComponent,
  XvuiMenuComponent,
  XvuiMenuTriggerForDirective,
} from '@x-venture/xv-ui-kit';
import { debounceTime, distinctUntilChanged, finalize, map, mergeMap, tap } from 'rxjs/operators';

import { AuthService } from '@app/core/auth/auth.service';
import { Tag } from '@app/features/organization/classification/models/tag.interface';
import { ClassificationService } from '@app/features/organization/classification/service/classification.service';
import { UserService } from '@app/shared/services/public-service/user.service';
import { DisplyType } from '@app/shared/types/data-view';

import { statusFilterOptions } from '../../shared/glossary-data';
import { GlossaryService } from '../../shared/glossary.service';
import {
  CreatorOption,
  GlossaryFilterState,
  GlossaryStatus,
  StatusFilterOption
} from '../../shared/models/glossary.model';

@Component({
  selector: 'xapi-glossary-filters',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiIconButtonComponent,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
  ],
  templateUrl: './glossary-filters.component.html',
  styleUrls: ['./glossary-filters.component.scss']
})
export class GlossaryFiltersComponent implements OnInit {
  public displayType = input<DisplyType>(DisplyType.Grid);

  public filtersChange = output<GlossaryFilterState>();
  public searchChange = output<string>();
  public displayTypeChange = output<DisplyType>();

  @ViewChild('dateInput', { static: false }) dateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('endDateInput', { static: false }) endDateInput!: ElementRef<HTMLInputElement>;

  private readonly glossaryService = inject(GlossaryService);
  private readonly classificationService = inject(ClassificationService);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);

  protected searchControl = new FormControl<string>('');
  protected startDateControl = new FormControl<string>('');
  protected endDateControl = new FormControl<string>('');

  protected statusOptions = signal<StatusFilterOption[]>(statusFilterOptions);
  protected tagsOptions = signal<Tag[]>([]);
  protected createdByOptions = signal<CreatorOption[]>([]);
  protected selectedStatus = signal<GlossaryStatus[]>([]);
  protected selectedTags = signal<string[]>([]);
  protected selectedCreatedBy = signal<string[]>([]);
  protected loadingTags = signal<boolean>(false);
  protected loadingCreators = signal<boolean>(false);

  protected readonly defaultAvatar = 'assets/images/icons/common/default-avatar.svg';

  private currentFilters: GlossaryFilterState = {};
  protected readonly DisplayTypeEnum = DisplyType;

  ngOnInit(): void {
    this.loadTags();
    this.loadCreators();
    this.setupFormSubscriptions();
  }

  protected get organizationId(): string {
    return this.authService.getOrHandleOrgId();
  }

  protected get projectId(): string {
    return this.authService.getOrHandleProjectId();
  }

  private setupFormSubscriptions(): void {
    this.searchControl.valueChanges
      .pipe(distinctUntilChanged(), debounceTime(500))
      .subscribe(value => {
        this.currentFilters.search = value || undefined;
        this.searchChange.emit(value || '');
        this.emitFiltersChange();
      });

    this.startDateControl.valueChanges.subscribe(value => {
      if (value) {
        // Format as start of day in ISO format
        this.currentFilters.startDate = `${value}T00:00:00Z`;
      } else {
        this.currentFilters.startDate = undefined;
      }
      this.emitFiltersChange();
    });

    this.endDateControl.valueChanges.subscribe(value => {
      if (value) {
        // Format as end of day in ISO format
        this.currentFilters.endDate = `${value}T23:59:59Z`;
      } else {
        this.currentFilters.endDate = undefined;
      }
      this.emitFiltersChange();
    });
  }

  private loadTags(): void {
    this.loadingTags.set(true);
    
    this.classificationService.getAllTags()
      .pipe(finalize(() => this.loadingTags.set(false)))
      .subscribe({
        next: (tags) => {
          this.tagsOptions.set(tags);
        },
        error: (error) => {
          console.error('Error loading tags:', error);
          this.tagsOptions.set([]);
        }
      });
  }

  private loadCreators(): void {
    this.loadingCreators.set(true);
    
    this.glossaryService.getCreators(this.organizationId, this.projectId)
      .pipe(
        mergeMap((creators) => {
          if (!creators || creators.length === 0) {
            return [creators];
          }

          // Prepare member IDs for bulk avatar fetch
          const memberIds = creators.map(creator => ({
            platformUserId: creator.id
          }));

          return this.userService.getBulkAvatar(memberIds).pipe(
            tap((avatarData) => {
              creators.forEach(creator => {
                const userAvatar = avatarData?.find(a => a.userId === creator.id);
                (creator as CreatorOption).avatar = userAvatar?.avatar || this.defaultAvatar;
              });
            }),
            map(() => creators as CreatorOption[])
          );
        }),
        finalize(() => this.loadingCreators.set(false))
      )
      .subscribe({
        next: (creators) => {
          this.createdByOptions.set(creators);
        },
        error: (error) => {
          console.error('Error loading creators:', error);
          this.createdByOptions.set([]);
        }
      });
  }

  protected onStatusFilterChange(status: GlossaryStatus): void {
    const currentSelection = this.selectedStatus();
    const newSelection = currentSelection.includes(status)
      ? currentSelection.filter(s => s !== status)
      : [...currentSelection, status];
    
    this.selectedStatus.set(newSelection);
    this.currentFilters.status = newSelection.length > 0 ? newSelection : undefined;
    this.emitFiltersChange();
  }

  protected isStatusSelected(status: GlossaryStatus): boolean {
    return this.selectedStatus().includes(status);
  }

  protected onTagFilterChange(tag: string): void {
    const currentSelection = this.selectedTags();
    const newSelection = currentSelection.includes(tag)
      ? currentSelection.filter(t => t !== tag)
      : [...currentSelection, tag];
    
    this.selectedTags.set(newSelection);
    this.currentFilters.tags = newSelection.length > 0 ? newSelection : undefined;
    this.emitFiltersChange();
  }

  protected isTagSelected(tag: string): boolean {
    return this.selectedTags().includes(tag);
  }

  protected onCreatedByFilterChange(creatorId: string): void {
    const currentSelection = this.selectedCreatedBy();
    const newSelection = currentSelection.includes(creatorId)
      ? currentSelection.filter(c => c !== creatorId)
      : [...currentSelection, creatorId];
    
    this.selectedCreatedBy.set(newSelection);
    this.currentFilters.createdBy = newSelection.length > 0 ? newSelection : undefined;
    this.emitFiltersChange();
  }

  protected isCreatedBySelected(creatorId: string): boolean {
    return this.selectedCreatedBy().includes(creatorId);
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }

  protected setDisplayType(type: DisplyType): void {
    this.displayTypeChange.emit(type);
  }

  protected openDatePicker(): void {
    if (this.dateInput) {
      this.dateInput.nativeElement.showPicker();
    }
  }

  protected openEndDatePicker(): void {
    if (this.endDateInput) {
      this.endDateInput.nativeElement.showPicker();
    }
  }

  protected getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  protected clearStartDate(): void {
    this.startDateControl.setValue('');
  }

  protected clearAllFilters(): void {
    this.selectedStatus.set([]);
    this.selectedTags.set([]);
    this.selectedCreatedBy.set([]);
    this.startDateControl.setValue('', { emitEvent: false });
    this.endDateControl.setValue('', { emitEvent: false });
    this.currentFilters = {};
    this.emitFiltersChange();
  }

  private emitFiltersChange(): void {
    const cleanFilters: GlossaryFilterState = {};
    
    if (this.currentFilters.search) {
      cleanFilters.search = this.currentFilters.search;
    }
    
    if (this.currentFilters.status?.length) {
      cleanFilters.status = this.currentFilters.status;
    }
    
    if (this.currentFilters.tags?.length) {
      cleanFilters.tags = this.currentFilters.tags;
    }
    
    if (this.currentFilters.startDate) {
      cleanFilters.startDate = this.currentFilters.startDate;
    }
    
    if (this.currentFilters.endDate) {
      cleanFilters.endDate = this.currentFilters.endDate;
    }

    if (this.currentFilters.createdBy?.length) {
      cleanFilters.createdBy = this.currentFilters.createdBy;
    }

    this.filtersChange.emit(cleanFilters);
  }

  protected hasActiveFilters(): boolean {
    return !!(
      this.currentFilters.status?.length ||
      this.currentFilters.tags?.length ||
      this.currentFilters.startDate ||
      this.currentFilters.endDate ||
      this.currentFilters.createdBy?.length
    );
  }

  protected getSelectedStatusCount(): number {
    return this.selectedStatus().length;
  }

  protected getSelectedTagsCount(): number {
    return this.selectedTags().length;
  }

  protected getSelectedCreatedByCount(): number {
    return this.selectedCreatedBy().length;
  }
} 