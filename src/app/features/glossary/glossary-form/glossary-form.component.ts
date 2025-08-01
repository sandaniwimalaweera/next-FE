import { CommonModule } from '@angular/common';
import {
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { AuthService } from '@app/core/auth/auth.service';
import { Tag } from '@app/features/organization/classification/models/tag.interface';
import {
  ClassificationService
} from '@app/features/organization/classification/service/classification.service';
import { UserType } from '@app/features/organization/models/org-details.types';
import { Member } from '@app/features/organization/models/user/member.interface';
import {
  OrganizationPeoplesService
} from '@app/features/organization/services/organization.-peoples.service';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import {
  XvuiButtonDirective,
  XvuiInputComponent,
  XvuiLabelDirective
} from '@x-venture/xv-ui-kit';
import { NgxSmartModalService } from 'ngx-smart-modal';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, map } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { statusOptions } from '../shared/glossary-data';
import { GlossaryService } from '../shared/glossary.service';
import { GlossaryStatus, GlossaryTerm, GlossaryTermPayload } from '../shared/models/glossary.model';

@Component({
  selector: 'xapi-glossary-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiInputComponent,
    XvuiLabelDirective,
    NgSelectModule
  ],
  templateUrl: './glossary-form.component.html',
  styleUrls: ['./glossary-form.component.scss']
})
export class GlossaryFormComponent implements OnInit {
  @ViewChild('abbreviationSelect') abbreviationSelect!: NgSelectComponent;
  @ViewChild('abbreviationInput') abbreviationInput!: ElementRef<HTMLInputElement>;
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  @ViewChild('relatedTermsSelect') relatedTermsSelect!: NgSelectComponent;
  @ViewChild('relatedTermsInput') relatedTermsInput!: ElementRef<HTMLInputElement>;
  @ViewChild('synonymsSelect') synonymsSelect!: NgSelectComponent;
  @ViewChild('synonymsInput') synonymsInput!: ElementRef<HTMLInputElement>;
  @ViewChild('tagsSelect') tagsSelect!: NgSelectComponent;
  @ViewChild('tagsInput') tagsInput!: ElementRef<HTMLInputElement>;

  public term = input<GlossaryTerm | null>(null);
  public mode = input<'create' | 'edit' | 'clone'>('create');
  public formTrigger = input<number>(0);

  public termSaved = output<{ action: 'create' | 'edit' | 'clone'; termName?: string }>();

  private readonly fb = inject(FormBuilder);
  private readonly glossaryService = inject(GlossaryService);
  private readonly ngxSmartModalService = inject(NgxSmartModalService);
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly organizationPeoplesService = inject(OrganizationPeoplesService);
  private readonly classificationService = inject(ClassificationService);

  protected glossaryForm!: FormGroup;
  protected isLoading = signal<boolean>(false);
  protected formMode = signal<'create' | 'edit' | 'clone'>('create');
  protected currentTerm = signal<GlossaryTerm | null>(null);
  protected relatedTermsOptions = signal<{ id: string; name: string }[]>([]);
  protected tagsOptions = signal<Tag[]>([]);
  protected loadingTags = signal<boolean>(false);
  protected selectedDomains = signal<string[]>([]);
  protected loadingRelatedTerms = signal<boolean>(false);
  protected ownerOptions = signal<Member[]>([]);
  protected loadingOwners = signal<boolean>(false);
  protected synonymsList = signal<string[]>([]);
  protected abbreviationsList = signal<string[]>([]);
  protected loadingSynonyms = signal<boolean>(false);
  protected loadingAbbreviations = signal<boolean>(false); 
  
  protected readonly statusOptions = statusOptions;

