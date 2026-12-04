import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { provideTranslateService } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IAuthority } from '../authority.model';
import { sampleWithRequiredData } from '../authority.test-samples';
import { AuthorityService } from '../service/authority.service';

import { AuthorityFormService } from './authority-form.service';
import { AuthorityUpdate } from './authority-update';

describe('Authority Management Update Component', () => {
  let comp: AuthorityUpdate;
  let fixture: ComponentFixture<AuthorityUpdate>;
  let activatedRoute: ActivatedRoute;
  let authorityFormService: AuthorityFormService;
  let authorityService: AuthorityService;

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

    fixture = TestBed.createComponent(AuthorityUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    authorityFormService = TestBed.inject(AuthorityFormService);
    authorityService = TestBed.inject(AuthorityService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const authority: IAuthority = { name: 'c56c1cf7-aca8-48fe-ad81-eeebbf872cb1' };

      activatedRoute.data = of({ authority });
      comp.ngOnInit();

      expect(comp.authority).toEqual(authority);
    });
  });

  describe('save', () => {
    it('should mark the fields of an invalid form instead of saving it', async () => {
      // GIVEN
      vi.spyOn(comp, 'save');
      activatedRoute.data = of({ authority: null });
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
      activatedRoute.data = of({ authority: sampleWithRequiredData });
      comp.ngOnInit();

      // WHEN
      await submit(comp.editForm);

      // THEN
      expect(comp.save).toHaveBeenCalled();
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IAuthority>();
      const authority = { name: '572a7ecc-bf76-43f4-8026-46b42fba586d' };
      vi.spyOn(authorityFormService, 'getAuthority').mockReturnValue({ name: null });
      vi.spyOn(authorityService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ authority: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.next(authority);
      saveSubject.complete();

      // THEN
      expect(authorityFormService.getAuthority).toHaveBeenCalled();
      expect(authorityService.create).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should resolve the submission when the service completes without a value', async () => {
      // GIVEN
      const saveSubject = new Subject<IAuthority>();
      vi.spyOn(authorityFormService, 'getAuthority').mockReturnValue({ name: null });
      vi.spyOn(authorityService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ authority: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.complete();

      // THEN
      expect(await result).toBeUndefined();
    });
  });
});
