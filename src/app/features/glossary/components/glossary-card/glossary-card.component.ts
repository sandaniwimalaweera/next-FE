import { DatePipe, NgStyle } from '@angular/common';
import { AfterViewInit, Component, input, output, signal } from '@angular/core';
import { XvuiTooltipTriggerDirective } from '@x-venture/xv-ui-kit';
import { GlossaryStatus, GlossaryTerm } from '../../shared/models/glossary.model';
import { GlossaryActionDropdownComponent } from '../action-dropdown/action-dropdown.component';

@Component({
  selector: 'xapi-glossary-card',
  standalone: true,
  imports: [
    DatePipe, 
    NgStyle, 
    XvuiTooltipTriggerDirective,
    GlossaryActionDropdownComponent
  ],
  templateUrl: './glossary-card.component.html',
  styleUrls: ['./glossary-card.component.scss'],
})
export class GlossaryCardComponent implements AfterViewInit {
  public term = input.required<GlossaryTerm>();
  public enableActionMenu = input<boolean>(false);
  
  public cardClick = output<GlossaryTerm>();
  public actionSelected = output<{
    action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked';
    term: GlossaryTerm;
  }>();

  protected readonly GlossaryStatus = GlossaryStatus;
  private visibleDomainsCount = signal<number>(3); // Default to 3, will be updated dynamically

  getRemainingDomainsCount(): number {
    const domains = this.term().domainTags || [];
    return Math.max(0, domains.length - this.getVisibleDomainsCount());
  }

  ngAfterViewInit(): void {
    this.calculateOptimalDomainCount();
  }

  private calculateOptimalDomainCount(): void {
    const domains = this.term().domainTags || [];
    if (!domains.length) {
      this.visibleDomainsCount.set(0);
      return;
    }

    // Calculate how many domains can fit without truncation
    // Approximate available width: card width (~280px) - padding - "Tags:" label (~40px) - +count space (~30px) = ~210px
    const availableWidth = 250;
    const tagPadding = 8; // px-1 = 4px each side
    const gapBetweenTags = 4; // gap-1
    const charWidth = 7; // Approximate character width for font-10
    
    let totalWidth = 0;
    let visibleCount = 0;
    
    for (let i = 0; i < domains.length; i++) {
      const domain = domains[i];
      const tagWidth = (domain.length * charWidth) + tagPadding + (i > 0 ? gapBetweenTags : 0);
      
      if (totalWidth + tagWidth <= availableWidth) {
        totalWidth += tagWidth;
        visibleCount++;
      } else {
        break; // Stop when we can't fit the next domain completely
      }
    }

    // Ensure we show at least 1 domain if any exist, and leave space for +count if needed
    if (visibleCount === 0 && domains.length > 0) {
      visibleCount = 1;
    }
    
    // If we have remaining domains, reduce visible count by 1 to ensure +count fits
    if (visibleCount < domains.length && visibleCount > 1) {
      visibleCount = Math.max(1, visibleCount - 1);
    }

    this.visibleDomainsCount.set(visibleCount);
  }

  getVisibleDomainsCount(): number {
    return this.visibleDomainsCount();
  }

  onCardClick(): void {
    this.cardClick.emit(this.term());
  }

  onActionSelected(action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked'): void {
    this.actionSelected.emit({ action, term: this.term() });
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
