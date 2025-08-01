import { Component, inject, signal, Input, OnChanges, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { DataCatalogService } from '@app/features/catalog/shared/services/data-catalog.service';
import { SessionStorageService } from '@app/shared/services/localStorage-management/sessionStorage.service';
import { NgClass } from '@angular/common';
import { ISource } from '@features/catalog/shared/model/ISource.interface';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { ProjectService } from '@project/services/project.service';
import { ProjectMember } from '@project/models/projectMember.interface';
import { HoverOverlayDirective } from '@app/shared/directives/hover-overlay.directive';
import { HtmlViewerComponent } from '@app/shared/components/html-viewer/html-viewer.component';
import { SAMPLE_DATA_MODELS, DataModel } from '../constants/dataModelValue';
import { DATA_SOURCE_TYPES } from '../constants/data-source-types';

@Component({
  selector: 'xapi-view-source',
  standalone: true,
  imports: [NgClass, XvuiButtonDirective, HoverOverlayDirective, HtmlViewerComponent],
  templateUrl: './view-source.component.html',
  styleUrl: './view-source.component.scss'
})
export class ViewSourceComponent implements OnChanges {
  private dataCatalogService = inject(DataCatalogService);
  private sessionStorageService = inject(SessionStorageService);
  private projectService = inject(ProjectService);

  description = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vitae tortor tristique, 
  various sapien sit amet, vestibulum metus. Curabitur suscipit luctus turpis suscipit volutpat. 
  Pellentesque semper, arcu quis dignissim aliquet, nibh magna porta massa, et rutrum arcu sapien in est. 
  Etiam porttitor, risus et semper euismod, purus ligula scelerisque leo, sit amet vehicula sapien leo, 
  sit amet vehicula scelerisque leo, sit amet vehicula scelerisque leo.`;

  showFullDescription = signal(false);
  @ViewChild('descRef') descRef!: ElementRef<HTMLSpanElement>;
  showReadMore = signal(false);

  status = 'Draft'; // or 'Approved'

  @Input() catalogId!: string;
  @Input() collectionId!: string;
  @Input() selectedSourceId!: string;
  @Input() projectId!: string;
  @Input() hasProjectCatalog!: boolean;

  sourceData = signal<ISource | undefined>(undefined);
  listOfProjectMembers = signal<ProjectMember[]>([]);
  isLoadMember = signal(false);
  isLoading = signal(true);

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['catalogId'] ||
      changes['collectionId'] ||
      changes['selectedSourceId'] ||
      changes['projectId'] ||
      changes['hasProjectCatalog']
    ) {
      this.getSourceData();
    }
  }

  getSourceData(): void {
    this.isLoading.set(true);
    const isProjectCatalog = this.projectId ? true : false;
    this.dataCatalogService.getSourceDataById(this.catalogId, this.collectionId, this.selectedSourceId, isProjectCatalog, this.projectId)
      .subscribe({
        next: (res) => {
          this.sourceData.set(res);
          this.checkDescriptionLength();
          if (res.businessOwners?.length > 0 || res.technicalOwners?.length > 0) {
        
            this.getProjectMembersDetails(this.projectId);
          }
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
  }

  getProjectMembersDetails(projectId: string): void {
    let selectedProjectId = projectId;
    if (!projectId) {
      selectedProjectId = this.sourceData()?.projectId || '';
    }
    this.isLoadMember.set(true);
    this.projectService.getAllMemberFromProject(selectedProjectId, 0, 99)
      .subscribe((res) => {
        this.listOfProjectMembers.set(res.content);
        this.isLoadMember.set(false);
      }, error => {
        this.isLoadMember.set(false);
      });
  }

  getMemberDetails(userId: string): ProjectMember | undefined {
    return this.listOfProjectMembers().find(member => member.uniqueIdentifier === userId);
  }

  checkDescriptionLength(): void {
    if (this.descRef) {
      this.showReadMore.set(this.descRef.nativeElement.scrollHeight > this.descRef.nativeElement.clientHeight);
    }
  }

  ngAfterViewInit() {
    this.checkDescriptionLength();
  }

  // Example uploadedFiles array (replace with your actual data source)
  uploadedFiles: any[] = [];

  downloadFile(file: any): void {
    if (file.attachmentUrl) {
      window.open(file.attachmentUrl, '_blank');
    }
  }

  openUrl(url: string): void {
    if (url) {
      window.open(url, '_blank');
    }
  }

  getDataModelInfo(): DataModel | undefined {
    return SAMPLE_DATA_MODELS.find(model => model.id === this.selectedSourceId);
  }

  getDataModelDetails(modelId: string): DataModel | undefined {
    return SAMPLE_DATA_MODELS.find(model => model.id === modelId);
  }

  getDataSourceTypeName(typeValue: string): string {
    const sourceType = DATA_SOURCE_TYPES.find(type => type.value === typeValue);
    return sourceType ? sourceType.name : typeValue;
  }
}
