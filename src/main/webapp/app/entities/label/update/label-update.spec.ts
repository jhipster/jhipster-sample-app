import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { provideTranslateService } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { ILabel } from '../label.model';
import { sampleWithRequiredData } from '../label.test-samples';
import { LabelService } from '../service/label.service';

import { LabelFormService } from './label-form.service';
import { LabelUpdate } from './label-update';

describe('Label Management Update Component', () => {
  let comp: LabelUpdate;
  let fixture: ComponentFixture<LabelUpdate>;
  let activatedRoute: ActivatedRoute;
  let labelFormService: LabelFormService;
  let labelService: LabelService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(LabelUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    labelFormService = TestBed.inject(LabelFormService);
    labelService = TestBed.inject(LabelService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const label: ILabel = { id: 7351 };

      activatedRoute.data = of({ label });
      comp.ngOnInit();

      expect(comp.label).toEqual(label);
    });
  });

  describe('save', () => {
    it('should mark the fields of an invalid form instead of saving it', async () => {
      // GIVEN
      vi.spyOn(comp, 'save');
      activatedRoute.data = of({ label: null });
      comp.ngOnInit();

      // WHEN
      await submit(comp.editForm);

      // THEN
      expect(comp.editForm().touched()).toBe(true);
      expect(comp.save).not.toHaveBeenCalled();
    });

    it('should save a valid submitted form', async () => {
      // GIVEN
      vi.spyOn(comp, 'save').mockResolvedValue(undefined);
      activatedRoute.data = of({ label: sampleWithRequiredData });
      comp.ngOnInit();

      // WHEN
      await submit(comp.editForm);

      // THEN
      expect(comp.save).toHaveBeenCalled();
    });

    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      const label = { id: 4199 };
      vi.spyOn(labelFormService, 'getLabel').mockReturnValue(label);
      vi.spyOn(labelService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ label });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.next(label);
      saveSubject.complete();

      // THEN
      expect(labelFormService.getLabel).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(labelService.update).toHaveBeenCalledWith(expect.objectContaining(label));
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      const label = { id: 4199 };
      vi.spyOn(labelFormService, 'getLabel').mockReturnValue({ id: null });
      vi.spyOn(labelService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ label: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.next(label);
      saveSubject.complete();

      // THEN
      expect(labelFormService.getLabel).toHaveBeenCalled();
      expect(labelService.create).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should resolve the submission when the service completes without a value', async () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      vi.spyOn(labelFormService, 'getLabel').mockReturnValue({ id: null });
      vi.spyOn(labelService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ label: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.complete();

      // THEN
      expect(await result).toBeUndefined();
    });

    it('should not go back on error', () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      const label = { id: 4199 };
      vi.spyOn(labelService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ label });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.error('This is an error!');

      // THEN
      expect(labelService.update).toHaveBeenCalled();
      expect(comp.previousState).not.toHaveBeenCalled();
    });

    it('should mark the fields the server refused', async () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      vi.spyOn(labelFormService, 'getLabel').mockReturnValue({ id: null });
      vi.spyOn(labelService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ label: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.error(
        new HttpErrorResponse({
          status: 400,
          error: {
            type: 'https://www.jhipster.tech/problem/constraint-violation',
            message: 'error.validation',
            fieldErrors: [
              { objectName: 'label', field: 'label', message: 'is refused', code: 'Refused' },
              { objectName: 'label', field: 'id', message: 'is refused', code: 'Refused' },
              { objectName: 'label', field: 'notAField', message: 'is refused', code: 'Refused' },
            ],
          },
        }),
      );

      // THEN
      expect(await result).toEqual([expect.objectContaining({ kind: 'server', message: 'is refused', fieldTree: comp.editForm.label })]);
    });

    it('should mark no field for an error without field errors', async () => {
      // GIVEN
      const saveSubject = new Subject<ILabel>();
      vi.spyOn(labelFormService, 'getLabel').mockReturnValue({ id: null });
      vi.spyOn(labelService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ label: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.error(new HttpErrorResponse({ status: 500, error: null }));

      // THEN
      expect(await result).toBeUndefined();
    });
  });
});
