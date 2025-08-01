import { Component, input, output } from '@angular/core';
import { DisplyType } from '@app/shared/types/data-view';
import { EmptyResponseType } from '@app/shared/types/empty-response-enum';
import { CardShimmerComponent } from '@shared/components/card-shimmer/card-shimmer.component';
import { EmptyResponseComponent } from '@shared/components/empty-response/empty-response.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { TableShimmerComponent } from '@shared/components/table-shimmer/table-shimmer.component';
import { GlossaryStatus, GlossaryTerm } from '../../shared/models/glossary.model';
import { GlossaryCardComponent } from '../glossary-card/glossary-card.component';
import { GlossaryTableComponent } from '../glossary-table/glossary-table.component';

@Component({
  selector: 'xapi-glossary-list',
  standalone: true,
  imports: [
    PaginationComponent,
    GlossaryCardComponent,
    GlossaryTableComponent,
    EmptyResponseComponent,
    CardShimmerComponent,
    TableShimmerComponent,
  ],
  templateUrl: './glossary-list.component.html',
})
export class GlossaryListComponent {
  public terms = input.required<GlossaryTerm[]>();
  public isLoading = input.required<boolean>();
  public currentPage = input.required<number>();
  public totalRecords = input.required<number>();
  public recordsPerPage = input.required<number>();
  
  public displayType = input<DisplyType>(DisplyType.Grid);
  public enableActionMenu = input<boolean>(false);
  public searchOrFilterApplied = input<boolean>(false);

  public pageChange = output<number>();
  public termClick = output<GlossaryTerm>();
  public actionSelected = output<{
    action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked';
    term: GlossaryTerm;
  }>();

  protected readonly EMPTY_RESPONSE_TYPE = EmptyResponseType;
  protected readonly GlossaryStatus = GlossaryStatus;
  protected readonly DisplayTypeEnum = DisplyType;

  onPageChange(page: number): void {
    this.pageChange.emit(page);
  }

  onTermClick(term: GlossaryTerm): void {
    this.termClick.emit(term);
  }

  onActionSelected(event: { 
    action: 'delete' | 'deprecate' | 'reinstate' | 'clone' | 'edit' | 'policy-linked'; 
    term: GlossaryTerm }): void {
    this.actionSelected.emit(event);
  }

  get totalRecordsCount(): string {
    return this.totalRecords() > 0 && this.totalRecords() < 10
      ? '0' + this.totalRecords()
      : this.totalRecords().toString();
  }
}
