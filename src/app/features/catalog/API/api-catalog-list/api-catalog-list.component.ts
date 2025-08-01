import { Component, signal } from '@angular/core';
import { DataViewComponent } from "../../../../shared/components/data-view/data-view.component";

@Component({
  selector: 'xapi-api-catalog-list',
  standalone: true,
  imports: [DataViewComponent],
  templateUrl: './api-catalog-list.component.html',
  styleUrl: './api-catalog-list.component.scss'
})
export class ApiCatalogListComponent {
  protected isVersionsList = signal<boolean>(false);
  protected hasCollection = signal<boolean>(true);
  protected hasApis = signal<boolean>(true);
  protected hasApiModels = signal<boolean>(true);
}
