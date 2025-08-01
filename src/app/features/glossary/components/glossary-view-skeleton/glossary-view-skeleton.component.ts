import { Component } from '@angular/core';

@Component({
    selector: 'xapi-glossary-view-skeleton',
    template: `
        <div class="animate-pulse">
            <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-2">
                <div class="h-6 bg-gray-200 rounded w-96"></div>
                </div>
                <div class="flex items-center gap-2">
                <div class="h-7 bg-gray-200 rounded w-20"></div>
                <div class="h-8 w-8 bg-gray-200 rounded"></div>
                </div>
            </div>
            <div class="flex justify-between items-center font-10-weight-500-line-16 mb-4">
                <div class="flex items-center gap-2">
                <div class="h-3 bg-gray-200 rounded w-16"></div>
                <div class="w-4 h-4 bg-gray-200 rounded-full"></div>
                <div class="h-3 bg-gray-200 rounded w-24"></div>
                </div>
                <div class="flex items-center gap-2">
                <div class="h-3 bg-gray-200 rounded w-16"></div>
                <div class="w-4 h-4 bg-gray-200 rounded-full"></div>
                <div class="h-3 bg-gray-200 rounded w-24"></div>
                </div>
            </div>
            <div class="mb-6">
                <div class="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div class="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
    </div>
  `,
    standalone: true
})
export class GlossaryViewSkeletonComponent {

} 