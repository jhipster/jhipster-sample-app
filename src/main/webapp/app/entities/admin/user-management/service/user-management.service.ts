import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { serverApiUrl } from 'app/config';
import { createRequestOption } from 'app/core/request';
import { entityUrl } from 'app/shared/jhipster/entity-url';
import { IUserManagement, NewUserManagement } from '../user-management.model';

@Service()
export class UserManagementsService {
  readonly userManagementsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly userManagementsResource = httpResource<IUserManagement[]>(() => {
    const params = this.userManagementsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of userManagement that have been fetched. It is updated when the userManagementsResource emits a new value.
   * In case of error while fetching the userManagements, the signal is set to an empty array.
   */
  readonly userManagements = computed(() => (this.userManagementsResource.hasValue() ? this.userManagementsResource.value() : []));
  protected readonly resourceUrl = `${serverApiUrl}api/admin/users`;
}

@Service()
export class UserManagementService extends UserManagementsService {
  protected readonly http = inject(HttpClient);

  create(userManagement: NewUserManagement): Observable<IUserManagement> {
    return this.http.post<IUserManagement>(this.resourceUrl, userManagement);
  }

  update(userManagement: IUserManagement): Observable<IUserManagement> {
    return this.http.put<IUserManagement>(entityUrl(this.resourceUrl, this.getUserManagementIdentifier(userManagement)), userManagement);
  }

  find(login: string): Observable<IUserManagement> {
    return this.http.get<IUserManagement>(entityUrl(this.resourceUrl, login));
  }

  query(req?: any): Observable<HttpResponse<IUserManagement[]>> {
    const options = createRequestOption(req);
    return this.http.get<IUserManagement[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(login: string): Observable<undefined> {
    return this.http.delete<undefined>(entityUrl(this.resourceUrl, login));
  }

  getUserManagementIdentifier(userManagement: Pick<IUserManagement, 'login'>): string {
    return userManagement.login;
  }

  compareUserManagement(o1: Pick<IUserManagement, 'login'> | null, o2: Pick<IUserManagement, 'login'> | null): boolean {
    return o1 && o2 ? this.getUserManagementIdentifier(o1) === this.getUserManagementIdentifier(o2) : o1 === o2;
  }

  addUserManagementToCollectionIfMissing<Type extends Pick<IUserManagement, 'login'>>(
    userManagementCollection: Type[],
    ...userManagementsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const userManagements: Type[] = userManagementsToCheck.filter(
      userManagementItem => userManagementItem !== null && userManagementItem !== undefined,
    );
    if (userManagements.length > 0) {
      const userManagementCollectionIdentifiers = userManagementCollection.map(userManagementItem =>
        this.getUserManagementIdentifier(userManagementItem),
      );
      const userManagementsToAdd = userManagements.filter(userManagementItem => {
        const userManagementIdentifier = this.getUserManagementIdentifier(userManagementItem);
        if (userManagementCollectionIdentifiers.includes(userManagementIdentifier)) {
          return false;
        }
        userManagementCollectionIdentifiers.push(userManagementIdentifier);
        return true;
      });
      return [...userManagementsToAdd, ...userManagementCollection];
    }
    return userManagementCollection;
  }
}
