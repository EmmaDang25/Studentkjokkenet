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
        string healthiness
        number difficultyLevel
        number timeMinutes
        number price
        string preperation
    }

    INGREDIENT {
        string name
        number amount
        string unit
    }

    USER ||--o{ RECIPE : creates
    RECIPE ||--o{ INGREDIENT : contains


```