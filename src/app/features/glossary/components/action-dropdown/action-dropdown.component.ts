import { NgClass } from '@angular/common';
import {
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@app/core/services/api.service';
import { ConfirmationPopupComponent } from '@app/shared/components/confirmation-popup/confirmation-popup.component';
import { PolicyLinkComponent } from '@app/shared/components/policy-link/policy-link.component';
import { SessionStorageService } from '@app/shared/services/localStorage-management/sessionStorage.service';
import { ActionType } from '@app/shared/types/action.type.enum';
import { PolicyLinkResult } from '@app/shared/types/assets-relations';
import { NgSelectModule } from '@ng-select/ng-select';
import { AssetType } from '@shared/types/assets.enum';
import {
  XvuiMenuComponent,
  XvuiMenuTriggerForDirective
} from '@x-venture/xv-ui-kit';
import { NgxSmartModalModule, NgxSmartModalService } from 'ngx-smart-modal';
import { ToastrService } from 'ngx-toastr';
import { GlossaryService } from '../../shared/glossary.service';
import { GlossaryStatus, GlossaryTerm } from '../../shared/models/glossary.model';

@Component({
  selector: 'xapi-glossary-action-dropdown',
  standalone: true,
  imports: [
    NgClass,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective,
    ConfirmationPopupComponent,
    NgxSmartModalModule,
    FormsModule,
    NgSelectModule,
    PolicyLinkComponent
  ],
  templateUrl: './action-dropdown.component.html',
  styleUrl: './action-dropdown.component.scss',
})
export class GlossaryActionDropdownComponent {
  public glossaryTerm = input.required<GlossaryTerm>();
  public isMenuVisibleWithHover = input<boolean>(false);
  public isMenuFromViewGlossary = input<boolean>(false);
  
  public actionSelected = output<
    'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked'
  >();

  private readonly ngxSmartModalService = inject(NgxSmartModalService);
  private readonly glossaryService = inject(GlossaryService);
  private readonly toastr = inject(ToastrService);
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly apiService = inject(ApiService);

  public confirmationTitle = signal('');
  public confirmationMessage = signal('');
  public confirmationButtonText = signal('Yes, proceed');
  protected pendingAction: 'delete' | 'deprecate' | 'reinstate' | null = null;
  protected confirmationRequiredName = signal('');
  protected GlossaryStatus = GlossaryStatus;
  protected ActionType = ActionType;
  protected AssetType = AssetType;
  protected organizationName = signal(this.apiService.getOrganizationName());
  protected readonly modalId = `glossaryConfirmationModal_${Math.random().toString(36).substr(2, 9)}`;
  protected readonly policyLinkModalId = `policyLinkModal_${Math.random().toString(36).substr(2, 9)}`;
  protected readonly showPolicyLinkComponent = signal(false);

  protected onEdit(): void {
    this.actionSelected.emit('edit');
  }

  protected onDelete(): void {
    const term = this.glossaryTerm();
    if (!term) return;
    
    this.confirmationTitle.set('Are you sure you want to delete the glossary term?');
    this.confirmationMessage.set(
      'Once deleted, this glossary term will be permanently removed and cannot be recovered. All associated links will also be removed. This is an undone task. \n\nEnter the organization name responsible for this deletion.'
    );
    this.confirmationButtonText.set('Yes, proceed');
    this.confirmationRequiredName.set(this.organizationName());
    this.pendingAction = 'delete';
    this.ngxSmartModalService.get(this.modalId).open();
  }

  protected onDeprecate(): void {
    const term = this.glossaryTerm();
    if (!term) return;

    this.confirmationTitle.set('Are you sure you want to deprecate the glossary term?');
    this.confirmationMessage.set(
      'Once deprecated, this glossary term will no longer appear in future asset linkings but will remain as is for existing links. You can reinstate it later to reactivate. \n\nEnter the organization name responsible for this deprecation.'
    );
    this.confirmationButtonText.set('Yes, proceed');
    this.confirmationRequiredName.set(this.organizationName());
    this.pendingAction = 'deprecate';
    this.ngxSmartModalService.get(this.modalId).open();
  }

  protected onReinstate(): void {
    const term = this.glossaryTerm();
    if (!term) return;

    this.confirmationTitle.set('Are you sure you want to reinstate the glossary term?');
    this.confirmationMessage.set(
      'Once reinstated, this glossary term will become active and available for future asset linkings. All existing links will remain intact. \n\nEnter the organization name responsible for this reinstatement.'
    );
    this.confirmationButtonText.set('Yes, proceed');
    this.confirmationRequiredName.set(this.organizationName());
    this.pendingAction = 'reinstate';
    this.ngxSmartModalService.get(this.modalId).open();
  }

  protected onClone(): void {
    this.actionSelected.emit('clone');
  }

  protected onConfirmAction(): void {
    const term = this.glossaryTerm();
    if (!term) return;

    const projectId = this.sessionStorageService.getProjectId();

    if (this.pendingAction === 'deprecate') {
      this.glossaryService
        .updateTermStatus(term.organizationId, projectId, term.id, GlossaryStatus.DEPRECATED)
        .subscribe({  
          next: () => {
            this.toastr.success(`The glossary term successfully deprecated.`, `Yay, Successful!`);
            this.actionSelected.emit('deprecate');
          },    
          error: () => {
            this.toastr.error(
              `We have encountered an error while deprecating the ${term.termName}. Please try again.`, 
              `Uh oh, Something went wrong.`);
          },
        });
    } else if (this.pendingAction === 'reinstate') {
      this.glossaryService
        .updateTermStatus(term.organizationId, projectId, term.id, GlossaryStatus.APPROVED)
        .subscribe({
          next: () => {
            this.toastr.success(`The glossary term successfully activated.`, `Yay, Successful!`);
            this.actionSelected.emit('reinstate');
          },
          error: () => {
            this.toastr.error(
              `We have encountered an error while activating the ${term.termName}. Please try again.`, 
              `Uh oh, Something went wrong.`);
          },
        });
    } else if (this.pendingAction === 'delete') {
      if (!term.id) return;
      
      this.glossaryService.deleteGlossaryTerm(term.organizationId, projectId, term.id)
        .subscribe({
          next: () => {
            this.toastr.success(`The glossary term successfully deleted.`, `Yay, Successful!`);
            this.actionSelected.emit('delete');
          },
          error: () => {
            this.toastr.error(
              `We have encountered an error while deleting the ${term.termName}. Please try again.`, 
              `Uh oh, Something went wrong.`);
          },
        });
    }

    this.ngxSmartModalService.get(this.modalId).close();
    this.pendingAction = null;
  }

  protected onCloseConfirmation(): void {
    this.pendingAction = null;
    this.ngxSmartModalService.get(this.modalId).close(); 
  }

  protected getIsButtonReversed(): boolean {
    switch (this.pendingAction) {
      case 'delete':
      case 'deprecate':
        return false;
      case 'reinstate':
        return true;
      default:
        return true;
    }
  }

  protected getButtonClass(): string {
    switch (this.pendingAction) {
      case 'delete':
      case 'deprecate':
        return '!bg-destructive !text-brightest';
      default:
        return '!bg-primary !text-brightest';
    }
  }

  protected getConfirmationAction(): ActionType {
    switch (this.pendingAction) {
      case 'delete':
        return ActionType.DELETE;
      case 'deprecate':
        return ActionType.SUSPEND;
      case 'reinstate':
        return ActionType.REINSTATE;
      default:
        return ActionType.CONFIRM;
    }
  }

  protected onPolicyLinked() {
    const term = this.glossaryTerm();
    if (term?.id) {
      this.showPolicyLinkComponent.set(true);
      this.ngxSmartModalService.get(this.policyLinkModalId).open();
      return;
    } 
  }

  protected onPolicyLinkSuccess(result: PolicyLinkResult) {
    const term = this.glossaryTerm();
    
    if (!term) {
      console.error("No term found in onPolicyLinkSuccess");
      return;
    }

    const relationId = result.createdRelation.id;
    if (!relationId) {
      console.error("No relation ID found in createdRelation");
      return;
    }

    this.glossaryService.completePolicyLink(term.organizationId, '' , term.id, relationId)
      .subscribe({
        next: () => {
          this.toastr.success('The glossary term successfully updated.', 'Yay, Successful!');
          this.actionSelected.emit('policy-linked');
        },
        error: () => {
          this.toastr.error(
            'We have encountered an error while updating the glossary term. Please try again.', 
            'Uh oh, Something went wrong.'
          );
        },
      });
  }

  protected onClosePolicyLink(): void {
    this.ngxSmartModalService.get(this.policyLinkModalId).close();
    this.showPolicyLinkComponent.set(false);
  }
} 