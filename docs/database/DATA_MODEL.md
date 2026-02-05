# Data model


```mermaid
---
ER diagram
---
erDiagram
    USER {
        string name PK
    }

    RECIPE {
        number recipeId PK
        string title
        string healthiness
        number difficultyLevel
        number timeMinutes
        number price
        string preperation
        string author FK
    }

    INGREDIENT {
        number ingredientId PK
        string name
    }

    RECIPE_INGREDIENT {
        number recipeId PK, FK
        number ingredientId PK, FK
        number amount
        string unit
    }

    USER ||--o{ RECIPE : creates
    RECIPE ||--o{ RECIPE_INGREDIENT : contains
    INGREDIENT ||--o{ RECIPE_INGREDIENT: in


```