import { CommonModule } from '@angular/common';
import { Component, inject, input, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SourceSystem } from '@app/features/catalog/shared/model/ICatalog.interface';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { DataCatalogService } from '@features/catalog/shared/services/data-catalog.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { XvuiButtonDirective, XvuiMenuComponent, XvuiMenuTriggerForDirective } from '@x-venture/xv-ui-kit';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { getSourceTypeName } from '../../../source/constants/data-source-types';
import { DataModelService } from '../../shared/data-model.service';

@Component({
  selector: 'xapi-link-source',
  standalone: true,
  imports: [
    EmptyResponseComponent,
    CommonModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    XvuiButtonDirective,
    XvuiMenuComponent,
    XvuiMenuTriggerForDirective
  ],
  templateUrl: './link-source.component.html',
  styleUrl: './link-source.component.scss'
})
export class LinkSourceComponent implements OnInit {
  public organizationId = input.required<string>();
  public projectId = input.required<string>();
  public relatedProjectId = input.required<string>();
  public catalogId = input.required<string>();
  public collectionId = input.required<string>();
  public dataModelId = input.required<string>();
  
  private readonly dataCatalogService = inject(DataCatalogService);
  private readonly dataModelService = inject(DataModelService);
  private readonly toastrService = inject(ToastrService);

  protected sourceSystems: SourceSystem[] = [];
  protected linkedSources: SourceSystem[] = [];
  protected selectedSources: string[] = [];
  protected tempSelectedSources: string[] = [];
  protected filteredSources = signal<SourceSystem[]>([]);
  protected searchControl = new FormControl('');
  protected isLoadingSourceSystems = signal(false);
  protected isUpdating = signal(false);
  protected etag = signal<string>('');

  protected readonly EmptyResponseType = EmptyResponseType;
  protected readonly getSourceTypeName = getSourceTypeName;

  @ViewChild('sourceMenu') sourceMenu!: XvuiMenuComponent;

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      ).subscribe(term => {
        if (!term) {
          this.filteredSources.set(this.sourceSystems);
          return;
        }
        const searchTerm = term.toLowerCase().trim();
        const filtered = this.sourceSystems.filter(source => 
          source.name.toLowerCase().includes(searchTerm)
        );
        this.filteredSources.set(filtered);
      });
  }

  ngOnInit() {
    this.getSourceSystems();
  }

  private getSourceSystems(): void {
    if (!this.relatedProjectId()) return;
    
    this.isLoadingSourceSystems.set(true);
    this.dataCatalogService.getSourceSystems(this.relatedProjectId())
      .subscribe({
        next: (response) => {
          this.sourceSystems = response;
          this.filteredSources.set(response);
          this.searchControl.setValue('');
          this.isLoadingSourceSystems.set(false);

          this.getLinkedSources();
        },
        error: () => {
          this.toastrService.error('Failed to fetch source systems');
          this.isLoadingSourceSystems.set(false);
        }
      });
  }

  private getLinkedSources(): void {
    this.dataModelService.getLinkedSources(
      this.organizationId(),
      this.projectId(),
      this.catalogId(),
      this.collectionId(),
      this.dataModelId()
    ).subscribe({
      next: (response) => {
        this.etag.set(response.etag);
        this.selectedSources = [...response.sourceIds];
        this.tempSelectedSources = [...response.sourceIds];
        this.updateLinkedSourceDetails(response.sourceIds);
      },
      error: () => {
        console.error('Failed to fetch linked sources');
      }
    });
  }

  private updateLinkedSourceDetails(linkedSourceIds: string[]): void {
    this.linkedSources = linkedSourceIds
      .map(id => this.sourceSystems.find(system => system.sourceVersionId === id))
      .filter((source): source is SourceSystem => source !== undefined);
  }

  isSourceSelected(source: SourceSystem): boolean {
    return this.tempSelectedSources.includes(source.sourceVersionId);
  }

  onSourceSelectionChange(source: SourceSystem, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      this.tempSelectedSources.push(source.sourceVersionId);
    } else {
      const index = this.tempSelectedSources.indexOf(source.sourceVersionId);
      if (index > -1) {
        this.tempSelectedSources.splice(index, 1);
      }
    }
  }

  onSubmit(): void {
    this.isUpdating.set(true);
    this.dataModelService.updateLinkedSources(
      this.organizationId(),
      this.projectId(),
      this.catalogId(),
      this.collectionId(),
      this.dataModelId(),
      this.tempSelectedSources,
      this.etag()
    ).subscribe({
      next: () => {
        this.selectedSources = [...this.tempSelectedSources];
        this.toastrService.success('The data model successfully updated', 'Yay, Successful!');
        this.sourceMenu.closed.emit();
        this.isUpdating.set(false);
        this.getLinkedSources();
      },
      error: () => {
        this.toastrService.error(
          'We have encountered an error while updating the data model. Please try again.',
          'Uh oh, Something went wrong.');
        this.isUpdating.set(false);
        this.getLinkedSources();
      }
    });
  }

  onRemoveItem(sourceId: string): void {
    const updatedSources = this.selectedSources.filter(id => id !== sourceId);
    this.tempSelectedSources = [...updatedSources];
    this.onSubmit();
  }

  get isSubmitDisabled(): boolean {
    return this.isUpdating() || 
           JSON.stringify(this.selectedSources.sort()) === JSON.stringify(this.tempSelectedSources.sort());
  }
}
