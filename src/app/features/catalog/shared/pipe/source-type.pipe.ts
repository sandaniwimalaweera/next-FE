import { Pipe, PipeTransform } from '@angular/core';
import { DATA_SOURCE_TYPES } from '@features/catalog/Data/data-catalog-list/source/constants/data-source-types';

@Pipe({
  name: 'sourceType',
  standalone: true
})
export class SourceTypePipe implements PipeTransform {
  transform(sourceTypeValue: string): string {
    const sourceType = DATA_SOURCE_TYPES.find(type => type.value === sourceTypeValue);
    return sourceType ? sourceType.name : sourceTypeValue;
  }
} 