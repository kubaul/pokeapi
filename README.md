# Pokedex API

REST API dla aplikacji Pokedex - backend do śledzenia złapanych Pokemonów.

## Tech Stack

- **Runtime:** Bun
- **Framework:** Next.js 14 (App Router)
- **ORM:** Prisma 5
- **Database:** SQLite
- **Auth:** JWT (jsonwebtoken + bcryptjs)

## Wymagania

- [Bun](https://bun.sh/) >= 1.0

## Instalacja

```bash
# Sklonuj repo
git clone <repo-url>
cd pokeapi

# Zainstaluj zależności
bun install

# Skopiuj plik env (opcjonalnie - zmień JWT_SECRET)
cp .env.example .env

# Uruchom migracje bazy danych
bunx prisma migrate dev

# Zaseeduj bazę danymi Pokemon (251 - Gen 1 + Gen 2)
bun run seed
```

## Uruchomienie

```bash
# Development (port 3001)
bun run dev

# Production build
bun run build
bun run start
```

API dostępne pod: `http://localhost:3001`

## Zmienne środowiskowe

| Zmienna | Domyślnie | Opis |
|---------|-----------|------|
| `DATABASE_URL` | `file:./dev.db` | Ścieżka do bazy SQLite |
| `JWT_SECRET` | `fallback-secret-change-me` | Sekret do podpisywania JWT |

## Endpointy

Pełna dokumentacja: [endpoints.md](./endpoints.md)

### Autentykacja
| Metoda | Endpoint | Auth | Opis |
|--------|----------|:----:|------|
| POST | `/api/auth/register` | - | Rejestracja |
| POST | `/api/auth/login` | - | Logowanie |
| GET | `/api/auth/me` | JWT | Dane użytkownika |
| POST | `/api/auth/refresh` | JWT | Odświeżenie tokenu |

### Pokemony
| Metoda | Endpoint | Auth | Opis |
|--------|----------|:----:|------|
| GET | `/api/pokemon` | - | Lista (paginacja, filtry) |
| GET | `/api/pokemon/:id` | - | Szczegóły |

### Pokedex użytkownika
| Metoda | Endpoint | Auth | Opis |
|--------|----------|:----:|------|
| GET | `/api/pokedex` | JWT | Złapane pokemony |
| POST | `/api/pokedex` | JWT | Złap pokemona |
| DELETE | `/api/pokedex/:id` | JWT | Wypuść pokemona |

## Przykłady użycia

```bash
# Rejestracja
curl -X POST "http://localhost:3001/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"ash@pokemon.com","password":"pikachu123"}'

# Logowanie
curl -X POST "http://localhost:3001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"ash@pokemon.com","password":"pikachu123"}'

# Lista pokemonów (type filter)
curl "http://localhost:3001/api/pokemon?type=Fire&limit=10"

# Złap pokemona (wymaga tokenu)
curl -X POST "http://localhost:3001/api/pokedex" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"pokemonId":25,"nickname":"Sparky"}'
```

## JWT Token

- Token ważny: **30 minut**
- Przed wygaśnięciem użyj `POST /api/auth/refresh` aby otrzymać nowy token
- Token przekazywany w nagłówku: `Authorization: Bearer <TOKEN>`

## Struktura projektu

```
pokeapi/
├── prisma/
│   ├── schema.prisma    # Modele bazy danych
│   └── seed.ts          # Skrypt seedujący (PokeAPI)
├── public/
│   └── pokemon/         # Obrazki pokemonów (*.png)
├── src/
│   ├── app/
│   │   └── api/
│   │       ├── auth/    # Endpointy autentykacji
│   │       ├── pokemon/ # Endpointy pokemonów
│   │       └── pokedex/ # Endpointy pokedexu
│   └── lib/
│       ├── auth.ts      # JWT utilities
│       └── prisma.ts    # Prisma client
├── endpoints.md         # Dokumentacja API
└── README.md
```

## Dane Pokemon

- **Źródło danych:** [PokeAPI](https://pokeapi.co)
- **Źródło obrazków:** [pokemon.com](https://www.pokemon.com)
- **Ilość:** 251 (Generacja 1 + 2)

## Licencja

MIT
