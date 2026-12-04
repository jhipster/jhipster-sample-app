import { IUserManagement, NewUserManagement } from './user-management.model';

export const sampleWithRequiredData: IUserManagement = {
  login: 'Randall.Sauer',
  email: 'Lucienne5@hotmail.com',
};

export const sampleWithPartialData: IUserManagement = {
  id: 18824,
  login: 'Sasha.McCullough4',
  firstName: 'Parker',
  lastName: 'Dietrich',
  email: 'Janessa44@hotmail.com',
  activated: false,
  langKey: 'en',
  lastModifiedBy: 'schematise hm',
  lastModifiedDate: '2019-12-21T12:25:00.000Z',
};

export const sampleWithFullData: IUserManagement = {
  id: 26558,
  login: 'Brisa72',
  firstName: 'Lorena',
  lastName: 'Bode',
  email: 'Rylan_Altenwerth65@hotmail.com',
  activated: false,
  langKey: 'en',
  imageUrl: 'as vastly than',
  createdBy: 'out absentmindedly',
  createdDate: '2019-12-21T16:39:00.000Z',
  lastModifiedBy: 'but sour sympathetically',
  lastModifiedDate: '2019-12-21T12:33:00.000Z',
};

export const sampleWithNewData: NewUserManagement = {
  email: 'Jasen82@yahoo.com',
  login: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
