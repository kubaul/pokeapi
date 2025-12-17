# Pokedex API - Dokumentacja Endpointów

Base URL: `http://localhost:3001`

---

## Autentykacja

### POST /api/auth/register

Rejestracja nowego użytkownika.

**Request:**
```bash
curl -X POST "http://localhost:3001/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "cmihjc9jm0003sd8konqphl8t",
    "email": "docs@example.com",
    "createdAt": "2025-11-27T14:35:02.098Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Błędy:**
- `400` - Email i hasło są wymagane / Hasło musi mieć min. 6 znaków
- `409` - Użytkownik z tym emailem już istnieje

---

### POST /api/auth/login

Logowanie użytkownika.

**Request:**
```bash
curl -X POST "http://localhost:3001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"docs@example.com","password":"password123"}'
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "cmihjc9jm0003sd8konqphl8t",
    "email": "docs@example.com",
    "createdAt": "2025-11-27T14:35:02.098Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWloamM5am0wMDAzc2Q4a29ucXBobDh0IiwiZW1haWwiOiJkb2NzQGV4YW1wbGUuY29tIiwiaWF0IjoxNzY0MjU0MTIzLCJleHAiOjE3NjQ4NTg5MjN9.uUrQZB_PIOQ06L8Qip7rmqM6atjhi-AD41xa-CxTQwQ"
}
```

**Błędy:**
- `400` - Email i hasło są wymagane
- `401` - Nieprawidłowy email lub hasło

---

### GET /api/auth/me

Pobieranie danych zalogowanego użytkownika.

**Request:**
```bash
curl "http://localhost:3001/api/auth/me" \
  -H "Authorization: Bearer <TOKEN>"
```

**Response (200 OK):**
```json
{
  "id": "cmihjc9jm0003sd8konqphl8t",
  "email": "docs@example.com",
  "createdAt": "2025-11-27T14:35:02.098Z",
  "caughtCount": 0
}
```

**Błędy:**
- `401` - Unauthorized (brak lub nieprawidłowy token)
- `404` - Użytkownik nie znaleziony

---

### POST /api/auth/refresh

Odświeżenie tokenu JWT. Token jest ważny przez 30 minut - przed wygaśnięciem należy wywołać ten endpoint aby otrzymać nowy token.

**Request:**
```bash
curl -X POST "http://localhost:3001/api/auth/refresh" \
  -H "Authorization: Bearer <TOKEN>"
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWloamM5am0wMDAzc2Q4a29ucXBobDh0IiwiZW1haWwiOiJkb2NzQGV4YW1wbGUuY29tIiwiaWF0IjoxNzY0MjU0MTAyLCJleHAiOjE3NjQ4NTg5MDJ9.-fjOMxeNYJ96omVycREDIFlUjXLtWCj0A_UEMD-mm0A",
  "expiresIn": 1800
}
```

> **Uwaga:** `expiresIn` jest wyrażone w sekundach (1800 = 30 minut). Klient powinien odświeżyć token przed upływem tego czasu.

**Błędy:**
- `401` - Invalid or expired token (token wygasł lub jest nieprawidłowy)
- `404` - User not found (użytkownik został usunięty)

---

## Pokemony

### GET /api/pokemon

Lista wszystkich pokemonów z paginacją i filtrami.

**Query Parameters:**
| Parametr | Typ | Domyślnie | Opis |
|----------|-----|-----------|------|
| `page` | number | 1 | Numer strony |
| `limit` | number | 20 | Ilość na stronę (max 100) |
| `type` | string | - | Filtr po typie (np. "Fire", "Water") |
| `search` | string | - | Szukaj po nazwie |

**Request (podstawowy):**
```bash
curl "http://localhost:3001/api/pokemon?limit=3&page=1"
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Bulbasaur",
      "types": ["Grass", "Poison"],
      "imageUrl": "/pokemon/001.png",
      "caught": false
    },
    {
      "id": 2,
      "name": "Ivysaur",
      "types": ["Grass", "Poison"],
      "imageUrl": "/pokemon/002.png",
      "caught": false
    },
    {
      "id": 3,
      "name": "Venusaur",
      "types": ["Grass", "Poison"],
      "imageUrl": "/pokemon/003.png",
      "caught": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 3,
    "total": 251,
    "totalPages": 84
  }
}
```

**Request (z filtrem typu):**
```bash
curl "http://localhost:3001/api/pokemon?type=Fire&limit=3"
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 4,
      "name": "Charmander",
      "types": ["Fire"],
      "imageUrl": "/pokemon/004.png",
      "caught": false
    },
    {
      "id": 5,
      "name": "Charmeleon",
      "types": ["Fire"],
      "imageUrl": "/pokemon/005.png",
      "caught": false
    },
    {
      "id": 6,
      "name": "Charizard",
      "types": ["Fire", "Flying"],
      "imageUrl": "/pokemon/006.png",
      "caught": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 3,
    "total": 12,
    "totalPages": 4
  }
}
```

> **Uwaga:** Jeśli użytkownik jest zalogowany (przekazuje token JWT), pole `caught` wskazuje czy pokemon został złapany przez tego użytkownika.

---

### GET /api/pokemon/:id

Szczegółowe informacje o pojedynczym pokemonie.

**Request:**
```bash
curl "http://localhost:3001/api/pokemon/6"
```

**Response (200 OK):**
```json
{
  "id": 6,
  "name": "Charizard",
  "category": "Flame",
  "height": "5' 07\"",
  "weight": "199.5 lbs",
  "types": ["Fire", "Flying"],
  "weaknesses": ["Water", "Ground", "Rock", "Electric", "Ice"],
  "abilities": [
    {
      "name": "Blaze",
      "description": ""
    },
    {
      "name": "Solar Power",
      "description": "Hidden Ability"
    }
  ],
  "evolutions": [4, 5, 6],
  "description": "Spits fire that is hot enough to melt boulders. Known to cause forest fires unintentionally.",
  "imageUrl": "/pokemon/006.png",
  "caught": false
}
```

**Błędy:**
- `400` - Nieprawidłowe ID pokemona
- `404` - Pokemon nie znaleziony

---

## Pokedex Użytkownika

> Wszystkie endpointy Pokedex wymagają autoryzacji (token JWT w nagłówku `Authorization: Bearer <TOKEN>`)

### GET /api/pokedex

Lista złapanych pokemonów przez zalogowanego użytkownika.

**Request:**
```bash
curl "http://localhost:3001/api/pokedex" \
  -H "Authorization: Bearer <TOKEN>"
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "pokemonId": 6,
      "nickname": "Flame",
      "caughtAt": "2025-11-27T14:35:23.820Z",
      "pokemon": {
        "id": 6,
        "name": "Charizard",
        "types": ["Fire", "Flying"],
        "imageUrl": "/pokemon/006.png"
      }
    }
  ],
  "stats": {
    "caught": 1,
    "total": 251,
    "percentage": 0.40
  }
}
```

**Błędy:**
- `401` - Unauthorized

---

### POST /api/pokedex

Dodanie pokemona do pokedexu użytkownika.

**Request Body:**
| Pole | Typ | Wymagane | Opis |
|------|-----|----------|------|
| `pokemonId` | number | Tak | ID pokemona |
| `nickname` | string | Nie | Opcjonalna nazwa |

**Request:**
```bash
curl -X POST "http://localhost:3001/api/pokedex" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"pokemonId":6,"nickname":"Flame"}'
```

**Response (201 Created):**
```json
{
  "pokemonId": 6,
  "nickname": "Flame",
  "caughtAt": "2025-11-27T14:35:23.820Z",
  "pokemon": {
    "id": 6,
    "name": "Charizard",
    "types": ["Fire", "Flying"],
    "imageUrl": "/pokemon/006.png"
  }
}
```

**Błędy:**
- `400` - pokemonId jest wymagany i musi być liczbą
- `401` - Unauthorized
- `404` - Pokemon nie znaleziony
- `409` - Pokemon już został złapany

---

### DELETE /api/pokedex/:pokemonId

Usunięcie pokemona z pokedexu użytkownika.

**Request:**
```bash
curl -X DELETE "http://localhost:3001/api/pokedex/6" \
  -H "Authorization: Bearer <TOKEN>"
