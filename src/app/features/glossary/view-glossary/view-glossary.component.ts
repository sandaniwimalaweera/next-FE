import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/auth/auth.service';
import { UserType } from '@app/features/organization/models/org-details.types';
import { getPolicyTypeLabel } from '@app/features/organization/policy/shared/utils/policy.utils';
import { NavigateTo } from '@app/routes-paths';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { ShowMoreDirective } from '@app/shared/directives/show-more.directive';
import { AssetManagementService } from '@app/shared/services/asset-management.service';
import { BreadcrumbSignalService } from '@app/shared/services/breadcrumb-signal.service';
import { SessionStorageService } from '@app/shared/services/localStorage-management/sessionStorage.service';
import { UserService } from '@app/shared/services/public-service/user.service';
import { UnlinkGovernanceRelation } from '@app/shared/types/assets-relations';
import { PolicyDetail } from '@app/shared/types/governance.types';
import { convertToMillis } from '@app/shared/utils/daysDifference';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { XvuiMenuComponent, XvuiMenuTriggerForDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalModule, NgxSmartModalService } from 'ngx-smart-modal';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, map, mergeMap, of, tap } from 'rxjs';
import { GlossaryActionDropdownComponent } from '../components/action-dropdown/action-dropdown.component';
import { GlossaryViewSkeletonComponent } from '../components/glossary-view-skeleton/glossary-view-skeleton.component';
import { GlossaryFormComponent } from '../glossary-form/glossary-form.component';
import { GlossaryStorageService } from '../shared/glossary-storage.service';
import { GlossaryService } from '../shared/glossary.service';
import { GlossaryStatus, GlossaryTerm } from '../shared/models/glossary.model';

