import { TestBed } from '@angular/core/testing';

import { ApiCatalogService } from './api-catalog.service';

describe('ApiCatalogService', () => {
  let service: ApiCatalogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApiCatalogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
