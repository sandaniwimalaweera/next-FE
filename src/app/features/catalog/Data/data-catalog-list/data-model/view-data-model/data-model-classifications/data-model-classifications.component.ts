import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';

interface ClassificationItem {
  id: string;
  title: string;
  description?: string;
  status?: string;
  type?: string;
}

@Component({
  selector: 'xapi-data-model-classifications',
  standalone: true,
  imports: [CommonModule, EmptyResponseComponent, XvuiButtonDirective],
  templateUrl: './data-model-classifications.component.html',
  styleUrl: './data-model-classifications.component.scss'
})
export class DataModelClassificationsComponent {
  EmptyResponseType = EmptyResponseType;
  
  // Mock classification data - in real implementation this would come from a service
  classificationItems = signal<ClassificationItem[]>([
    {
      id: '1',
      title: 'PII',
      description: 'Personal Identifiable Information',
      status: 'active',
      type: 'Restricted'
    },
    {
      id: '2',
      title: 'Confidential',
      description: 'Sensitive business information',
      status: 'active',
      type: 'Internal'
    },
    {
      id: '3',
      title: 'Public',
      description: 'Publicly available information',
      status: 'active',
      type: 'Open'
    }
    // Add more items as needed
  ]);

  onRemoveClassification(itemId: string): void {
    const currentItems = this.classificationItems();
    const updatedItems = currentItems.filter(item => item.id !== itemId);
    this.classificationItems.set(updatedItems);
  }

  onAddClassification(): void {
    // This would typically open a modal or navigate to add classification
    console.log('Add classification clicked');
  }
}
