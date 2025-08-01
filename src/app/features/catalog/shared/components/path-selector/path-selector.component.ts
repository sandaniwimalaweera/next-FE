import { Component, input, signal, Output, EventEmitter, OnChanges, SimpleChanges, inject, computed, output } from '@angular/core';
import { Project } from '@app/features/project/models/project-details.interface';
import { AllProjectList } from '@app/features/project/store/allProjectList';
import { HoverOverlayDirective } from '@app/shared/directives/hover-overlay.directive';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalService } from 'ngx-smart-modal';
import { ApiCatalogService } from '../../services/api-catalog.service';
import { map } from 'rxjs';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'xapi-path-selector-shimmer',
  standalone: true,
  template: `
  @for (item of [1,2,3,4,5]; track item) {
    <div class="flex items-center py-2 px-3">
      <div class="w-6 h-6 rounded-full bg-gray-200 animate-pulse mr-3"></div>
      <div class="flex-1 space-y-2">
        <div class="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
        <div class="h-3 bg-gray-100 rounded animate-pulse w-1/2"></div>
      </div>
    </div>
  }
  `,
  styles: [`
    .animate-pulse {
      animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
  `]
})
export class PathSelectorShimmerComponent {}

@Component({
  selector: 'xapi-path-selector',
  standalone: true,
  imports: [XvuiButtonDirective, HoverOverlayDirective, PathSelectorShimmerComponent, JsonPipe],
  templateUrl: './path-selector.component.html',
  styleUrl: './path-selector.component.scss'
})
export class PathSelectorComponent implements OnChanges{
  public projectId = signal('');
  public organizationName = input<string>('');
  public allProject = input.required<Project[]>();
  public selectedPath = signal<string>('');

  public isProjectSelected =  input<boolean>(false);
  public selectedProjectId = input<string>('');

  selectdCatalogEmitData = output<{catalogId:string, catalogName:string, catalogType:string}>();
  selectedCollectionEmitData = output<string>();

  public listOfCatalogData = signal<IListOfCatalogData[]>([]);
  public selectedItemList = signal<{name: string, id: string, type: string}[]>([]);
  public loaderForGetingData = signal<boolean>(false);
  public selectedCatalog = signal<string>('');
  public selectedCollection = signal<string>('');
  public currentLevelOfItem = signal<number>(1);
  public currentItem = signal<IListOfCatalogData | null>(null);
  public isCatalogLoading = signal<boolean>(false);
  public selectedCatalogType = signal<string>('');


  public breadcrumbList = signal<{name: string, id: string, type: string}[]>([]);


  public allprojectService = inject(AllProjectList);
  private apiCatalogService = inject(ApiCatalogService);

  public isLoadAllProject = computed(() => this.allprojectService.getIsAllProjectLoading()());
  public currentListOfCatalogData = computed(() => this.listOfCatalogData().filter(item => item.level === this.currentLevelOfItem()));

  constructor(private modalService: NgxSmartModalService) {}

  selectPath(path: string, id: string): void {
    if (path === 'Organization Catalog') {
      this.loaderForGetingData.set(true);
      this.apiCatalogService.getCatalogDetails('')
      .pipe(map((response) => response.content))
      .subscribe((res) => {
        this.selectedItemList.update((prev) => [...prev, {name: this.organizationName(), id: res[0].id, type:'organization catalog'}]);
        this.loaderForGetingData.set(false);
      });
    }
    this.selectedPath.set(path);
  }

  cancel(): void {
    this.modalService.close('pathSelector');
  }

  createHere(): void {
    // Emit the selected path and close modal
    this.selectdCatalogEmitData.emit({
      catalogId: this.selectedCatalog(),
      catalogName: this.currentItem()?.name || '',
      catalogType: this.selectedCatalogType()
    });
    this.selectedCollectionEmitData.emit(this.selectedCollection());
    this.modalService.close('pathSelector');
  }
  getCurrentProject(): Project | null {
    return this.allProject().find(project => project.id === this.selectedProjectId()) || null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes) {
      if(this.selectedProjectId() && this.allProject().length > 0){
        this.listOfCatalogData.set([]);
          const listData: IListOfCatalogData[] = [
            {
              name: this.organizationName(),
              id: '',
              type: 'organization catalog',
              level: 1
            },{
              name: this.getCurrentProject()?.name || '',
              id: this.getCurrentProject()?.id || '',
              type: 'project catalog',
              level: 1
            }
          ];
          this.listOfCatalogData.update((prev) => [...prev, ...listData]);
      }else if(this.allProject().length > 0){
        this.listOfCatalogData.set([]);
        const listData: IListOfCatalogData[] = [
          {
            name: this.organizationName(),
            id: '',
            type: 'organization catalog',
            level: 1
          }
        ];
        const allProjectData = this.allProject().map((project) => ({
          name: project.name,
          id: project.id,
          type: 'project catalog',
          level: 1
        }));
        this.listOfCatalogData.update((prev) => [...prev, ...listData, ...allProjectData]);
      }
      // this.selectedPath.set(this.organizationName());
    }

