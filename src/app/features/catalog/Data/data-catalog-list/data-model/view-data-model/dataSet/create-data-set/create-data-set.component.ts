import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Component, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, finalize, forkJoin, map } from 'rxjs';
import { 
  XvuiButtonDirective, 
  XvuiInputComponent, 
  XvuiLabelDirective, 
  XvuiTextAreaComponent 
} from '@x-venture/xv-ui-kit';
import { DataSetType } from '../../model/dataSetType.enum';
import { DataSet } from '../../model/dataSet.interface';
import { Tag } from '@app/features/organization/classification/models/tag.interface';
import { Member } from '@app/features/organization/models/user/member.interface';
import { UserType } from '@app/features/organization/models/org-details.types';
import { AuthService } from '@app/core/auth/auth.service';
import { ClassificationService } from '@app/features/organization/classification/service/classification.service';
import { OrganizationPeoplesService } from '@app/features/organization/services/organization.-peoples.service';
import { SchemaService } from '../../service/schema.service';
import { DataSetService } from '../../service/dataSet.service';

@Component({
  selector: 'xapi-create-data-set',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiInputComponent,
    XvuiLabelDirective,
    NgSelectModule,
    XvuiTextAreaComponent
  ],
  templateUrl: './create-data-set.component.html',
  styleUrl: './create-data-set.component.scss'
})
export class CreateDataSetComponent implements OnInit {
  @ViewChild('tagsSelect') tagsSelect!: NgSelectComponent;
  @ViewChild('tagsInput') tagsInput!: ElementRef<HTMLInputElement>;

  @Input() ctx: any;
  @Input() projectId: string = '';
  @Input() catalogueId: string = '';
  @Input() collectionId: string = '';
  @Input() dataModelId: string = '';
  @Input() isEditMode = false;
  @Input() dataSet: DataSet | null = null;

