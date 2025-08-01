import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { XvuiTableComponent, XvuiTdComponent, XvuiThComponent, XvuiTrowComponent } from '@x-venture/xv-ui-kit';
import { GlossaryStatus, GlossaryTerm } from '../../shared/models/glossary.model';
import { GlossaryActionDropdownComponent } from '../action-dropdown/action-dropdown.component';

@Component({
  selector: 'xapi-glossary-table',
  standalone: true,
  imports: [
    XvuiTableComponent,
    XvuiThComponent,
    XvuiTrowComponent,
    XvuiTdComponent,
    DatePipe,
    GlossaryActionDropdownComponent
  ],
  templateUrl: './glossary-table.component.html',
  styleUrls: ['./glossary-table.component.scss'],
})
export class GlossaryTableComponent {
  public terms = input.required<GlossaryTerm[]>();
  public enableActionMenu = input<boolean>(false);

  public termClick = output<GlossaryTerm>();
  public actionSelected = output<{
    action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked';
    term: GlossaryTerm;
  }>();

  protected readonly GlossaryStatus = GlossaryStatus;

  onTermClick(term: GlossaryTerm): void {
    this.termClick.emit(term);
  }

  onActionSelected(
    action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked', 
    term: GlossaryTerm): void {
    this.actionSelected.emit({ action, term });
  }

  getStatusColor(status: GlossaryStatus): string {
    const colors = {
      [GlossaryStatus.DRAFT]: 'hsla(var(--bright-gray), 0.24)',
      [GlossaryStatus.APPROVED]: 'hsl(var(--success-color))',
      [GlossaryStatus.DEPRECATED]: 'hsl(var(--destructive-color))',
      [GlossaryStatus.REVIEW_REQUESTED]: 'hsla(var(--warning-color), 0.2)'
    };
    return colors[status] || colors[GlossaryStatus.DRAFT];
  }

  getStatusLabel(status: GlossaryStatus): string {
    const labels = {
      [GlossaryStatus.DRAFT]: 'Draft',
      [GlossaryStatus.APPROVED]: 'Approved',
      [GlossaryStatus.DEPRECATED]: 'Deprecated',
      [GlossaryStatus.REVIEW_REQUESTED]: 'Review Requested'
    };
    return labels[status] || 'Draft';
  }

  getLabelColor(status: GlossaryStatus): string {
    const colors = {
      [GlossaryStatus.DRAFT]: 'hsl(var(--bright-gray))',
      [GlossaryStatus.APPROVED]: 'hsl(var(--brightest-color))',
      [GlossaryStatus.DEPRECATED]: 'hsl(var(--brightest-color))',
      [GlossaryStatus.REVIEW_REQUESTED]: 'hsl(var(--warning-color))'
    };
    return colors[status] || colors[GlossaryStatus.DRAFT];
  }
}
