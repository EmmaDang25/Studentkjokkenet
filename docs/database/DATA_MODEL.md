# Data model


```mermaid
---
ER diagram
---
erDiagram
    USER {
        string name
    }

    RECIPE {
        string title
        number healthiness
        number difficultyLevel
        number timeMinutes
        number price
        string preparation
    }

    INGREDIENT {
        string name
        number amount
        string unit
    }

    USER ||--o{ RECIPE : creates
    RECIPE ||--o{ INGREDIENT : contains


```