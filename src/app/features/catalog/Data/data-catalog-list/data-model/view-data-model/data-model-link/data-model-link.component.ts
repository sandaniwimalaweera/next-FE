import { Component } from '@angular/core';
import { XvuiTabContentDirective, XvuiTabInitialDirective, XvuiTabListDirective, XvuiTabTriggerDirective } from '@x-venture/xv-ui-kit';
import { DataModelComplianceComponent } from "../data-model-compliance/data-model-compliance.component";
import { DataModelClassificationsComponent } from '../data-model-classifications/data-model-classifications.component';
import { DataModelPoliciesComponent } from '../data-model-policies/data-model-policies.component';


@Component({
  selector: 'xapi-data-model-link',
  standalone: true,
  imports: [
    XvuiTabInitialDirective,
    XvuiTabListDirective,
    XvuiTabTriggerDirective,
    XvuiTabContentDirective,
    DataModelComplianceComponent,
    DataModelClassificationsComponent,
    DataModelPoliciesComponent
],
  templateUrl: './data-model-link.component.html',
  styleUrl: './data-model-link.component.scss'
})
export class DataModelLinkComponent {

}
