describe("template spec", () => {
  it("passes", () => {
    cy.login("test_account@e2e.com", "password123");
    cy.visit("/opprett");

    cy.getBySel("title").type("Taco");
    cy.getBySel("price").type("20");
    cy.getBySel("time-minutes").type("30");
    cy.getBySel("difficulty-trigger").click();
    cy.getBySel("difficulty-options").contains("2").click();
    cy.getBySel("healthiness-trigger").click();
    cy.getBySel("healthiness-options").contains("3").click();

    cy.getBySel("ingredient-name").type("Kjøttdeig");
    cy.getBySel("ingredient-amount").type("400");
    cy.getBySel("ingredient-unit").type("g");
    cy.getBySel("ingredient-submit").click();

    cy.getBySel("ingredient-name").type("Tortilla");
    cy.getBySel("ingredient-amount").type("4");
    cy.getBySel("ingredient-unit").type("stk");
    cy.getBySel("ingredient-submit").click();

    cy.getBySel("preparation").type(
      "Stek kjøttdeigen\nVarm opp tortillaene\nLag taco",
    );
    cy.getBySel("image").selectFile("cypress/fixtures/OIP.webp");
    cy.getBySel("submit").click();
  });
});
