import { TestBed } from '@angular/core/testing';

import { FoodServiseService } from './food-servise.service';

describe('FoodServiseService', () => {
  let service: FoodServiseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FoodServiseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
