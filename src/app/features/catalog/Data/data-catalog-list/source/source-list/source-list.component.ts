import { CommonModule } from '@angular/common';
import {Component, inject, input, OnInit, signal, ViewChild, Input, Output, EventEmitter, OnChanges, SimpleChanges} from '@angular/core';
import {DataCatalogService} from "@features/catalog/shared/services/data-catalog.service";
import {ProjectDataService} from "@project/store/projectData.service";
import {environment} from "@environments/environment";
import {DashboardMessageEvent} from "@organization/models/post-message-event-model/org-dashboard-data";
import {SessionStorageService} from "@services/localStorage-management/sessionStorage.service";
import {ApiCatalogService} from "@features/catalog/shared/services/api-catalog.service";
import {forkJoin, map, mergeMap, tap, finalize} from "rxjs";
import {
  XvuiIconButtonComponent,
  XvuiMenuComponent,
  XvuiMenuItemDirective,
  XvuiMenuTriggerForDirective,
  XvuiButtonDirective
} from "@x-venture/xv-ui-kit";
import {ISource} from "@features/catalog/shared/model/ISource.interface";
import {UserService} from "@services/public-service/user.service";
import {NgxSmartModalComponent, NgxSmartModalModule} from "ngx-smart-modal";
import {ConfirmationPopupComponent} from "@components/confirmation-popup/confirmation-popup.component";
import {ToastrService} from "ngx-toastr";
import {PaginationComponent} from "@components/pagination/pagination.component";
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { ViewSourceComponent } from '../view-source/view-source.component';
import { CardShimmerComponent } from '@app/shared/components/card-shimmer/card-shimmer.component';
import { DATA_SOURCE_TYPES } from '../constants/data-source-types';
import { SourceTypePipe } from '@app/features/catalog/shared/pipe/source-type.pipe';
import { UserType } from '@app/features/organization/models/org-details.types';

@Component({
  selector: 'xapi-source-list',
  standalone: true,
  imports: [CommonModule, XvuiIconButtonComponent,
     XvuiMenuTriggerForDirective, XvuiMenuComponent, XvuiMenuItemDirective,
      NgxSmartModalModule, ConfirmationPopupComponent, 
      PaginationComponent,
    EmptyResponseComponent, ViewSourceComponent, XvuiButtonDirective, CardShimmerComponent,
    SourceTypePipe],
  templateUrl: './source-list.component.html',
  styleUrl: './source-list.component.scss'
})
export class SourceListComponent implements OnInit, OnChanges{
 
  private dataCatalogService = inject(DataCatalogService);
  private projectDataService = inject(ProjectDataService);
  private sessionStorageService = inject(SessionStorageService);
  private apiCatalogService = inject(ApiCatalogService);
  private userService = inject(UserService);
  private toaster = inject(ToastrService);
  public selectedSource = signal<ISource | null>(null);
  public isLoadDeleteSource = signal(false);
  // public projectId = signal('');
  // public catalogId = signal('');
  // public collectionId = signal('');
  public showViewSource = signal(false);
  public isLoading = signal(true);


  displayType = input<string>('grid');
  projectId = input<string>('');
  catalogId = input<string>('');
  collectionId = input<string>('');
  userOrganizationAssociation = input<string>('');


  public UserType = UserType;
  public dataSources = signal<ISource[]>([]);
  public totalSources = signal(0);
  public pageSize = signal(8);
  // public displayType = input<string>('grid');
  public emptyResponseImage = EmptyResponseType;

  @ViewChild('deleteSourceModal') deleteSourceModal!: NgxSmartModalComponent;
  @Output() totalSourcesCount = new EventEmitter<number>();

  ngOnInit(): void {
    setInterval(() => {
      this.observeSouceCreated()
    },1000);
    this.totalSourcesCount.emit(this.totalSources());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['catalogId'] || changes['collectionId'] || changes['projectId']) {
      console.log('changes', changes);
      console.log('this.catalogId()', this.catalogId());
      console.log('this.collectionId()', this.collectionId());
      console.log('this.projectId()', this.projectId());
      if (this.catalogId() || this.collectionId() || this.projectId()) {
        this.getAllDataSources(0);
      }
    }
  }

  getAllDataSources(pageNumber: number){
    this.isLoading.set(true);
    this.dataSources.set([]);
    const data = {
      creators: [],
      collections: [],
      projects: []
    }
    this.dataCatalogService.getAllSource(
      this.catalogId(),
      this.collectionId(),
      data, pageNumber, this.pageSize(), this.projectId()
    ).pipe(
      tap(sources => {
        this.totalSources.set(sources.totalElements)
        this.totalSourcesCount.emit(sources.totalElements);
      }),
      mergeMap((resp) => {
        const avatarRequests = resp.content.map((item) => {
          const memberID = [{ platformUserId: item.createBy.uid }];
          return this.userService.getBulkAvatar(memberID).pipe(
            tap((avatarData) => {
              item.profile = avatarData[0]?.avatar;
            }),
            map(() => item) // Return the modified item
          );
        });

        return forkJoin(avatarRequests).pipe(
          map((updatedContent) => ({
            ...resp,
            content: updatedContent
          }))
        );
      }),
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe((res) => {
      this.dataSources.set(res.content);
    });

  }

  readonly messageHandler = (event: MessageEvent) => {
    // if (event.origin === environment.legacyBaseUrl) {

    //   this.projectId.set(event.data.projectId)
    //   this.sessionStorageService.setProjectId(event.data.projectId);
     

    //   if (event.data.catalogueId){
    //     this.catalogId.set(event.data.catalogueId);
    //   }
    //   if (event.data.collectionId){
    //     this.collectionId.set(event.data.collectionId);
    //   }
    //   this.getAllDataSources(0);
    // }
  };

  openDeleteSourceModel(data: ISource): void {
    this.selectedSource.set(data);
    this.deleteSourceModal.open();
  }

  deleteSource(event:any ): void {
    const source = this.selectedSource();
    if (source){
      this.isLoadDeleteSource.set(true);
      this.dataCatalogService.deleteSource( this.projectId(),this.projectDataService.getCatalogId(),
        this.projectDataService.getCollectionId(), source.id)
        .subscribe(() => {
          this.isLoadDeleteSource.set(false);
          this.toaster.success('The source successfully deleted', 'Yay, Successful!');
          this.deleteSourceModal.close();
          this.getAllDataSources(0);
        }, err => {
          this.toaster.error(' We have encountered an error while deleting the source. Please try again.', 'Uh oh, Something went wrong.');
        })
    }
  }

  openEditModel(data: ISource): void{
    sessionStorage.setItem('sourceId', data.id)
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({ openEditSource: true }, targetOrigin);
  }

  getChangePage(event: number): void {
    this.getAllDataSources(event);
   
  }

  observeSouceCreated(): void{
    const isSessionHasValue = sessionStorage.getItem('isScouceReload')
    if (isSessionHasValue){
      this.getAllDataSources(0);
      sessionStorage.removeItem('isScouceReload')
    }
  }

  openViewSource(data: ISource): void{
    this.selectedSource.set(data);
    this.showViewSource.set(true);
  }

  onCloseDeleteSourceModal(): void {
    this.deleteSourceModal.close();
  }
}