```

**Response (200 OK):**
```json
{
  "message": "Pokemon removed from Pokedex"
}
```

**Błędy:**
- `400` - Nieprawidłowe ID pokemona
- `401` - Unauthorized
- `404` - Pokemon nie znajduje się w Twoim Pokedexie

---

## Obrazki

Obrazki pokemonów są dostępne statycznie:

```
http://localhost:3001/pokemon/001.png  # Bulbasaur
http://localhost:3001/pokemon/025.png  # Pikachu
http://localhost:3001/pokemon/006.png  # Charizard
```

Format: `/pokemon/{numer_3_cyfrowy}.png`

---

## Typy Pokemonów

Dostępne typy do filtrowania:
- Normal, Fire, Water, Electric, Grass, Ice
- Fighting, Poison, Ground, Flying, Psychic, Bug
- Rock, Ghost, Dragon, Dark, Steel, Fairy

---

## Mapa Endpointów

```
/api
├── /auth
│   ├── POST /register      → Rejestracja użytkownika
│   ├── POST /login         → Logowanie (zwraca JWT, ważny 30 min)
│   ├── GET  /me            → Dane zalogowanego użytkownika [AUTH]
│   └── POST /refresh       → Odświeżenie tokenu JWT [AUTH]
│
├── /pokemon
│   ├── GET  /              → Lista pokemonów (paginacja, filtry)
│   │   ├── ?page=1         → Numer strony
│   │   ├── ?limit=20       → Ilość na stronę
│   │   ├── ?type=Fire      → Filtr po typie
│   │   └── ?search=char    → Szukaj po nazwie
│   │
│   └── GET  /:id           → Szczegóły pokemona
│       └── /6              → np. Charizard
│
└── /pokedex [AUTH]
    ├── GET  /              → Lista złapanych pokemonów
    ├── POST /              → Dodaj pokemona do pokedexu
    │   └── body: {pokemonId, nickname?}
    │
    └── DELETE /:pokemonId  → Usuń pokemona z pokedexu
        └── /6              → np. usuń Charizarda

[AUTH] = wymaga nagłówka: Authorization: Bearer <TOKEN>
```

### Szybki przegląd

| Metoda | Endpoint | Auth | Opis |
|--------|----------|:----:|------|
| POST | `/api/auth/register` | - | Rejestracja |
| POST | `/api/auth/login` | - | Logowanie (token ważny 30 min) |
| GET | `/api/auth/me` | JWT | Dane użytkownika |
| POST | `/api/auth/refresh` | JWT | Odświeżenie tokenu |
| GET | `/api/pokemon` | - | Lista pokemonów |
| GET | `/api/pokemon/:id` | - | Szczegóły pokemona |
| GET | `/api/pokedex` | JWT | Moje złapane |
| POST | `/api/pokedex` | JWT | Złap pokemona |
| DELETE | `/api/pokedex/:id` | JWT | Wypuść pokemona |
