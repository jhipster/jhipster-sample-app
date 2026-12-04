import {
  classInvalid,
  classValid,
  confirmPasswordSelector,
  currentPasswordSelector,
  newPasswordSelector,
  submitPasswordSelector,
} from '../../support/commands';

describe('/account/password', () => {
  let username: string;
  let password: string;

  before(() => {
    cy.credentials().then(credentials => {
      ({ username, password } = credentials);
    });
  });

  beforeEach(() => {
    cy.login(username, password);
    cy.visit('/account/password');
  });

  beforeEach(() => {
    cy.intercept('POST', '/api/account/change-password').as('passwordSave');
  });

  it('should be accessible through menu', () => {
    cy.visit('');
    cy.clickOnPasswordItem();
    cy.location('pathname').should('eq', '/account/password');
  });

  it('requires current password', () => {
    cy.get(currentPasswordSelector).focus();
    cy.get(currentPasswordSelector).blur();
    cy.get(currentPasswordSelector).should('have.class', classInvalid);
    cy.get(currentPasswordSelector).type('wrong-current-password');
    cy.get(currentPasswordSelector).blur();
    cy.get(currentPasswordSelector).should('have.class', classValid);
  });

  it('requires new password', () => {
    cy.get(newPasswordSelector).focus();
    cy.get(newPasswordSelector).blur();
    cy.get(newPasswordSelector).should('have.class', classInvalid);
    cy.get(newPasswordSelector).type('jhipster');
    cy.get(newPasswordSelector).blur();
    cy.get(newPasswordSelector).should('have.class', classValid);
  });

  it('requires confirm new password', () => {
    cy.get(newPasswordSelector).type('jhipster');
    cy.get(confirmPasswordSelector).focus();
    cy.get(confirmPasswordSelector).blur();
    cy.get(confirmPasswordSelector).should('have.class', classInvalid);
    cy.get(confirmPasswordSelector).type('jhipster');
    cy.get(confirmPasswordSelector).blur();
    cy.get(confirmPasswordSelector).should('have.class', classValid);
  });

  it('should fail to update password when using incorrect current password', () => {
    cy.get(currentPasswordSelector).type('wrong-current-password');
    cy.get(newPasswordSelector).type('jhipster');
    cy.get(confirmPasswordSelector).type('jhipster');
    cy.get(submitPasswordSelector).click();
    cy.wait('@passwordSave').its('response.statusCode').should('eq', 400);
  });

  it('should be able to update password', () => {
    cy.get(currentPasswordSelector).type(password);
    cy.get(newPasswordSelector).type(password);
    cy.get(confirmPasswordSelector).type(password);
    cy.get(submitPasswordSelector).click();
    cy.wait('@passwordSave').its('response.statusCode').should('eq', 200);
  });
});
