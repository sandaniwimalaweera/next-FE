import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmptyResponseComponent } from '@app/shared/components/empty-response/empty-response.component';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';

interface PolicyItem {
  id: string; 
  title: string;
  description?: string;
  status?: string;
  type?: string;
}

@Component({
  selector: 'xapi-data-model-policies',
  standalone: true,
  imports: [CommonModule, EmptyResponseComponent, XvuiButtonDirective], 
  templateUrl: './data-model-policies.component.html',
  styleUrl: './data-model-policies.component.scss'
})
export class DataModelPoliciesComponent {
  EmptyResponseType = EmptyResponseType;
  
  // Mock policy data - in real implementation this would come from a service
  policyItems = signal<PolicyItem[]>([
    {
      id: '1',
      title: 'Data Retention Policy',
      description: 'Guidelines for data retention periods',
      status: 'active',
      type: 'Regulatory'
    },
    {
      id: '2',
      title: 'Access Control Policy',
      description: 'User access and permission guidelines',
      status: 'active',
      type: 'Security'
    },
    {
      id: '3',
      title: 'Data Backup Policy',
      description: 'Backup and recovery procedures',
      status: 'active',
      type: 'Operational'
    }
    // Add more items as needed
  ]);

  onRemovePolicy(itemId: string): void {
    const currentItems = this.policyItems();
    const updatedItems = currentItems.filter(item => item.id !== itemId);
    this.policyItems.set(updatedItems);
  }

  onAddPolicy(): void {
    // This would typically open a modal or navigate to add policy
    console.log('Add policy clicked');
  }
}
