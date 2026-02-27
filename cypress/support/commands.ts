/// <reference types="cypress" />
Cypress.Commands.add("login", (email, password) => {
  cy.request("POST", "/api/auth/sign-in/email", {
    email,
    password,
  });
});

Cypress.Commands.add("getBySel", (selector, ...args) => {
  return cy.get(`[data-test=${selector}]`, ...args);
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      getBySel(selector: string, args?: any): Chainable<JQuery<HTMLElement>>;
    }
  }
}

export {};
