Feature: Directives view
  Directives with their bound roles, "only mine / all", body rendered (R2).

  Background:
    Given the console is running with the custom fixture open

  # --- US-R-06 ---

  @US-R-06 @v0.1 @nominal @fx-custom
  Scenario: R-06.1 — Filter the directives bound to my role
    Given I am Jordan
    When I open the Directives view with the filter "only mine"
    Then it lists exactly the directives bound to "developer" in `.wingfoil/roles.yaml` and the global ones
    And each directive shows the roles it is bound to

  @US-R-06 @v0.1 @edge @fx-custom
  Scenario: R-06.2 — Show every directive with "all"
    Given I am Jordan
    When I open the Directives view with the filter "all"
    Then it lists every directive in force under `.wingfoil/directives/`: one per id
    And from v0.3.2 a built-in directive overridden by a custom one of the same id is listed too, dimmed (R-06.6); any other shadowed file is not listed — WingFoil's warning names it

  @US-R-06 @v0.1 @edge @fx-custom
  Scenario: R-06.3 — Render a directive body
    When I open the directive "wingfoil-cli"
    Then its body is rendered as Markdown, with the table of known behaviours shown as a table

  @US-R-06 @v0.1 @edge @fx-custom
  Scenario: R-06.4 — Show "only mine" empty for a user who is not in the team
    Given I am Riley
    When I open the Directives view
    Then the filter "only mine" is disabled with "You hold no role in this project"
    And the filter "all" is selected

  @US-R-06 @v0.3.2 @nominal @fx-custom
  Scenario: R-06.5 — Mark each directive built-in or custom
    When I open the Directives view with the filter "all"
    Then each directive carries a badge "Built-in" or "Custom", from the folder it is read from under `.wingfoil/directives/`

  @US-R-06 @v0.3.2 @edge @fx-custom
  Scenario: R-06.6 — Show an overridden built-in directive dimmed and labelled
    Given a custom directive overrides the built-in directive "definition-of-done"
    When I open the Directives view with the filter "all"
    Then the custom "definition-of-done" is listed with the badge "Custom"
    And the built-in "definition-of-done" is listed dimmed with the label "Overridden by the custom directive", its body still readable
    And only the custom one counts for "only mine" (this amends R-06.2 from v0.3.2: the shadowed file is listed, dimmed)
