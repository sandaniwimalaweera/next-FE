import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';

interface ComplianceItem {
  id: string;
  title: string;
  description?: string;
  status?: string;
}

@Component({
  selector: 'xapi-data-model-compliance',
  standalone: true,
  imports: [CommonModule, EmptyResponseComponent, XvuiButtonDirective],
  templateUrl: './data-model-compliance.component.html',
  styleUrl: './data-model-compliance.component.scss'
})
export class DataModelComplianceComponent {
  EmptyResponseType = EmptyResponseType;
  
  // Mock compliance data - in real implementation this would come from a service
  complianceItems = signal<ComplianceItem[]>([
    {
      id: '1',
      title: 'Personal Data Protection Act (PDPA)',
      description: 'Singapore\'s data protection law',
      status: 'active'
    }
    // Add more items as needed
  ]);

  onRemoveCompliance(itemId: string): void {
    const currentItems = this.complianceItems();
    const updatedItems = currentItems.filter(item => item.id !== itemId);
    this.complianceItems.set(updatedItems);
  }

  onAddCompliance(): void {
    // This would typically open a modal or navigate to add compliance
    console.log('Add compliance clicked');
  }
}
