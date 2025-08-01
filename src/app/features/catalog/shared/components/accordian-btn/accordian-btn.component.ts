import {Component, effect, input, signal} from '@angular/core';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'xapi-accordian-btn',
  standalone: true,
  imports: [XvuiButtonDirective, CommonModule],
  templateUrl: './accordian-btn.component.html',
  styleUrl: './accordian-btn.component.scss'
})
export class AccordianBtnComponent {
  public isOpen = input<boolean>(false);
  accordianText = input.required<string>();

  isContentOpen = signal<boolean>(false);

  constructor() {
    effect(() => {
      this.isContentOpen.set(this.isOpen());
    },  { allowSignalWrites: true });
  }

  toggleContent(): void{
    this.isContentOpen.set(!this.isContentOpen());
  }
}
