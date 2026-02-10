describe("Authentication", () => {
  it("should prompt for login", () => {
    cy.visit("http://localhost:3000");
    cy.get("input[type=email]").should("be.visible").type("test@test.no");
    cy.get("input[type=password]").should("be.visible").type("testpassord123");
    cy.get("button[type=submit]").click();
    cy.wait(2000);
    cy.get("body").then(($body) => {
      if ($body.find("[data-slot=alert]").length) {
        cy.contains("button", "Opprett konto").click();
        cy.get("input").first().type("Test Account");
        cy.get("input[type=email]").type("test@test.no");
        cy.get("input[type=password]").type("testpassord123");
        cy.get("button[type=submit]").click();
      }
    });
    cy.get("input[type=email]").should("not.exist");
  });
});
