describe("Rating", () => {
  it("should allow users to submit a rating", () => {
    cy.login("test_account@e2e.com", "password123");
    cy.visit("/oppskrifter");

    cy.getBySel("detail-link").first().click();
    cy.url().should("match", /\/oppskrifter\/[^/]+$/);

    // give a rating of 4/5 stars
    cy.getBySel("rate").should("have.lengthOf", 5).eq(3).click();
  });
});
