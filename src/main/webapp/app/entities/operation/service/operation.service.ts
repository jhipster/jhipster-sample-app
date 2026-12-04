import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { serverApiUrl } from 'app/config';
import { createRequestOption } from 'app/core/request';
import { entityUrl } from 'app/shared/jhipster/entity-url';
import { IOperation, NewOperation } from '../operation.model';

@Service()
export class OperationsService {
  readonly operationsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly operationsResource = httpResource<IOperation[]>(() => {
    const params = this.operationsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of operation that have been fetched. It is updated when the operationsResource emits a new value.
   * In case of error while fetching the operations, the signal is set to an empty array.
   */
  readonly operations = computed(() => (this.operationsResource.hasValue() ? this.operationsResource.value() : []));
  protected readonly resourceUrl = `${serverApiUrl}api/operations`;
}

@Service()
export class OperationService extends OperationsService {
  protected readonly http = inject(HttpClient);

  create(operation: NewOperation): Observable<IOperation> {
    return this.http.post<IOperation>(this.resourceUrl, operation);
  }

  update(operation: IOperation): Observable<IOperation> {
    return this.http.put<IOperation>(entityUrl(this.resourceUrl, this.getOperationIdentifier(operation)), operation);
  }

  find(id: number): Observable<IOperation> {
    return this.http.get<IOperation>(entityUrl(this.resourceUrl, id));
  }

  query(req?: any): Observable<HttpResponse<IOperation[]>> {
    const options = createRequestOption(req);
    return this.http.get<IOperation[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(entityUrl(this.resourceUrl, id));
  }

  getOperationIdentifier(operation: Pick<IOperation, 'id'>): number {
    return operation.id;
  }

  compareOperation(o1: Pick<IOperation, 'id'> | null, o2: Pick<IOperation, 'id'> | null): boolean {
    return o1 && o2 ? this.getOperationIdentifier(o1) === this.getOperationIdentifier(o2) : o1 === o2;
  }

  addOperationToCollectionIfMissing<Type extends Pick<IOperation, 'id'>>(
    operationCollection: Type[],
    ...operationsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const operations: Type[] = operationsToCheck.filter(operationItem => operationItem !== null && operationItem !== undefined);
    if (operations.length > 0) {
      const operationCollectionIdentifiers = operationCollection.map(operationItem => this.getOperationIdentifier(operationItem));
      const operationsToAdd = operations.filter(operationItem => {
        const operationIdentifier = this.getOperationIdentifier(operationItem);
        if (operationCollectionIdentifiers.includes(operationIdentifier)) {
          return false;
        }
        operationCollectionIdentifiers.push(operationIdentifier);
        return true;
      });
      return [...operationsToAdd, ...operationCollection];
    }
    return operationCollection;
  }
}
