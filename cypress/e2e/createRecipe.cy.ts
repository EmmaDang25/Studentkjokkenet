describe("template spec", () => {
  it("passes", () => {
    cy.login("Test Account", "test@test.no", "testpassord123");
    cy.visit("/opprett");
    cy.get("input[name=title]").type("Test Recipe");
    cy.get("input[name=price]").type("20");
    cy.get("input[name=timeMinutes]").type("30");
    cy.get(":nth-child(5) > :nth-child(2) > .border-input").click();
    cy.contains("2").click();
    cy.get(":nth-child(5) > :nth-child(3) > .border-input").click();
    cy.contains("3").click();
    cy.get('[name="ingredientName"]').type("Test");
    cy.get('[name="amount"]').type("2");
    cy.get('[name="unit"]').type("ss");
    cy.contains("Legg til ingrediens").click();
    cy.get('[name="ingredientName"]').type("Test2");
    cy.get('[name="amount"]').type("4");
    cy.get('[name="unit"]').type("dl");
    cy.contains("Legg til ingrediens").click();
    cy.get('[name="steps"]').type(
      "Step 1: Do something\nStep 2: Do something else",
    );
    cy.get("input[type=file]").selectFile("cypress/fixtures/OIP.webp");
    cy.contains("Publiser").click();
  });
});
