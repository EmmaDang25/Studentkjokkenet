/// <reference types="cypress" />
Cypress.Commands.add("login", (username, email, password) => {
  cy.visit("http://localhost:3000");
  cy.get("input[type=email]").type(email);
  cy.get("input[type=password]").type(password);
  cy.get("button[type=submit]").click();
  cy.wait(2000);
  cy.get("body").then(($body) => {
    if ($body.find("[data-slot=alert]").length) {
      cy.contains("button", "Opprett konto").click();
      cy.get("input").first().type(username);
      cy.get("input[type=email]").type(email);
      cy.get("input[type=password]").type(password);
      cy.get("button[type=submit]").click();
    }
  });
  cy.get("input[type=email]").should("not.exist");
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      login(username: string, email: string, password: string): Chainable<void>;
    }
  }
}

export {};
