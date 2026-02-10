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

    RATING {
        value int
    }

    USER ||--o{ RECIPE : creates
    RECIPE ||--o{ INGREDIENT : contains
    USER ||--o{RATING : gives
    RATING }o--||RECIPE : regarding


```
