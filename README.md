# JoinIn

JoinIn er en app til fælles events. Du kan lave et event, og andre kan se det og melde sig til.

Projektet består af tre dele:

| Del | Teknologi | Repo |
|---|---|---|
| Backend (API) | NestJS + Neo4j | [JoinInNESTJS](https://github.com/TheWebberMan/JoinInNESTJS) (det her repo) |
| Web-app | Next.js | [JoinInWeb](https://github.com/TheWebberMan/JoinInWeb) |
| Mobil-app | Expo (React Native) | [JoinInNative](https://github.com/TheWebberMan/JoinInNative) |

---

## For eksaminator og censor

### Gruppen

| Navn | GitHub |
|---|---|
| Anton B. Christensen | [TheWebberMan](https://github.com/TheWebberMan) |
| Markus Gerberg Simonsen | [Gerberg1](https://github.com/Gerberg1) |
| Daniel Hansen | TODO: brugernavn |

---

## For brugere

### Hvad kan appen?

- Du opretter en konto og bekræfter din mail.
- Du kan lave et event med titel, tekst, billede, dato, adresse og tags.
- Du vælger en aldersgruppe (min og max alder). Kun brugere i den gruppe kan se eventet.
- Andre kan se dit event og melde sig til. De kan også melde sig fra igen.
- Under hvert event vises andre events, som de samme folk deltager i.
- Gamle events (dato før i dag) bliver skjult.

### Prøv den

Appen kører på en Hetzner-server:

- Web: `http://TODO-IP:3001`
- API: `http://TODO-IP:3000`

Mobil-appen kan køres med Expo Go. Se [JoinInNative](https://github.com/TheWebberMan/JoinInNative).

### Testbrugere

| Rolle | Email | Password |
|---|---|---|
| Admin | TODO | TODO |
| Bruger (20 år) | TODO | TODO |
| Bruger (40 år) | TODO | TODO |

De to brugere har forskellig alder. Så kan du se, at de ikke ser de samme events.

---

## For udviklere

### Det skal du have

- En IDE, fx VS Code
- Node.js 22
- Docker Desktop (til backend og database)
- Neo4j Desktop, hvis du vil se data i grafen (valgfrit)
- Expo Go på din telefon (til mobil-appen)

### Kør backend lokalt

```bash
git clone https://github.com/TheWebberMan/JoinInNESTJS.git
cd JoinInNESTJS
cp .env.example .env        # udfyld værdierne
docker compose up --build
```

Det starter to containere: Neo4j og NestJS. API'et kører på `http://localhost:3000`.

Uden Docker kan du køre `npm install` og `npm run start:dev`. Så skal Neo4j køre et andet sted, fx i Neo4j Desktop.

Tjek `.env.example` for alle variabler. De vigtigste er:

- `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`: adgang til databasen.
- `JWT_SECRET`: nøglen, der signerer login-tokens.
- `RESEND_API_KEY` og `MAIL_FROM`: til mails om bekræftelse.
- `FRONTEND_URL`: hvor linket i mailen skal pege hen.

### Kør web-appen lokalt

```bash
git clone https://github.com/TheWebberMan/JoinInWeb.git
cd JoinInWeb
npm install
npm run dev                 # kører på http://localhost:3001
```

### Kør mobil-appen lokalt

```bash
git clone https://github.com/TheWebberMan/JoinInNative.git
cd JoinInNative
npm install
npx expo start              # scan QR-koden med Expo Go
```

Sæt `EXPO_PUBLIC_API_URL` i `.env` til din computers IP, fx `http://192.168.1.20:3000`. Telefonen kan ikke nå `localhost`.

### Arkitektur

**Backend:** NestJS med en lagdelt struktur, som minder om MVC:

```
Controller  →  Service  →  Repository  →  Neo4j
(routes)       (regler)     (Cypher)
```

- **Controller** tager imod HTTP-kaldet og validerer input med DTO'er (`class-validator`).
- **Service** har forretningslogikken, fx at kun værten må rette sit event.
- **Repository** er skrevet af os selv. Det kører rå Cypher-queries mod Neo4j med `neo4j-driver`. Vi bruger ikke en ORM.

Vi valgte **Neo4j** (en grafdatabase), fordi data er relationer: hvem er vært, og hvem deltager. Det gør det let at finde "relaterede events".

Grafen ser sådan ud:

```
(:User)-[:HOSTS]->(:Event)
(:User)-[:PARTICIPATES_IN {joinedAt}]->(:Event)
```

Constraints og indexes bliver lavet, når appen starter (`src/database/neo4j-schema.service.ts`).

**Login:** JWT. Du får et token ved `POST /auth/login`. Det sendes med som `Authorization: Bearer <token>`. `AuthGuard` tjekker tokenet, og `RolesGuard` tjekker rollen.

**Web-app:** Next.js med App Router (mappe-baseret routing). Alle kald går til `/api/*`. Next sender dem videre til NestJS (en rewrite i `next.config.ts`).

**Mobil-app:** Expo med Expo Router og Stack-navigation. `Stack.Protected` sørger for, at man kun ser login, til man er logget ind.

### Mapper og navne

```
src/
  auth/        login, signup, mail-bekræftelse, guards og @Roles
  users/       brugere: controller, service, repository, DTO'er
  events/      events: controller, service, repository, DTO'er, tags
  database/    Neo4j-driver og schema (constraints og indexes)
  mail/        mails via Resend
  common/      fælles enums (roller, køn, status)
test/          e2e-tests
```

Navne følger NestJS' stil:

- Filer: `kebab-case` med type til sidst, fx `create-event.dto.ts` og `events.service.ts`.
- Klasser: `PascalCase`, fx `EventsService`.
- Variabler og metoder: `camelCase`.
- Projektet er ESM. Relative imports ender på `.js`.

### Endpoints

🔒 = kræver login. 👑 = kræver rollen ADMIN.

**Auth**

| Metode | Route | Adgang | Hvad |
|---|---|---|---|
| POST | `/auth/signup` | Åben | Opret bruger |
| POST | `/auth/login` | Åben | Log ind, får JWT |
| GET | `/auth/verify?token=` | Åben | Bekræft mail |
| POST | `/auth/resend-verification` | Åben | Send mailen igen |
| GET | `/auth/me` | 🔒 👑 | Info fra dit token |

**Events**

| Metode | Route | Adgang | Hvad |
|---|---|---|---|
| GET | `/events` | 🔒 | Alle kommende events i din aldersgruppe |
| GET | `/events/:id` | 🔒 | Ét event (404 hvis du er uden for aldersgruppen) |
| GET | `/events/related/:id` | 🔒 | Op til 10 relaterede events |
| GET | `/events/participating` | 🔒 | Id'er på events, du deltager i |
| POST | `/events` | 🔒 | Opret event. Du bliver vært |
| PATCH | `/events/:id` | 🔒 | Ret dit eget event |
| DELETE | `/events/:id` | 🔒 | Slet dit eget event |
| POST | `/events/participate/:id` | 🔒 | Meld dig til eller fra |
| GET | `/events/participants/:id` | 🔒 👑 | Se deltagere |

**Users**

| Metode | Route | Adgang | Hvad |
|---|---|---|---|
| GET | `/users` | 🔒 | Alle brugere |
| GET | `/users/:id` | 🔒 | Én bruger |
| PATCH | `/users/:id` | 🔒 | Ret din egen mail og dit password |
| DELETE | `/users/:id` | 🔒 | Slet din egen konto |
| GET | `/users/reports/:id` | 🔒 👑 | Antal rapporter på en bruger |
| GET | `/users/ban/:id` | 🔒 👑 | Ban eller unban en bruger |
| GET | `/users/admins/:id` | 🔒 👑 | Gør en bruger til admin |

Web-appen har ingen egne API-routes. Den sender bare `/api/*` videre til tabellerne ovenfor.

### Brugere og roller

| Rolle | Kan |
|---|---|
| `USER` | Lave, rette og slette egne events. Melde sig til events i sin aldersgruppe. |
| `ADMIN` | Alt det samme, og ser alle events uanset alder. Kan se deltagere, banne brugere og gøre andre til admin. |

Nye brugere er altid `USER`. Den første admin skal laves direkte i databasen:

```cypher
MATCH (u:User {email: 'din@mail.dk'}) SET u.role = 'ADMIN'
```

En bruger har også en status (`profile_standing`): `OKAY` eller `BANNED`.

### Andet

- **Aldersgruppe:** Et event har `minAge` og `maxAge`. Filteret ligger i Cypher (`AGE_FILTER` i `events.repository.ts`). Værten ser altid sine egne events. Events uden aldersgrænse vises for alle.
- **Mail:** Uden eget domæne kan Resend kun sende til den mail, kontoen er lavet med. Linket bliver så skrevet i loggen i stedet.
- **Tests:** `npm test` (Vitest) og `npm run test:e2e`.

---

## For AI-agenter

Hvert repo har en `AGENTS.md`. Den læser agenter som Claude Code, Codex og Cursor selv. Den forklarer bl.a., at projektet er ESM, og at tests kører på Vitest.

Sådan kommer du i gang med Claude Code:

1. Installer Claude Code: `npm install -g @anthropic-ai/claude-code`
2. Åbn en terminal i repoet og skriv `claude`.
3. Bed den evt. køre `/init`. Så laver den en `CLAUDE.md` med overblik over koden.

Gode råd:

- Åbn mappen `JoinInAPP/` med alle tre repos. Så kan agenten rette i backend og frontend på én gang.
- Giv aldrig agenten din rigtige `.env` med produktions-data, hvis du kan undgå det. Brug en lokal Neo4j i Docker.
- Bed agenten køre `npx tsc --noEmit` og testene, før du committer.
