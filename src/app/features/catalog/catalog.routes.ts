import { importProvidersFrom } from '@angular/core';
import { Routes } from '@angular/router';
import { NavigateTo } from '@app/routes-paths';
import { NgxsModule } from '@ngxs/store';
import { OrganizationState } from '../organization/state/organization.state';
import { AiCatalogListComponent } from './AI/ai-catalog-list/ai-catalog-list.component';
import { CatalogComponent } from './catalog.component';
import { DataCatalogListComponent } from './Data/data-catalog-list/data-catalog-list.component';
import { CreateSourceComponent } from './Data/data-catalog-list/source/create-source/create-source.component';
import { CreateDataModelComponent } from './Data/data-catalog-list/data-model/create-data-model/create-data-model.component';

import { DataEditorComponent } from './Data/data-catalog-list/data-model/Editor/data-editor/data-editor.component';
import { ListSchamasComponent } from './Data/data-catalog-list/data-model/view-data-model/Schamas/list-schamas/list-schamas.component';
import { DataSetListComponent } from './Data/data-catalog-list/data-model/view-data-model/dataSet/list-data-set/data-set-list.component';

export const catalogRoutes: Routes = [
  {
    path: NavigateTo.CATALOG_LIST,
    component: CatalogComponent,
    providers: [
      importProvidersFrom(NgxsModule.forFeature([OrganizationState])),
    ],
    title: 'Xapi | Organization Catalog'
  },
  {
    path: NavigateTo.DATA_CATALOG,
    component: DataCatalogListComponent
  },
  {
    path: NavigateTo.CREATE_SOURCE,
    component:  CreateSourceComponent
  },  
  {
    path: NavigateTo.CREATE_DATA_MODEL,
    component:  CreateDataModelComponent  
  },
  {
    path: NavigateTo.DATA_SET,
    component:  DataSetListComponent  
  },
  {
    path: NavigateTo.DATA_MODEL_EDITOR,
    component:  DataEditorComponent  
  },
  {
    path: NavigateTo.DATA_SCHEMA,
    component:  ListSchamasComponent  
  },

  {
    path: NavigateTo.AI_CATALOG,
    component: AiCatalogListComponent
  }
];
