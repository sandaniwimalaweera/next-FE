export interface FilterOption {
    label: string;
    value: string;
    checked: boolean;
  }
  
  export interface FilterGroup {
    name: string;
    options: FilterOption[];
    isOpen: boolean;
  }

  export interface SortDirection {
    label: string;
    value: 'asc' | 'desc';
    checked: boolean;
  }
  

