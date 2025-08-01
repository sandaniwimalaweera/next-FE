import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/auth/auth.service';
import { ApiService } from '@app/core/services/api.service';
import { NavigateTo } from '@app/routes-paths';
import { BreadcrumbComponent } from '@app/shared/components/breadcrumb/breadcrumb.component';
import { BreadcrumbSignalService } from '@app/shared/services/breadcrumb-signal.service';
import { UserService } from '@app/shared/services/public-service/user.service';
import { BreadcrumbItem } from '@app/shared/types/action.type.enum';
import { PaginatedResponse } from '@app/shared/types/api.types';
import { DisplyType } from '@app/shared/types/data-view';
import { convertToMillis } from '@app/shared/utils/daysDifference';
import { environment } from '@environments/environment';
import { Store } from '@ngxs/store';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalModule, NgxSmartModalService } from 'ngx-smart-modal';
import { of } from 'rxjs';
import { finalize, map, mergeMap, tap } from 'rxjs/operators';
import { UserType } from '../../organization/models/org-details.types';
import { LoadOrganizationDetails } from '../../organization/state/organization.actions';
import { OrganizationState } from '../../organization/state/organization.state';
import { GlossaryFiltersComponent } from '../components/glossary-filters/glossary-filters.component';
import { GlossaryListComponent } from '../components/glossary-list/glossary-list.component';
import { GlossaryFormComponent } from '../glossary-form/glossary-form.component';
import { GlossaryStorageService } from '../shared/glossary-storage.service';
import { GlossaryService } from '../shared/glossary.service';
import { GlossaryFilterState, GlossaryTerm } from '../shared/models/glossary.model';

