import { IOperation, NewOperation } from './operation.model';

export const sampleWithRequiredData: IOperation = {
  id: 6430,
  date: '2015-08-04T16:53:00.000Z',
  amount: 11212.28,
};

export const sampleWithPartialData: IOperation = {
  id: 1069,
  date: '2015-08-05T05:24:00.000Z',
  description: 'yieldingly than quinoa',
  amount: 2488.45,
};

export const sampleWithFullData: IOperation = {
  id: 13289,
  date: '2015-08-05T04:43:00.000Z',
  description: 'yowza',
  amount: 13675.92,
};

export const sampleWithNewData: NewOperation = {
  date: '2015-08-05T07:27:00.000Z',
  amount: 5543.31,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
