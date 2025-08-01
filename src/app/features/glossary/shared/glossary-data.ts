import { GlossaryStatus } from './models/glossary.model';

// Status options for form dropdowns (create/edit)
export const statusOptions = [
  { value: GlossaryStatus.DRAFT, label: 'Draft' },
  { value: GlossaryStatus.APPROVED, label: 'Approved' },
  { value: GlossaryStatus.REVIEW_REQUESTED, label: 'Review Requested' }
];

// Status filter options for filtering/searching
export const statusFilterOptions = [
  { id: 'draft', label: 'Draft', value: GlossaryStatus.DRAFT },
  { id: 'approved', label: 'Approved', value: GlossaryStatus.APPROVED },
  { id: 'deprecated', label: 'Deprecated', value: GlossaryStatus.DEPRECATED },
  { id: 'review-requested', label: 'Review Requested', value: GlossaryStatus.REVIEW_REQUESTED }
];