  constructor() {
    effect(() => {
      const trigger = this.formTrigger();
      if (trigger) {
        this.setupFormFromInputs();
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadRelatedTerms();
    this.loadOwners();
    this.loadTags();
    this.loadSynonymsAndAbbreviations();
  }

  protected get organizationId(): string {
    return this.authService.getOrHandleOrgId();
  }

  protected get projectId(): string {
    return this.authService.getOrHandleProjectId();
  }

  public groupByFirstLetter = (item: Member) => {
    return item?.userName?.[0]?.toLowerCase() || '';
  };

  protected get isSubmitDisabled(): boolean {
    const hasValidationErrors = this.glossaryForm.invalid;
    
    // Only check for form modifications in edit mode
    if (this.formMode() === 'edit') {
      const isFormModified = Object.keys(this.glossaryForm.controls).some(key => {
        const control = this.glossaryForm.get(key);
        return control?.touched || control?.dirty;
      });
      return hasValidationErrors || this.isLoading() || !isFormModified;
    }
    
    // For create and clone modes, only check validation and loading
    return hasValidationErrors || this.isLoading();
  }

  private initializeForm(): void {
    this.glossaryForm = this.fb.group({
      termName: ['', [Validators.required]],
      abbreviation: [''],
      definition: ['', [Validators.required]],
      synonyms: [[]],
      relatedTerms: [''],
      domains: [],
      owner: [''],
      status: [GlossaryStatus.DRAFT, [Validators.required]]
    });

    // Update selected domains when form value changes
    this.glossaryForm.get('domains')?.valueChanges.subscribe(value => {
      this.selectedDomains.set(value || []);
    });

    // Clear duplicate error when user changes term name
    this.glossaryForm.get('termName')?.valueChanges.subscribe(() => {
      const termNameControl = this.glossaryForm.get('termName');
      if (termNameControl?.errors?.['duplicate']) {
        const errors = { ...termNameControl.errors };
        delete errors['duplicate'];
        const hasOtherErrors = Object.keys(errors).length > 0;
        termNameControl.setErrors(hasOtherErrors ? errors : null);
      }
    });
  }

  private setupFormFromInputs(): void {
    const currentMode = this.mode();
    const currentTerm = this.term();
    
    this.formMode.set(currentMode);
    
    if (currentTerm && (currentMode === 'edit' || currentMode === 'clone')) {
      this.currentTerm.set(currentTerm);
      
      const relatedTerms = currentTerm.relatedTerms || [];
      const relatedTermIds = relatedTerms.map(term => term.id);
      
      const formData = {
        termName: currentMode === 'clone' ? `Clone of ${currentTerm.termName}` : currentTerm.termName,
        abbreviation: currentTerm.abbreviation ? currentTerm.abbreviation : '',
        definition: currentTerm.definition || '',
        synonyms: currentTerm.synonyms || [],
        relatedTerms: relatedTermIds,
        domains: currentTerm.domainTags || [],
        owner: currentTerm.owner || '',
        status: currentMode === 'clone' ? GlossaryStatus.DRAFT : currentTerm.glossaryStatus
      };
      
      this.glossaryForm.patchValue(formData);

      // Reload related terms to ensure current term is filtered out in edit mode
      if (currentMode === 'edit') {
        this.loadRelatedTerms();
      }
    } else {
      this.resetFormForCreate();
    }
  }

  private resetFormForCreate(): void {
    this.formMode.set('create');
    this.currentTerm.set(null);
    this.glossaryForm.reset({
      termName: '',
      abbreviation: '',
      definition: '',
      synonyms: [],
      relatedTerms: [],
      domains: [],
      owner: '',
      status: GlossaryStatus.DRAFT
    });
    
    Object.keys(this.glossaryForm.controls).forEach(key => {
      const control = this.glossaryForm.get(key);
      control?.markAsPristine();
      control?.markAsUntouched();
    });
  }

  protected onSubmit(): void {
    if (this.glossaryForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading.set(true);
    const formValue = this.glossaryForm.value;

    const termPayload: GlossaryTermPayload = {
      termName: formValue.termName,
      definition: formValue.definition,
      abbreviation: formValue.abbreviation ? formValue.abbreviation : undefined,
      synonyms: formValue.synonyms || undefined,
      relatedTermIds: formValue.relatedTerms?.map((termId: string) => {
        const currentOptions = this.relatedTermsOptions();
        const term = currentOptions.find(opt => opt.id === termId);
        return term?.id;
      }).filter(Boolean) || undefined,
      domainTags: formValue.domains?.filter(Boolean) || undefined,
      owner: formValue.owner || undefined,
      glossaryStatus: formValue.status
    };

    if (this.formMode() === 'edit') {
      const currentTerm = this.currentTerm();
      if (!currentTerm?.id) {
        console.error('No current term ID found for edit');
        this.isLoading.set(false);
        return;
      }
      
      this.glossaryService.updateGlossaryTerm(this.organizationId, this.projectId, currentTerm.id, termPayload)
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.showSuccessMessage(`The glossary term successfully updated.`);
            this.termSaved.emit({ action: 'edit', termName: termPayload.termName });
            this.onCancel();
          },
          error: (error) => {
            this.handleApiError(error);
          }
        });
    } else if (this.formMode() === 'clone')  {
        this.glossaryService.cloneGlossaryTerm(this.organizationId, this.projectId, termPayload as any)
          .pipe(finalize(() => this.isLoading.set(false)))
          .subscribe({
            next: () => {
              this.showSuccessMessage(`The glossary term successfully cloned.`);
              this.termSaved.emit({ action: 'clone' });
              this.onCancel();
            },
            error: (error) => {
              this.handleApiError(error);
            }
          });
    } else { // create
      this.glossaryService.createGlossaryTerm(this.organizationId, this.projectId, termPayload)
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.showSuccessMessage(`The glossary term successfully created.`);
            this.termSaved.emit({ action: 'create' });
            this.onCancel();
          },
          error: (error) => {
            this.handleApiError(error);
          }
        });
    }
  }

  protected onCancel(): void {
    this.resetFormForCreate();
    this.isLoading.set(false);
    this.selectedDomains.set([]);
    this.ngxSmartModalService.getModal('glossaryFormModal').close();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.glossaryForm.controls).forEach(key => {
      const control = this.glossaryForm.get(key);
      control?.markAsTouched();
    });
  }

  private parseCommaSeparatedString(value: string): string[] | undefined {
    if (!value?.trim()) return undefined;
    return value.split(',').map(item => item.trim()).filter(item => item.length > 0);
  }

  protected getFieldError(fieldName: string): string | null {
    const field = this.glossaryForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
      if (field.errors['maxlength']) return `${this.getFieldLabel(fieldName)} is too long`;
      if (field.errors['duplicate']) return field.errors['duplicate'].message;
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      termName: 'Term Name',
      abbreviation: 'Abbreviation',
      definition: 'Definition',
      synonyms: 'Synonyms',
      relatedTerms: 'Related Terms',
      domains: 'Domains',
      status: 'Status'
    };
    return labels[fieldName] || fieldName;
  }

  private showSuccessMessage(message: string): void {
    this.toastr.success(message, 'Yay, Successful!');
  }

  private handleApiError(error: any): void {
    if (error?.errors?.globalErrors && Array.isArray(error.errors.globalErrors)) {
      const globalErrors = error.errors.globalErrors;
      
      const duplicateError = globalErrors.find((err: any) => 
        err.code === 'api-design.x-venture.io.glossary.term-name-already-exists'
      );
      
      if (duplicateError?.userMessage) {
        const termNameControl = this.glossaryForm.get('termName');
        if (termNameControl) {
          termNameControl.setErrors({ 
            duplicate: { message: 'Term name already exists' }
          });
          termNameControl.markAsTouched();
        }
        return;
      }
      
      if (globalErrors.length > 0 && globalErrors[0].userMessage) {
        this.toastr.error(globalErrors[0].userMessage, 'Uh oh, Something went wrong.');
        return;
      }
    }
    
    if (error?.errors?.fieldsErrors && Array.isArray(error.errors.fieldsErrors)) {
      const fieldErrors = error.errors.fieldsErrors;
      if (fieldErrors.length > 0) {
        const firstError = fieldErrors[0];
        const message = firstError.userMessage || firstError.message 
        || 'Validation error occurred. Please check your input.';
        this.toastr.error(message, 'Uh oh, Something went wrong.');
        return;
      }
    }
    
    const message = this.formMode() === 'clone' 
      ? `We have encountered an error while cloning the glossary term. Please try again.` 
      : this.formMode() === 'edit'
      ? `We have encountered an error while updating the glossary term. Please try again.`
      : `We have encountered an error while creating the glossary term. Please try again.`;
    this.toastr.error(message, 'Uh oh, Something went wrong.');
  }

  protected get modalTitle(): string {
    const titles = {
      create: 'Create Glossary Term',
      edit: 'Edit Glossary Term',
      clone: 'Clone Glossary Term'
    };
    return titles[this.formMode()];
  }

  protected get modalSubtitle(): string {
    const subtitles = {
      create: 'Fill necessary info first',
      edit: 'Update necessary info',
      clone: 'All details are pre-filled and editable'
    };
    return subtitles[this.formMode()];
  }

  protected get submitButtonText(): string {
    const texts = {
      create: 'Create',
      edit: 'Update',
      clone: 'Create'
    };
    return texts[this.formMode()];
  }

  private loadRelatedTerms(): void {
    this.loadingRelatedTerms.set(true);
    this.glossaryService.getRelatedTerms(this.organizationId, this.projectId)
      .pipe(finalize(() => this.loadingRelatedTerms.set(false)))
      .subscribe({
        next: (terms) => {
          // Filter out the current term if in edit mode
          const filteredTerms = this.formMode() === 'edit' && this.currentTerm()?.id
            ? terms.filter(term => term.id !== this.currentTerm()?.id)
            : terms;
          
          this.relatedTermsOptions.set(filteredTerms);
        },
        error: (error) => {
          console.error('Error loading related terms:', error);
          this.relatedTermsOptions.set([]);
        }
      });
  }

  private loadOwners(): void {
    this.loadingOwners.set(true);
    
    forkJoin({
      members: this.organizationPeoplesService.getAllUsersByType(UserType.MEMBER).pipe(map(res => res.content || [])),
      admins: this.organizationPeoplesService.getAllUsersByType(UserType.ADMIN).pipe(map(res => res.content || [])),
      owners: this.organizationPeoplesService.getAllUsersByType(UserType.OWNER).pipe(map(res => res.content || []))
    }).subscribe({
      next: ({ members, admins, owners }) => {
        const allUsers = [...members, ...admins, ...owners];
        const sortedUsers = allUsers.sort((a, b) => a.userName.localeCompare(b.userName));
        this.ownerOptions.set(sortedUsers);
        this.loadingOwners.set(false);
      },
      error: (error: any) => {
        console.error('Error loading owners:', error);
        this.ownerOptions.set([]);
        this.loadingOwners.set(false);
      }
    });
  }

  private loadTags(): void {
    this.loadingTags.set(true);
    this.classificationService.getAllTags()
      .pipe(finalize(() => this.loadingTags.set(false)))
      .subscribe({
        next: (tags: Tag[]) => {
          this.tagsOptions.set(tags || []);
        },
        error: (err: Error) => {
          console.error('Error loading tags:', err);
          this.tagsOptions.set([]);
        }
      });
  }

  private loadSynonymsAndAbbreviations(): void {
    this.loadingSynonyms.set(true);
    this.loadingAbbreviations.set(true);

    forkJoin({
      synonyms: this.glossaryService.getSynonyms(this.organizationId),
      abbreviations: this.glossaryService.getAbbreviations(this.organizationId)
    }).pipe(
      finalize(() => {
        this.loadingSynonyms.set(false);
        this.loadingAbbreviations.set(false);
      })
    ).subscribe({
      next: (result) => {
        this.synonymsList.set(result.synonyms || []);
        this.abbreviationsList.set(result.abbreviations || []);
      },
      error: (err: Error) => {
        console.error('Error loading synonyms and abbreviations:', err);
        this.synonymsList.set([]);
        this.abbreviationsList.set([]);
      }
    });
  }

  protected abbreviationSearch = (term: string, item: string): boolean => {
    return item.toLowerCase().startsWith(term.toLowerCase());
  };

  protected hasExactMatch(value: string): boolean {
    return this.abbreviationsList().some(item => 
      item.toLowerCase() === value.toLowerCase()
    );
  }

  protected createNewAbbreviation(value: string): void {
    if (!this.hasExactMatch(value)) {
      const currentList = this.abbreviationsList();
      currentList.push(value);
      this.glossaryForm.get('abbreviation')?.setValue(value);
      if (this.abbreviationInput) {
        this.abbreviationInput.nativeElement.value = '';
      }
    }
  }

  protected isAbbreviationSelected(): boolean {
    return !!this.glossaryForm.get('abbreviation')?.value;
  }

  protected hasRelatedTermMatch(value: string): boolean {
    return this.relatedTermsOptions().some(item => item.name.toLowerCase() === value.toLowerCase());
  }

  protected createNewRelatedTerm(value: string): void {
    if (!this.hasRelatedTermMatch(value)) {
      const currentList = [...this.relatedTermsOptions()];
      this.relatedTermsOptions.set([...currentList, { id: value, name: value }]);
      const formControl = this.glossaryForm.get('relatedTerms');
      const currentValues = formControl?.value as string[] || [];
      formControl?.setValue([...currentValues, value]);
    }
  }

  protected isRelatedTermsSelected(): boolean {
    const value = this.glossaryForm.get('relatedTerms')?.value;
    return Array.isArray(value) && value.length > 0;
  }

  protected synonymsSearch = (term: string, item: string): boolean => {
    return item.toLowerCase().includes(term.toLowerCase());
  };

  protected hasSynonymMatch(value: string): boolean {
    return this.synonymsList().some(item => item.toLowerCase() === value.toLowerCase());
  }

  protected createNewSynonym(value: string): void {
    if (!this.hasSynonymMatch(value)) {
      const currentList = [...this.synonymsList()];
      this.synonymsList.set([...currentList, value]);
      const formControl = this.glossaryForm.get('synonyms');
      const currentValues = formControl?.value as string[] || [];
      formControl?.setValue([...currentValues, value]);
    }
  }

  protected isSynonymsSelected(): boolean {
    const value = this.glossaryForm.get('synonyms')?.value;
    return Array.isArray(value) && value.length > 0;
  }

  protected tagsSearch = (term: string, item: Tag): boolean => {
    return item.name.toLowerCase().includes(term.toLowerCase());
  };

  protected relatedTermsSearch = (term: string, item: { id: string; name: string }): boolean => {
    return item.name.toLowerCase().includes(term.toLowerCase());
  };

  protected hasTagMatch(value: string): boolean {
    return this.tagsOptions().some(item => item.name.toLowerCase() === value.toLowerCase());
  }

  protected createNewTag(value: string): void {
    if (!this.hasTagMatch(value)) {
      const newTag: Tag = {
        id: value,
        name: value,
        organizationId: this.organizationId
      };
      const currentOptions = [...this.tagsOptions()];
      this.tagsOptions.set([...currentOptions, newTag]);
      const formControl = this.glossaryForm.get('domains');
      const currentValues = formControl?.value as Tag[] || [];
      formControl?.setValue([...currentValues, newTag]);
    }
  }

  protected isTagsSelected(): boolean {
    const value = this.glossaryForm.get('domains')?.value;
    return Array.isArray(value) && value.length > 0;
  }
} 