    if(changes['selectedProjectId']){
      if (this.selectedProjectId() && this.isProjectSelected()) {
      this.apiCatalogService.getCatalogDetails(this.selectedProjectId())
      .pipe(map((response) => response.content))
      .subscribe((res) => {

        this.selectedCatalog.set(res[0].id);
        this.currentItem.set({
          name: this.allProject().find(project => project.id === this.selectedProjectId())?.name || '',
          id: this.selectedProjectId(),
          type: 'project catalog',
          level: 1
        });
        this.selectedCatalogType.set('project catalog');

        this.selectedCollection.set(res[0].rootCollectionId);
        this.listOfCatalogData.update(items => {
          const itemIndex = items.findIndex(item => item.id === this.selectedProjectId());
          if (itemIndex !== -1) {
            const updatedItems = [...items];
            updatedItems[itemIndex] = { ...items[itemIndex], catalogId: res[0].id };
            return updatedItems;
          }
          return items;
        });

        this.selectdCatalogEmitData.emit({
          catalogId: this.selectedCatalog(),
          catalogName: this.currentItem()?.name || '',
          catalogType: this.selectedCatalogType()
        });
        this.selectedCollectionEmitData.emit(this.selectedCollection());
        });
      }else{
        this.apiCatalogService.getCatalogDetails('')
        .pipe(map((response) => response.content))
        .subscribe((res) => {
  
          this.selectedCatalog.set(res[0].id);
          this.currentItem.set({
            name: this.organizationName(),
            id: '',
            type: 'organization catalog',
            level: 1
          });
          this.selectedCatalogType.set('organization catalog');
  
          this.selectedCollection.set(res[0].rootCollectionId);
          this.listOfCatalogData.update(items => {
            const itemIndex = items.findIndex(item => item.id === this.selectedProjectId());
            if (itemIndex !== -1) {
              const updatedItems = [...items];
              updatedItems[itemIndex] = { ...items[itemIndex], catalogId: res[0].id };
              return updatedItems;
            }
            return items;
          });
  
          this.selectdCatalogEmitData.emit({
            catalogId: this.selectedCatalog(),
            catalogName: this.currentItem()?.name || '',
            catalogType: this.selectedCatalogType()
          });
          this.selectedCollectionEmitData.emit(this.selectedCollection());
          });
      }

     
    }
  }

  selectedCatalogData(item: IListOfCatalogData): void {
    this.currentItem.set(item);
    this.currentLevelOfItem.set(item.level + 1);
    if (item.type === 'organization catalog') {
      this.selectedCatalogType.set('organization catalog');
      this.isCatalogLoading.set(true);
      this.apiCatalogService.getCatalogDetails('')
      .pipe(map((response) => response.content))
      .subscribe((res) => {
          item.catalogId = res[0].id;
          this.selectedCatalog.set(res[0].id);
          this.selectedCollection.set(res[0].rootCollectionId);
          this.isCatalogLoading.set(false);
      });
    }else if (item.type === 'project catalog') {
      this.selectedCatalogType.set('project catalog');
      this.isCatalogLoading.set(true);
      this.apiCatalogService.getCatalogDetails(item.id)
      .pipe(map((response) => response.content))
      .subscribe((res) => {
        item.catalogId = res[0].id;
        this.selectedCatalog.set(res[0].id);
        this.selectedCollection.set(res[0].rootCollectionId);
        this.isCatalogLoading.set(false);
      });
    }

    this.breadcrumbList.update((prev) => [...prev, {name: item.name, id: item.id, type: item.type}]);
  }

  backToPrevious(): void {
    this.breadcrumbList.update((prev) => prev.slice(0, -1));
    this.currentLevelOfItem.set(this.currentItem()?.level || 1);
    this.currentItem.set(null)
    
  }
}

export interface IListOfCatalogData {
  name: string;
  id: string;
  type: string;
  level: number;
  catalogId?: string;
}
