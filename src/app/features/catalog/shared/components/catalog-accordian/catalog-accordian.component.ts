import {
  Component,
  computed,
  input,
  signal,
  TemplateRef
} from '@angular/core';
import { XvuiButtonDirective } from '@x-venture/xv-ui-kit';

@Component({
  selector: 'xapi-catalog-accordian',
  standalone: true,
  imports: [XvuiButtonDirective],
  templateUrl: './catalog-accordian.component.html',
  styleUrl: './catalog-accordian.component.scss',
})
export class CatalogAccordianComponent {
  public contentTemplate = input<TemplateRef<any>>();
  public type = input<string>();
  public hasData = input<boolean>(false);
  public isDesignDoc = input<boolean>(false);
  public itemCountLabel = input<string>(' ');
  public isDesignDocDefault = input<boolean>(false);
  public totalElements = input<number>();
  public catalogType = input<string>();
  public buttonName = input<string>();
  public isDisplayNone = signal<boolean>(true);
  public isManuallyToggled = signal<boolean>(false);

  constructor() {
    computed(() => {
      if (!this.isManuallyToggled()) {
        this.isDisplayNone.set(!(this.hasData() && !this.isDesignDoc()));
        if (this.isDesignDoc() && this.isDesignDocDefault()) {
          this.isDisplayNone.set(false);
        }
        if (
          this.hasData() &&
          !this.isDesignDocDefault() &&
          !this.isDisplayNone()
        ) {
          this.isDisplayNone.set(false);
        }
      }
    });
  }

  protected toggleContent(): void {
    this.isDisplayNone.set(!this.isDisplayNone());
    this.isManuallyToggled.set(true);
  }

  protected openModel(): void {
    // TODO: open Model
  }
}