  public createDataSetForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9 _-]+$/)]),
    dataSetType: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.maxLength(255)]),
    schemaName: new FormControl(''),
    tags: new FormControl(),
    assignee: new FormControl(''),
  });
  public dataSetTypes = [
    {value: DataSetType.TABLE, label: 'Table'},
    {value: DataSetType.FILE, label: 'File'},
    {value: DataSetType.STREAM, label: 'Stream'},
  ];
  public isNameDuplicate: boolean = false;
  public isNameDuplicateChecking: boolean = false;
  public isTagsLoading: boolean = false;
  public tagsOptions: Tag[] = [];
  public isSchemaLoading: boolean = false;
  public schemaOptions: string[] = [];
  public isMembersLoading: boolean = false;
  public membersOptions: Member[] = [];
  public isDataSubmitting: boolean = false;

  private readonly toastr = inject(ToastrService);
  private readonly authService = inject(AuthService);
  private readonly classificationService = inject(ClassificationService);
  private readonly organizationPeoplesService = inject(OrganizationPeoplesService);
  private readonly dataSetService = inject(DataSetService);
  private readonly schemaService = inject(SchemaService);
  private readonly router = inject(Router);

  protected get organizationId(): string {
    return this.authService.getOrHandleOrgId();
  }

  ngOnInit(): void {
    if (this.projectId && this.catalogueId && this.collectionId && this.dataModelId) {
      this.loadTags();
      this.loadSchemas();
      this.loadMembers();
    }

    if (this.isEditMode && this.dataSet) {
      this.createDataSetForm.patchValue({
        name: this.dataSet.name,
        description: this.dataSet.description,
        dataSetType: this.dataSet.type,
        tags: this.dataSet.tags
      });
    }
  }

  ngAfterViewInit(): void {
    this.createDataSetForm.get('name')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe(value => {
        if (this.isEditMode && this.dataSet?.name === value) {
          return;
        }

        this.isNameDuplicateChecking = true;
        this.dataSetService.validateDataSetName(
          this.projectId, 
          this.catalogueId, 
          this.collectionId, 
          this.dataModelId, 
          value || ''
        )
        .pipe(finalize(() => this.isNameDuplicateChecking = false))
        .subscribe({
          next: (data) => {
            this.isNameDuplicate = !data.available;
          }, 
          error: (error) => {
            this.isNameDuplicate = true;
          }
      });
    });
  }

  loadTags(): void {
    this.isTagsLoading = true;
    this.classificationService.getAllTags()
      .pipe(finalize(() => this.isTagsLoading = false))
      .subscribe({
        next: (tags: Tag[]) => {
          this.tagsOptions = tags || [];
        },
        error: (err: Error) => {
          console.error('Error loading tags:', err);
          this.tagsOptions = [];
        }
      });
  }

  loadSchemas(): void {
    this.isSchemaLoading = true;
    this.schemaService.getAllSchemas(
      this.projectId,
      this.catalogueId,
      this.collectionId,
      this.dataModelId
    )
    .pipe(finalize(() => this.isSchemaLoading = false))
    .subscribe({
      next: (schemas: string[]) => {
        this.schemaOptions = schemas || [];
      },
      error: (err: Error) => {
        console.error('Error loading schemas:', err);
        this.schemaOptions = [];
      }
    });
  }

  tagsSearch = (term: string, item: Tag): boolean => {
    return item.name.toLowerCase().includes(term.toLowerCase());
  };

  createNewTag(value: string): void {
    if (!this.hasTagMatch(value)) {
      const newTag: Tag = {
        id: value,
        name: value,
        organizationId: this.organizationId
      };
      const currentOptions = [...this.tagsOptions];
      this.tagsOptions = [...currentOptions, newTag];
      const formControl = this.createDataSetForm.get('tags');
      const currentValues = formControl?.value as Tag[] || [];
      formControl?.setValue([...currentValues, newTag]);
    }
  }

  hasTagMatch(value: string): boolean {
    return this.tagsOptions.some(item => item.name.toLowerCase() === value.toLowerCase());
  }

  isTagsSelected(): boolean {
    const value = this.createDataSetForm.get('tags')?.value;
    return Array.isArray(value) && value.length > 0;
  }

  loadMembers(): void {
    this.isMembersLoading = true;
    forkJoin({
      members: this.organizationPeoplesService.getAllUsersByType(UserType.MEMBER).pipe(map(res => res.content || [])),
      admins: this.organizationPeoplesService.getAllUsersByType(UserType.ADMIN).pipe(map(res => res.content || [])),
      owners: this.organizationPeoplesService.getAllUsersByType(UserType.OWNER).pipe(map(res => res.content || []))
    }).subscribe({
      next: ({ members, admins, owners }) => {
        const allUsers = [...members, ...admins, ...owners];
        const sortedUsers = allUsers.sort((a, b) => a.userName.localeCompare(b.userName));
        this.membersOptions = sortedUsers;
        this.isMembersLoading = false;

        if (this.isEditMode) {
          this.filterAssignee();
        }
      },
      error: (error: any) => {
        console.error('Error loading owners:', error);
        this.membersOptions = [];
        this.isMembersLoading = false;
      }
    });
  }

  groupByFirstLetter = (item: Member) => {
    return item?.userName?.[0]?.toLowerCase() || '';
  };

  isDisabled(): boolean {
    return this.isNameDuplicateChecking || this.isNameDuplicate || !this.createDataSetForm.valid || this.isDataSubmitting;
  }

  onSubmit(): void {
    const data = {
      name: this.createDataSetForm.value.name,
      description: this.createDataSetForm.value.description,
      type: this.createDataSetForm.value.dataSetType,
      schema: this.createDataSetForm.value.schemaName,
      tags: this.createDataSetForm.value.tags,
      assignee: this.createDataSetForm.value.assignee
    }

    const $createDataSet = this.dataSetService.createDataSet(this.projectId, this.catalogueId, this.collectionId, this.dataModelId, data);
    const $editDataSet = this.dataSetService.editDataSet(this.projectId, this.catalogueId, this.collectionId, this.dataModelId, this.dataSet?.id!, this.dataSet?.etag || 0, data);
    const apiCalls = this.isEditMode ? [$editDataSet] : [$createDataSet];
    
    this.isDataSubmitting = true;
    forkJoin(apiCalls)
    .pipe(finalize(() => this.isDataSubmitting = false))
    .subscribe({
      next: (response: any) => {
        this.ctx.close();
        // this.router.navigate([NavigateTo.DATA_SET]);
        // this.actionItems.set([
        //       {
        //         label: organizationName,
        //         route: '',
        //         openLegacy: true,
        //       },
        //       {
        //         label: 'Glossary',
        //         route: NavigateTo.GLOSSARY,
        //       },
        //     ]);
        //     this.breadcrumbService.setItems(this.actionItems());
        if (this.isEditMode) {
          this.toastr.success(`The dataset successfully updated.`, `Yay, Successful!`);
        } else {
          this.toastr.success(`The dataset successfully created.`, `Yay, Successful!`);
        }
      },
      error: (error: any) => {
        console.error('Error creating data set:', error);
        if (this.isEditMode) {
          this.toastr.error(`We have encountered an error while updating data set. Please try again.`, `Uh oh, Something went wrong.`);
        } else {
          this.toastr.error(`We have encountered an error while creating data set. Please try again.`, `Uh oh, Something went wrong.`);
        }
      }
    })
  }

  filterAssignee(): void {
    const member = this.membersOptions.filter(member => member.userId === this.dataSet?.assignee)[0];
    
    if (member) {
      this.createDataSetForm.patchValue({
        assignee: member.userId
      });
    }
  }
}