@Component({
  selector: 'xapi-glossary',
  standalone: true,
  imports: [
    GlossaryListComponent,
    GlossaryFiltersComponent,
    GlossaryFormComponent,
    XvuiButtonDirective,
    BreadcrumbComponent,
    CommonModule,
    NgxSmartModalModule
  ],
  templateUrl: './glossary.component.html',
})
export class GlossaryComponent implements OnInit, OnDestroy {
  private readonly glossaryService = inject(GlossaryService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly breadcrumbService = inject(BreadcrumbSignalService);
  private readonly ngxSmartModalService = inject(NgxSmartModalService);
  private readonly store = inject(Store);
  private readonly userService = inject(UserService);
  private readonly apiService = inject(ApiService);
  private readonly glossaryStorageService = inject(GlossaryStorageService);
  
  protected readonly recordsPerPage = 8;

  protected terms = signal<GlossaryTerm[]>([]);
  protected isLoading = signal<boolean>(true);
  protected totalRecords = signal<number>(0);
  protected currentPage = signal<number>(0);
  protected searchText = signal<string>('');
  protected displayType = signal<DisplyType>(DisplyType.Grid);

  protected modalTerm = signal<GlossaryTerm | null>(null);
  protected modalMode = signal<'create' | 'edit' | 'clone'>('create');
  protected formTrigger = signal<number>(0);
  protected currentFilters = signal<GlossaryFilterState>({});
  private readonly userAssociation = signal<keyof typeof UserType | undefined>(undefined);
  protected actionItems = signal<BreadcrumbItem[]>([
    {
      label: '--',
      route: '',
      openLegacy: true,
    },
    {
      label: 'Data Glossary',
      route: NavigateTo.GLOSSARY,
    },
  ]);

  readonly messageHandler = (event: MessageEvent) => {
    if (event.origin === environment.legacyBaseUrl) {
      const { userOrganizationAssociation } = event.data;
      if (userOrganizationAssociation) {
        this.glossaryStorageService.clearAllData();
        this.userAssociation.set(userOrganizationAssociation);
        this.glossaryStorageService.setUserAssociation(userOrganizationAssociation);
      }
    } else {
      console.warn('Untrusted message origin: ' + event.origin);
    }
  };

  constructor() {
    this.store.dispatch(new LoadOrganizationDetails());
    window.addEventListener('message', this.messageHandler);
  }

  ngOnInit(): void {
    const storedUserAssociation = this.glossaryStorageService.getUserAssociation();
    if (storedUserAssociation) {
      this.userAssociation.set(storedUserAssociation);
    }

    this.setupBreadcrumb();
    this.loadGlossaryTerms();
    this.loadOrganizationDetails();
  }

  private setupBreadcrumb(): void {
    this.breadcrumbService.setItems(this.actionItems());
  }

  private loadOrganizationDetails(): void {
    this.store
      .select(OrganizationState.getOrganizationDetails)
      .pipe()
      .subscribe({
        next: (details) => {
          const organizationName = details.displayName;  
          this.apiService.setOrganizationName(organizationName);
          if(organizationName){
            this.actionItems.set([
              {
                label: organizationName,
                route: '',
                openLegacy: true,
              },
              {
                label: 'Glossary',
                route: NavigateTo.GLOSSARY,
              },
            ]);
            this.breadcrumbService.setItems(this.actionItems());
          }
        },
        error: (error) => {
          console.error('Failed to load organization details:', error);
        },
      });
  }

  private loadGlossaryTerms(): void {
    const organizationId = this.authService.getOrHandleOrgId();
    const projectId = this.authService.getOrHandleProjectId();
    const filters = this.currentFilters();
    this.isLoading.set(true);

    this.glossaryService
      .getGlossaryTerms(
        organizationId,
        projectId,
        this.currentPage(),
        this.recordsPerPage,
        this.searchText(),
        filters.status,
        filters.tags,
        filters.startDate,
        filters.endDate,
        filters.createdBy
      )
      .pipe(
        mergeMap((response: PaginatedResponse<GlossaryTerm>) => {
          const terms = response.content;
          
          const memberIds: { platformUserId: string }[] = [];
          const userIdSet = new Set<string>();
          const defaultAvatar = 'assets/images/users/user.svg';

          terms.forEach(term => {
            if (term.modifiedOn) {
              term.modifiedOn = convertToMillis(term.modifiedOn);
            }

            if (term.modifiedBy?.uid && !userIdSet.has(term.modifiedBy.uid)) {
              memberIds.push({ platformUserId: term.modifiedBy.uid });
              userIdSet.add(term.modifiedBy.uid);
            }
          });

          if (memberIds.length === 0) {
            terms.forEach(term => {
              if (term.modifiedBy) {
                term.modifiedBy = {
                  ...term.modifiedBy,
                  avatar: defaultAvatar
                };
              }
            });
            return of({ ...response, content: terms });
          }

          return this.userService.getBulkAvatar(memberIds).pipe(
            tap((avatarData) => {
              terms.forEach(term => {
                if (term.modifiedBy) {
                  const modifiedByAvatar = avatarData?.find(a => a && a.userId === term.modifiedBy?.uid);
                  term.modifiedBy = {
                    ...term.modifiedBy,
                    avatar: modifiedByAvatar?.avatar || defaultAvatar
                  };
                }
              });
            }),
            map(() => ({ ...response, content: terms }))
          );
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (response: PaginatedResponse<GlossaryTerm>) => {
          this.terms.set(response.content);
          this.totalRecords.set(response.totalElements);
        },
        error: (error) => {
          console.error('Error loading glossary terms:', error);
          this.terms.set([]);
          this.totalRecords.set(0);
        },
      });
  }

  protected onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadGlossaryTerms();
  }

  protected onFiltersChange(filters: GlossaryFilterState): void {
    this.currentFilters.set(filters);
    this.currentPage.set(0);
    this.loadGlossaryTerms();
  }

  protected onSearchChange(searchText: string): void {
    this.searchText.set(searchText);
    this.currentPage.set(0);
    this.loadGlossaryTerms();
  }

  protected onDisplayTypeToggle(displayType: DisplyType): void {
    this.displayType.set(displayType);
  }

  protected onTermClick(term: GlossaryTerm): void {
    if (term.id) {
      const termBreadcrumbItem: BreadcrumbItem = {
        label: term.termName,
        route: NavigateTo.GLOSSARY_VIEW.replace(':termId', term.id),
      };
      
      this.breadcrumbService.addItem(termBreadcrumbItem);
      this.router.navigate([NavigateTo.GLOSSARY_VIEW.replace(':termId', term.id)]);
    }
  }

  protected onActionSelected(
    event: { 
      action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked'; term: GlossaryTerm }): void {
    const { action, term } = event;
    
    switch (action) {
      case 'edit':
        this.onEditTerm(term);
        break;
      case 'clone':
        this.onCloneTerm(term);
        break;
      case 'delete':
      case 'deprecate':
      case 'reinstate':
      case 'policy-linked':
        this.currentPage.set(0);
        this.loadGlossaryTerms();
        break;
    }
  }

  protected onAddNewTerm(): void {
    this.modalTerm.set(null);
    this.modalMode.set('create');
    this.formTrigger.update(v => v + 1);
    this.ngxSmartModalService.getModal('glossaryFormModal').open();
  }

  protected onEditTerm(term: GlossaryTerm): void {
    this.modalTerm.set(term);
    this.modalMode.set('edit');
    this.formTrigger.update(v => v + 1);
    this.ngxSmartModalService.getModal('glossaryFormModal').open();
  }

  protected onCloneTerm(term: GlossaryTerm): void {
    this.modalTerm.set(term);
    this.modalMode.set('clone');
    this.formTrigger.update(v => v + 1);
    this.ngxSmartModalService.getModal('glossaryFormModal').open();
  }

  protected onTermSaved(event: { action: 'create' | 'edit' | 'clone' }): void {
    this.currentPage.set(0);
    this.loadGlossaryTerms();
  }

  get enableCreateGlossary(): boolean {
    return this.userAssociation() === UserType.ADMIN || 
    this.userAssociation() === UserType.OWNER || 
    this.userAssociation() === UserType.MEMBER;
  }

  get searchOrFilterApplied(): boolean {
    return this.searchText() !== '' || Object.keys(this.currentFilters()).length > 0;
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageHandler);
  }
}
