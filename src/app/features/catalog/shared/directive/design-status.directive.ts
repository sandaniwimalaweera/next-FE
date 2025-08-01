import { Directive, ElementRef, Input, OnInit } from '@angular/core';
import { DesignStatus } from '../../Data/data-catalog-list/data-model/shared/Model/design-status.enum';

@Directive({
  selector: '[designStatus]',
  standalone: true
})
export class DesignStatusDirective implements OnInit {
  @Input() designStatus!: DesignStatus;

  private statusColors = {
    [DesignStatus.TO_DO]: 'rgba(99, 108, 125, 0.24)',
    [DesignStatus.DESIGN_IN_PROGRESS]: 'rgba(71, 157, 255, 0.24)',
    [DesignStatus.REVIEW_IN_PROGRESS]: 'rgba(255, 90, 31, 0.24) ',
    [DesignStatus.DONE]: 'rgba(92, 194, 119, 0.24)'
  };

  private statusTextColors = {
    [DesignStatus.TO_DO]: '#636C7D',
    [DesignStatus.DESIGN_IN_PROGRESS]: '#479DFF',
    [DesignStatus.REVIEW_IN_PROGRESS]: '#FF5A1F',
    [DesignStatus.DONE]: '#40B55F'
  };

  constructor(private el: ElementRef) {}

  ngOnInit() {
    this.applyStyles();
    this.formatText();
  }

  private applyStyles() {
    const element = this.el.nativeElement;
    const backgroundColor = this.statusColors[this.designStatus];
    const textColor = this.statusTextColors[this.designStatus];

    element.style.backgroundColor = backgroundColor;
    element.style.color = textColor;
    element.style.padding = '2px 4px';
    element.style.borderRadius = '3px';
    element.style.fontSize = '11px';
    element.style.fontWeight = '700';
    element.style.lineHeight = '20px';
    element.style.display = 'inline-block';
  }

  private formatText() {
    const element = this.el.nativeElement;
    const status = this.designStatus.toLowerCase().replace(/_/g, ' ');
    element.textContent = status
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
} 