@Component({
  selector: 'xapi-view-glossary',
  standalone: true,
  imports: [
    DatePipe,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    BreadcrumbComponent,
    EmptyResponseComponent,
    GlossaryActionDropdownComponent,
    GlossaryViewSkeletonComponent,
    NgxSmartModalModule,
    GlossaryFormComponent,
    ShowMoreDirective
  ],
  templateUrl: './view-glossary.component.html',
  styleUrls: ['./view-glossary.component.scss'],
})
export class ViewGlossaryComponent implements OnInit {
  private readonly glossaryService = inject(GlossaryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly userService = inject(UserService);
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly ngxSmartModalService = inject(NgxSmartModalService);
  private readonly glossaryStorageService = inject(GlossaryStorageService);
  private readonly breadcrumbService = inject(BreadcrumbSignalService);
  private readonly assetManagementService = inject(AssetManagementService);

  protected glossaryTerm = signal<GlossaryTerm | undefined>(undefined);
  protected GlossaryStatus = GlossaryStatus;
  protected termId = signal<string>('');
  protected defaultAvatar = 'assets/images/users/user.svg';
  protected isLoading = signal<boolean>(false);
  protected userAssociation = signal<keyof typeof UserType | undefined>(undefined);
  protected modalTerm = signal<GlossaryTerm | null>(null);
  protected modalMode = signal<'create' | 'edit' | 'clone'>('create');
  protected formTrigger = signal<number>(0);
  protected linkedPolicyDetails = signal<PolicyDetail[]>([]);
  protected isLoadingLinkedPolicies = signal<boolean>(false);
  protected readonly getPolicyTypeLabel = getPolicyTypeLabel;
  
  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const termId = params['termId'];
      this.termId.set(termId);
      if (termId) {
        this.loadGlossaryTerm(termId);
      }
    });

    const storedAssociation = this.glossaryStorageService.getUserAssociation();
    if (storedAssociation) {
      this.userAssociation.set(storedAssociation);
    }
  }

  private loadGlossaryTerm(termId: string): void {
    const organizationId = this.authService.getOrHandleOrgId();
    const projectId = this.sessionStorageService.getProjectId();
    this.isLoading.set(true);

    this.glossaryService
      .getGlossaryTermById(organizationId, termId, projectId)
      .pipe(
        mergeMap((term: GlossaryTerm) => {
          if (term.createdOn) {
            term.createdOn = convertToMillis(term.createdOn);
          }
          if (term.modifiedOn) {
            term.modifiedOn = convertToMillis(term.modifiedOn);
          }

          const memberIds: { platformUserId: string }[] = [];
          const userIdSet = new Set<string>();

          if (term.createdBy?.uid && !userIdSet.has(term.createdBy.uid)) {
            memberIds.push({ platformUserId: term.createdBy.uid });
            userIdSet.add(term.createdBy.uid);
          }
          
          if (term.modifiedBy?.uid && !userIdSet.has(term.modifiedBy.uid)) {
            memberIds.push({ platformUserId: term.modifiedBy.uid });
            userIdSet.add(term.modifiedBy.uid);
          }

          if (memberIds.length === 0) {
            if (term.createdBy) {
              term.createdBy = {
                ...term.createdBy,
                avatar: this.defaultAvatar
              };
            }
            if (term.modifiedBy) {
              term.modifiedBy = {
                ...term.modifiedBy,
                avatar: this.defaultAvatar
              };
            }
            return of(term);
          }

          return this.userService.getBulkAvatar(memberIds).pipe(
            tap((avatarData) => {
              if (avatarData && avatarData.length > 0) {
                if (term.createdBy) {
                  const createdByAvatar = avatarData.find(a => a && a.userId === term.createdBy?.uid);
                  term.createdBy = {
                    ...term.createdBy,
                    avatar: createdByAvatar?.avatar || this.defaultAvatar
                  };
                }
                if (term.modifiedBy) {
                  const modifiedByAvatar = avatarData.find(a => a && a.userId === term.modifiedBy?.uid);
                  term.modifiedBy = {
                    ...term.modifiedBy,
                    avatar: modifiedByAvatar?.avatar || this.defaultAvatar
                  };
                }
              } else {
                if (term.createdBy) {
                  term.createdBy = {
                    ...term.createdBy,
                    avatar: this.defaultAvatar
                  };
                }
                if (term.modifiedBy) {
                  term.modifiedBy = {
                    ...term.modifiedBy,
                    avatar: this.defaultAvatar
                  };
                }
              }
            }),
            map(() => term)
          );
        })
      )
      .subscribe({
        next: (term) => {
          this.glossaryTerm.set(term);
          this.isLoading.set(false);
          if (term.governanceRelationIds && term.governanceRelationIds.length > 0) {
            this.loadLinkedPolicyDetails(term.governanceRelationIds);
          }
        },
        error: (err) => {
          console.error('Error fetching glossary term:', err);
          this.isLoading.set(false);
          this.toastr.error('Failed to load glossary term', 'Error');
        },
      });
  }

  protected getStatusColor(status: GlossaryStatus): string {
    const colors = {
      [GlossaryStatus.DRAFT]: 'hsla(var(--bright-gray), 0.24)',
      [GlossaryStatus.APPROVED]: 'hsl(var(--success-color))',
      [GlossaryStatus.DEPRECATED]: 'hsl(var(--destructive-color))',
      [GlossaryStatus.REVIEW_REQUESTED]: 'hsla(var(--warning-color), 0.2)'
    };
    return colors[status] || colors[GlossaryStatus.DRAFT];
  }

  protected getLabelColor(status: GlossaryStatus): string {
    const colors = {
      [GlossaryStatus.DRAFT]: 'hsl(var(--bright-gray))',
      [GlossaryStatus.APPROVED]: 'hsl(var(--brightest-color))',
      [GlossaryStatus.DEPRECATED]: 'hsl(var(--brightest-color))',
      [GlossaryStatus.REVIEW_REQUESTED]: 'hsl(var(--warning-color))'
    };
    return colors[status] || colors[GlossaryStatus.DRAFT];
  }

  protected getStatusLabel(status: GlossaryStatus): string {
    const labels = {
      [GlossaryStatus.DRAFT]: 'Draft',
      [GlossaryStatus.APPROVED]: 'Approved',
      [GlossaryStatus.DEPRECATED]: 'Deprecated',
      [GlossaryStatus.REVIEW_REQUESTED]: 'Review Requested'
    };
    return labels[status] || '';
  }

  protected hasFirstRowData(): boolean {
    const term = this.glossaryTerm();
    if (!term) return false;
    
    return !!(
      (term.synonyms && term.synonyms.length > 0) ||
      term.abbreviation ||
      (term.relatedTerms && term.relatedTerms.length > 0)
    );
  }

  protected onActionSelected(action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked'): void {
    const term = this.glossaryTerm();
    if (!term) return;

    switch (action) {
      case 'edit':
        this.onEditTerm(term);
        break;
      case 'clone':
        this.onCloneTerm(term);
        break;
      case 'delete':
        this.router.navigate([NavigateTo.GLOSSARY]);
        break;
      case 'deprecate':
      case 'reinstate':
        this.loadGlossaryTerm(this.termId());
        break;
    }
  }

  protected onEditTerm(term: GlossaryTerm): void {
    this.modalTerm.set(term);
    this.modalMode.set('edit');
    this.formTrigger.update(v => v + 1);
    this.ngxSmartModalService.get('glossaryFormModal').open();
  }

  protected onCloneTerm(term: GlossaryTerm): void {
    this.modalTerm.set(term);
    this.modalMode.set('clone');
    this.formTrigger.update(v => v + 1);
    this.ngxSmartModalService.get('glossaryFormModal').open();
  }

  protected onTermSaved(event: { action: 'create' | 'edit' | 'clone'; termName?: string }): void {
    this.ngxSmartModalService.get('glossaryFormModal').close();
    if (event.action === 'edit') {
      this.loadGlossaryTerm(this.termId());
      if (event.termName) {
        this.updateBreadcrumbWithNewTermName(event.termName);
      }
    }
  }

  private updateBreadcrumbWithNewTermName(newTermName: string): void {
    const currentItems = this.breadcrumbService.items();
    if (currentItems.length > 0) {
      const updatedItems = [...currentItems];
      const lastIndex = updatedItems.length - 1;
      if (updatedItems[lastIndex]) {
        updatedItems[lastIndex] = {
          ...updatedItems[lastIndex],
          label: newTermName
        };
        this.breadcrumbService.setItems(updatedItems);
      }
    }
  }

  protected updateTermStatus(newStatus: GlossaryStatus): void {
    const term = this.glossaryTerm();
    if (!term?.id) return;

    const organizationId = this.authService.getOrHandleOrgId();
    const projectId = this.sessionStorageService.getProjectId();

    this.glossaryService
      .updateTermStatus(organizationId, projectId, term.id, newStatus)
      .subscribe({
        next: () => {
          const statusLabel = this.getStatusLabel(newStatus);
          this.toastr.success(`The glossary term status has been updated to ${statusLabel}`, 'Yay, Successful!');
          this.loadGlossaryTerm(this.termId());
        },
        error: (error: unknown) => {
          console.error('Error updating term status:', error);
          this.toastr.error(
            'We have encountered an error while updating the term status. Please try again', 
            'Uh oh! Something went wrong!'
          );
        }
      });
  }

  protected canChangeStatus(): boolean {
    return this.enableAction;
  }

  protected isAdmin(): boolean {
    return this.userAssociation() === UserType.ADMIN || this.userAssociation() === UserType.OWNER;
  }

  protected isMember(): boolean {
    return this.userAssociation() === UserType.MEMBER;
  }

  get enableAction(): boolean {
    return this.userAssociation() === UserType.ADMIN || 
           this.userAssociation() === UserType.OWNER || 
           this.userAssociation() === UserType.MEMBER;
  }

  private loadLinkedPolicyDetails(relationIds: string[]): void {
    if (!relationIds || relationIds.length === 0) {
      return;
    }

    this.isLoadingLinkedPolicies.set(true);
    const organizationId = this.authService.getOrHandleOrgId();

    const requests = relationIds.map(relationId => 
      this.assetManagementService.getLinkedPolicyDetails(organizationId, relationId)
    );

    forkJoin(requests).subscribe({
      next: (policyDetails) => {
        this.linkedPolicyDetails.set(policyDetails[0].policyDetails);
        this.linkedPolicyDetails.set(policyDetails[0].policyDetails.map(policy => ({
          ...policy,
          governanceRelationId: policyDetails[0].governanceRelationId
        })));
        this.isLoadingLinkedPolicies.set(false);
      },
      error: (error) => {
        console.error('Error loading linked policy details:', error);
        this.isLoadingLinkedPolicies.set(false);
      }
    });
  }

  protected removePolicy(policy: PolicyDetail): void {
    const organizationId = this.authService.getOrHandleOrgId();

    const unlinkPayload: UnlinkGovernanceRelation = {
      targetIdsToUnlink: [policy.targetId]
    };

    this.assetManagementService.unlinkGovernanceRelation(
      organizationId, 
      policy.governanceRelationId, 
      unlinkPayload
    ).subscribe({
      next: () => {
        const updatedPolicies = this.linkedPolicyDetails().filter(policy => policy.targetId !== policy.targetId);
        this.linkedPolicyDetails.set(updatedPolicies);
        this.toastr.success('The policy successfully unlinked.', 'Yay, Successful!');
      },
      error: (error) => {
        console.error('Error unlinking policy:', error);
        this.toastr.error(
          'We have encountered an error while unlinking the policy. Please try again.',
          'Uh oh! Something went wrong!');
      }
    });
  }
} 