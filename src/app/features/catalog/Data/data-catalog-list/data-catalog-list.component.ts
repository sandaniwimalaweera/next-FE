import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { HoverOverlayDirective } from '@app/shared/directives/hover-overlay.directive';
import { environment } from '@environments/environment';
import { XvuiAccordionContentDirective, XvuiAccordionDirective, XvuiAccordionIconDirective, XvuiAccordionItemDirective, XvuiAccordionTriggerDirective, XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { NgxSmartModalModule } from 'ngx-smart-modal';
import { DataViewComponent } from 'src/app/shared/components/data-view/data-view.component';
import { CreateDataModelComponent } from './data-model/create-data-model/create-data-model.component';
import { DataModelListComponent } from './data-model/data-model-list/data-model-list.component';
import { CreateSourceComponent } from './source/create-source/create-source.component';
import { SourceListComponent } from './source/source-list/source-list.component';

@Component({
  selector: 'xapi-data-catalog-list',
  standalone: true,
  imports: [ CreateSourceComponent,
     NgxSmartModalModule, 
     CreateDataModelComponent,
     XvuiAccordionDirective,
     XvuiAccordionContentDirective,
     XvuiAccordionItemDirective,
     XvuiAccordionIconDirective,
     XvuiAccordionTriggerDirective,
     XvuiButtonDirective,
     DataViewComponent,
     DataModelListComponent,
      SourceListComponent,
      HoverOverlayDirective],
  templateUrl: './data-catalog-list.component.html',
  styleUrl: './data-catalog-list.component.scss'
})


export class DataCatalogListComponent implements OnInit, OnDestroy {
  public displayType = signal('grid');
  public totalSourceCount = signal(0);
  public projectId = signal('');
  public catalogId = signal('');
  public userOrganizationAssociation = signal<string>('');
  public totalDataModelCount = signal(0);
  public isSowDataModelAccordionContent = signal(true);
  public isSowSourceAccordionContent = signal(true);


  public catalogType = signal('');
  public collectionId = signal('');

  ngOnInit(): void {
    window.addEventListener('message', this.messageHandler);
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageHandler);
  }

  readonly messageHandler = (event: MessageEvent) => {
    console.log('event', event);
    if (event.origin === environment.legacyBaseUrl) {
      console.log('event.data', event.data);
      if (event.data.projectId){
        this.projectId.set(event.data.projectId)
      }
      if (event.data.catalogueId){
        this.catalogId.set(event.data.catalogueId);
      }
      if (event.data.collectionId){
        this.collectionId.set(event.data.collectionId);
      }
      
      if(event.data.userOrganizationAssociation){
      this.userOrganizationAssociation.set(event.data.userOrganizationAssociation);
    }
    }
  };


  openCreateSource(): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({ openCreateSource: true }, targetOrigin);
  }

  openCreateDataModel(): void {
    const targetOrigin = environment.legacyBaseUrl;
    window?.parent?.postMessage({ openCreateDataModel: true }, targetOrigin);
  }

  getDisplayType(type: string): void{
    this.displayType.set(type)
  }

  onTotalDataModelCount(count: number) {
    this.totalDataModelCount.set(count);
  }


  onTotalSourcesCount(count: number) {
    this.totalSourceCount.set(count);
  }

  toggleDataModelAccordion(): void {
    this.isSowDataModelAccordionContent.set(!this.isSowDataModelAccordionContent());
  }

  toggleSourceAccordion(): void {
    this.isSowSourceAccordionContent.set(!this.isSowSourceAccordionContent());
  }
}
