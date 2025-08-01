import { CommonModule, JsonPipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { XvuiButtonDirective, XvuiInputComponent, XvuiLabelDirective, XvuiTextAreaComponent } from '@x-venture/xv-ui-kit';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { SchemaType } from '../../model/schemaType.enum';
import { NgxSmartModalComponent } from 'ngx-smart-modal';
import { Schema, SchemaResponse } from '../../model/schema.interface';
import { SchemaService } from '../../service/schema.service';
import { ClassificationService } from '@app/features/organization/classification/service/classification.service';
import { Tag } from '@app/features/organization/classification/models/tag.interface';
import { ToastrService } from 'ngx-toastr';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'xapi-create-schema',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiInputComponent,
    XvuiLabelDirective,
    NgSelectModule,
    XvuiTextAreaComponent,
    JsonPipe
  ],
  templateUrl: './create-schema.component.html',
  styleUrl: './create-schema.component.scss'
})
export class CreateSchemaComponent implements OnInit, OnChanges, OnDestroy {
  @Input() createModel!: NgxSmartModalComponent;
  @Input() isEditMode = false;
  @Input() editData!: string | null;
  @Input() catalogId: string = '';
  @Input() collectionId: string = '';
  @Input() dataModeVersionlId: string = '';
  @Input() projectId: string = '';
  @Input() tagsOptions: Tag[] = [];

  @Output() onSchemaCreated = new EventEmitter<Schema>();
  @Output() onSchemaUpdated = new EventEmitter<Schema>();

  // @ViewChild('tagsSelect') tagsSelect!: NgSelectComponent;

  isLoading = false;
  nameError: string = '';
  private currentVersion: string = '';
  private destroy$ = new Subject<void>();

  schemaTypes = [
    {value: SchemaType.RELATIONAL, label: 'Relational'},
    {value: SchemaType.GRAPH, label: 'Graph'},
    {value: SchemaType.DOCUMENT, label: 'Document'},
  ];

  createSchemaForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    schemaType: new FormControl(''),
    tags: new FormControl<string[]>([]),
  });

  private classificationService = inject(ClassificationService);
  private schemaService = inject(SchemaService);
  private toasterService = inject(ToastrService);

  ngOnInit() {
    if(!this.isEditMode){
      this.createSchemaForm.get('schemaType')?.setValue(SchemaType.RELATIONAL);
    }

    // Subscribe to name changes for validation
    this.createSchemaForm.get('name')?.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(name => {
        if (name && name.trim()) {
          this.validateSchemaName(name);
        } else {
          this.nameError = '';
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editData'] && this.isEditMode && this.editData) {
      this.getSchemaById();
    }
  }

  getSchemaById() {
    this.schemaService.getSchemaById(this.projectId, this.catalogId, this.collectionId, this.dataModeVersionlId, this.editData || '')
      .subscribe({
        next: (response) => {
          this.createSchemaForm.patchValue({
            name: response.name,
            schemaType: response.type,
            tags: response.tags,
            description: response.description
          });
          // Store the version for update
          this.currentVersion = response.etag.toString();
        },
        error: (error) => {
          this.toasterService.error('We have encountered an error while fetching details. Please try again.', 'Uh oh, Something went wrong.');
        }
      });
  }

  private validateSchemaName(name: string) {
    this.schemaService.validateSchemaName(
      this.projectId,
      this.catalogId,
      this.collectionId,
      this.dataModeVersionlId,
      name
    ).subscribe({
      next: () => {
        this.nameError = '';
      },
      error: (error) => {
        this.nameError = 'This schema name already exists. Please choose a different name.';
      }
    });
  }

  onSubmit() {
    if (this.createSchemaForm.valid && !this.nameError) {
      const schema: Schema = {
        name: this.createSchemaForm.value.name || '',
        description: this.createSchemaForm.value.description || '',
        type: this.createSchemaForm.value.schemaType || '',
        tags: this.createSchemaForm.value.tags || []
      };

      if (this.isEditMode && this.editData) {
        this.updateSchema(schema);
      } else {
        this.createSchema(schema);
      }
    }
  }

  private createSchema(schema: Schema) {
    this.isLoading = true;
    this.schemaService.createSchema(this.projectId, this.catalogId, this.collectionId, this.dataModeVersionlId, schema)
      .subscribe({
        next: (response) => {
          this.toasterService.success('The schema successfully created', 'Yay, Successful!');
          this.onCancel();
          this.onSchemaCreated.emit(schema);
        },
        error: (error) => {
          this.toasterService.error('We have encountered an error while creating schema. Please try again.', 'Uh oh, Something went wrong.');
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  private updateSchema(schema: Schema) {
    if (!this.editData) return;
    
    this.isLoading = true;
    this.schemaService.updateSchema(
      this.projectId,
      this.catalogId,
      this.collectionId,
      this.dataModeVersionlId,
      this.editData,
      schema,
      this.currentVersion
    ).subscribe({
      next: () => {
        this.toasterService.success('The schema successfully updated', 'Yay, Successful!');
        this.onCancel();
        this.onSchemaCreated.emit(schema);
      },
      error: (error) => {
        this.toasterService.error('We have encountered an error while updating schema. Please try again.', 'Uh oh, Something went wrong.');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  onCancel(): void {
    this.createModel.close();
    this.createSchemaForm.reset();
    this.currentVersion = '';
    this.createSchemaForm.get('schemaType')?.setValue( SchemaType.RELATIONAL);
  }

  get isTagsSelected(): boolean {
    return (this.createSchemaForm.get('tags')?.value?.length || 0) > 0;
  }

  getItemNames(items: Tag[]): string {
    if (!items || items.length === 0) return '';
    if (items.length <= 2) {
      return items.map(item => item.name).join(', ');
    }
    return `${items[0].name} +${items.length - 1}`;
  }

  onSearch(item: any) {
    console.log('search called' + item.term);
  }

  testSearch(term: string, item: any) {
    return item.name.toLowerCase().includes(term.toLowerCase());
}

}
