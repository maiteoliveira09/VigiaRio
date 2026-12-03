# Diagrama entidad-relación - VigíaRío Iquitos

```mermaid
erDiagram
    usuarios ||--o{ lecturas_nivel : registra
    usuarios ||--o{ reportes : crea
    usuarios ||--o{ atenciones : realiza
    sectores ||--o{ alertas : genera
    sectores ||--o{ reportes : recibe
    lecturas_nivel ||--o{ alertas : origina
    reportes ||--o{ atenciones : contiene

    usuarios {
        int id PK
        varchar nombre
        varchar email
        varchar rol
    }
    sectores {
        int id PK
        varchar nombre
        varchar distrito
        varchar rio
    }
    lecturas_nivel {
        int id PK
        varchar rio
        decimal nivel_m
        int registrado_por FK
    }
    alertas {
        int id PK
        int sector_id FK
        int lectura_id FK
        varchar nivel
    }
    reportes {
        int id PK
        int vecino_id FK
        int sector_id FK
        varchar estado
    }
    atenciones {
        int id PK
        int reporte_id FK
        int brigadista_id FK
    }
```
