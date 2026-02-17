describe("Rating", () => {
    it("should allow users to submit a rating", () => {
    cy.login("Test Account", "test@test.no", "testpassord123");
    cy.visit("http://localhost:3000/oppskrifter/jd7b4stmvyewwdh9j4k2dzw71h81bjy1");
    cy.get(":nth-child(4) > .lucide > path").click();
});
})