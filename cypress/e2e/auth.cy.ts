describe("Authentication", () => {
  it("should prompt for login", () => {
    cy.visit("/");
    cy.getBySel("login-form").should("exist");
    cy.getBySel("email").type("test_account@e2e.com");
    cy.getBySel("password").type("password123");
    cy.getBySel("submit").click();
    cy.getBySel("login-form").should("not.exist");
  });
});
