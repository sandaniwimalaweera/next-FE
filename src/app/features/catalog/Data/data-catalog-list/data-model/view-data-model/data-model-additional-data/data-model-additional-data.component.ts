import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { LinkSourceComponent } from "../link-source/link-source.component";

interface SystemItem {
  id: string;
  name: string;
  icon: string;
  tags: string[];
}

@Component({
  selector: 'xapi-data-model-additional-data',
  standalone: true,
  imports: [CommonModule, XvuiButtonDirective, LinkSourceComponent],
  templateUrl: './data-model-additional-data.component.html',
  styleUrl: './data-model-additional-data.component.scss'
})
export class DataModelAdditionalDataComponent {
  public organizationId = input.required<string>();
  public projectId = input.required<string>();
  public relatedProjectId = input.required<string>();
  public catalogId = input.required<string>();
  public collectionId = input.required<string>();
  public dataModelId = input.required<string>();

  EmptyResponseType = EmptyResponseType;

  origins: SystemItem[] = [];

  destinations: SystemItem[] = [];

  onAddSourceSystem() {
    console.log('Add source system clicked');
  }

  onAddOrigin() {
    console.log('Add origin clicked');
  }

  onAddDestination() {
    console.log('Add destination clicked');
  }

  onRemoveItem(section: string, itemId: string) {
    switch(section) {
      case 'origin':
        this.origins = this.origins.filter(item => item.id !== itemId);
        break;
      case 'destination':
        this.destinations = this.destinations.filter(item => item.id !== itemId);
        break;
    }
  }
}
