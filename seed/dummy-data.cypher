// =====================================================================
// JoinIn – dummy data til Neo4j (eksamen)
// 43 brugere, 33 events, 32 HOSTS-kanter og 243 PARTICIPATES_IN-kanter.
// Køres automatisk af 'seed'-servicen i docker-compose.yml, hver gang man kører docker compose up.
//
// Login for alle testbrugere:  <navn>@joinin.test  /  Test1234   (fx anna@joinin.test)
// Admins:                       admin@joinin.test og ida@joinin.test
//
// Lidt af hvert:
//   Roller:        2 ADMIN, resten USER
//   Køn:           MALE, FEMALE og OTHER (Kim, Robin, Sam, Admin)
//   BANNED:        Magnus (5 rapporter), Sam (6), Liva (7)  -> kan ikke logge ind
//   3+ rapporter:  Oscar (3), Mathilde (3), Elias (4)       -> stadig OKAY
//   Få rapporter:  Theo (1), Lucas (2)
//   Ikke verificeret email: Vigga, Esther                   -> kan ikke logge ind
//   Events:        alle 8 tags, aldersgrænser (15-19, 18+, 40+, 65+, ingen),
//                  3 overståede, 1 uden deltagere (Bridge 65+), 1 uden vært (Loppemarked)
//
// Sådan kører du det:
//   Neo4j Browser / Aura Query: indsæt HELE filen og tryk kør (flere statements adskilt af ; er tilladt).
//   cypher-shell:               cypher-shell -d <database> -f neo4j-dummy-data.cypher
//
// Scriptet kan køres flere gange: alt bruger MERGE på id, så der ikke kommer dubletter.
// Dine egne rigtige brugere og events bliver ikke rørt.
// =====================================================================


// ---------------------------------------------------------------------
// 0) (Valgfrit) Fjern TIDLIGERE dummy data først.
//    Fjern // foran de to linjer, hvis du vil starte forfra.
//    Rammer kun testbrugere (@joinin.test) og events med id 101-133.
// ---------------------------------------------------------------------
// MATCH (u:User) WHERE u.email ENDS WITH '@joinin.test' DETACH DELETE u;
// MATCH (e:Event) WHERE e.id >= 101 AND e.id <= 133 DETACH DELETE e;


// ---------------------------------------------------------------------
// 1) Brugere (:User)
//    UNWIND laver listen om til rækker, så alle brugere oprettes i ÉN query
//    i stedet for én query pr. bruger (batching).
// ---------------------------------------------------------------------
UNWIND [
  {id: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', name: 'Mads', email: 'mads@joinin.test', age: 24, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-01T00:00:00.000Z'},
  {id: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', name: 'Anna', email: 'anna@joinin.test', age: 22, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-03T01:00:00.000Z'},
  {id: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', name: 'Sofie', email: 'sofie@joinin.test', age: 27, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-05T02:00:00.000Z'},
  {id: '0e323d94-e4c4-50d0-ad00-453361a32886', name: 'Jonas', email: 'jonas@joinin.test', age: 31, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-07T03:00:00.000Z'},
  {id: '0e53b32a-a123-593f-81aa-e2173a74d9a7', name: 'Emma', email: 'emma@joinin.test', age: 19, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-09T04:00:00.000Z'},
  {id: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', name: 'Lucas', email: 'lucas@joinin.test', age: 21, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 2, email_verified: true, created_at: '2026-09-11T05:00:00.000Z'},
  {id: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', name: 'Freja', email: 'freja@joinin.test', age: 25, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-13T06:00:00.000Z'},
  {id: 'af6dadfe-490f-5191-babc-01e5f5edd553', name: 'Oliver', email: 'oliver@joinin.test', age: 29, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-15T00:00:00.000Z'},
  {id: 'f01d0ea0-4b8e-57e2-811e-b207d61304b9', name: 'Ida', email: 'ida@joinin.test', age: 34, gender: 'FEMALE', role: 'ADMIN', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-17T01:00:00.000Z'},
  {id: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', name: 'William', email: 'william@joinin.test', age: 18, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-19T02:00:00.000Z'},
  {id: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', name: 'Clara', email: 'clara@joinin.test', age: 23, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-21T03:00:00.000Z'},
  {id: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', name: 'Noah', email: 'noah@joinin.test', age: 26, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-23T04:00:00.000Z'},
  {id: 'd9cac753-1849-5975-9f2c-a4b431fa4911', name: 'Laura', email: 'laura@joinin.test', age: 30, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-25T05:00:00.000Z'},
  {id: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', name: 'Victor', email: 'victor@joinin.test', age: 45, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-09-27T06:00:00.000Z'},
  {id: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', name: 'Mathilde', email: 'mathilde@joinin.test', age: 20, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 3, email_verified: true, created_at: '2026-09-29T00:00:00.000Z'},
  {id: '0427efc8-93af-551b-a38c-b4707e7e025a', name: 'Emil', email: 'emil@joinin.test', age: 17, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-01T01:00:00.000Z'},
  {id: '619942e5-9ee6-555a-a5be-56e0bf055ffa', name: 'Alma', email: 'alma@joinin.test', age: 16, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-03T02:00:00.000Z'},
  {id: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', name: 'Frederik', email: 'frederik@joinin.test', age: 38, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-05T03:00:00.000Z'},
  {id: '5aaf890a-2a00-5906-85db-b2789f216fa3', name: 'Josefine', email: 'josefine@joinin.test', age: 28, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-07T04:00:00.000Z'},
  {id: '11b71ec7-344b-51be-b487-167372b44ca0', name: 'Magnus', email: 'magnus@joinin.test', age: 22, gender: 'MALE', role: 'USER', profile_standing: 'BANNED', reports: 5, email_verified: true, created_at: '2026-10-09T05:00:00.000Z'},
  {id: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', name: 'Karla', email: 'karla@joinin.test', age: 52, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-11T06:00:00.000Z'},
  {id: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', name: 'Alexander', email: 'alexander@joinin.test', age: 33, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-13T00:00:00.000Z'},
  {id: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', name: 'Agnes', email: 'agnes@joinin.test', age: 24, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-15T01:00:00.000Z'},
  {id: '6bc92904-fa5d-5690-987c-1231f897fef9', name: 'Christian', email: 'christian@joinin.test', age: 61, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-17T02:00:00.000Z'},
  {id: 'a49a936e-28e1-518a-8002-e294a12f16be', name: 'Ella', email: 'ella@joinin.test', age: 18, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-19T03:00:00.000Z'},
  {id: '920722bd-b1fa-51ec-a911-2598d90d6eff', name: 'Sebastian', email: 'sebastian@joinin.test', age: 27, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-21T04:00:00.000Z'},
  {id: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', name: 'Nora', email: 'nora@joinin.test', age: 35, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-23T05:00:00.000Z'},
  {id: '9d915d02-0508-5f8c-82a9-5f49428adab6', name: 'Elias', email: 'elias@joinin.test', age: 20, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 4, email_verified: true, created_at: '2026-10-25T06:00:00.000Z'},
  {id: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', name: 'Asta', email: 'asta@joinin.test', age: 42, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-27T00:00:00.000Z'},
  {id: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', name: 'Malthe', email: 'malthe@joinin.test', age: 25, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-10-29T01:00:00.000Z'},
  {id: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', name: 'Liva', email: 'liva@joinin.test', age: 21, gender: 'FEMALE', role: 'USER', profile_standing: 'BANNED', reports: 7, email_verified: true, created_at: '2026-10-31T02:00:00.000Z'},
  {id: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', name: 'Aksel', email: 'aksel@joinin.test', age: 48, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-02T03:00:00.000Z'},
  {id: 'a002d181-a826-50b2-b666-d43eba933785', name: 'Signe', email: 'signe@joinin.test', age: 29, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-04T04:00:00.000Z'},
  {id: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', name: 'Oscar', email: 'oscar@joinin.test', age: 19, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 3, email_verified: true, created_at: '2026-11-06T05:00:00.000Z'},
  {id: '998a09d6-3f10-55fb-9ed2-20dc82735482', name: 'Marie', email: 'marie@joinin.test', age: 26, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-08T06:00:00.000Z'},
  {id: '041b2349-d79f-5a10-b601-53c31e17f625', name: 'Carl', email: 'carl@joinin.test', age: 55, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-10T00:00:00.000Z'},
  {id: 'daac24d6-2738-5173-b816-a32c7312ac7e', name: 'Esther', email: 'esther@joinin.test', age: 23, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: false, created_at: '2026-11-12T01:00:00.000Z'},
  {id: '14236126-b042-50b2-94e5-2ab90b745469', name: 'Theo', email: 'theo@joinin.test', age: 30, gender: 'MALE', role: 'USER', profile_standing: 'OKAY', reports: 1, email_verified: true, created_at: '2026-11-14T02:00:00.000Z'},
  {id: '24c32bdc-57fd-53d0-8306-e3283e4e06d5', name: 'Vigga', email: 'vigga@joinin.test', age: 17, gender: 'FEMALE', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: false, created_at: '2026-11-16T03:00:00.000Z'},
  {id: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', name: 'Kim', email: 'kim@joinin.test', age: 27, gender: 'OTHER', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-18T04:00:00.000Z'},
  {id: '0e26a920-2bc5-596e-a550-95737a4e8e57', name: 'Robin', email: 'robin@joinin.test', age: 33, gender: 'OTHER', role: 'USER', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-20T05:00:00.000Z'},
  {id: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', name: 'Sam', email: 'sam@joinin.test', age: 19, gender: 'OTHER', role: 'USER', profile_standing: 'BANNED', reports: 6, email_verified: true, created_at: '2026-11-22T06:00:00.000Z'},
  {id: 'ed7468ba-1016-5e56-9f39-1b0b2c14656a', name: 'Admin Testesen', email: 'admin@joinin.test', age: 35, gender: 'OTHER', role: 'ADMIN', profile_standing: 'OKAY', reports: 0, email_verified: true, created_at: '2026-11-24T00:00:00.000Z'}
] AS row
MERGE (u:User {id: row.id})
SET u.name             = row.name,
    u.email            = row.email,
    u.age              = row.age,
    u.gender           = row.gender,
    u.role             = row.role,
    u.profile_standing = row.profile_standing,
    u.reports          = row.reports,
    u.created_at       = datetime(row.created_at),
    u.password         = '$2b$10$6CbYh8HNdYdU0gNS2p6R9.IB4802x.KK3yavI5.uLuh4BMADR2WC6',
    u.email_verified   = row.email_verified;


// ---------------------------------------------------------------------
// 2) Events (:Event)
//    tags gemmes som en liste direkte på noden (ingen ekstra tabel som i SQL).
//    date gemmes som tekst, ligesom når appen opretter et event.
// ---------------------------------------------------------------------
UNWIND [
  {id: 101, title: 'Fredagsbrætspil', description: 'Catan, Ticket to Ride og hyggelige mennesker. Tag gerne dit eget spil med.', tags: ['games', 'social'], image: 'https://picsum.photos/seed/joinin101/800/500', date: '2027-01-15T17:00:00.000Z', address: 'Bastard Café, Rådhusstræde 13, København', minAge: 18, maxAge: 40},
  {id: 102, title: 'Løbeklub i Fælledparken', description: '5 km i roligt tempo. Alle niveauer er velkomne.', tags: ['sport', 'outdoor'], image: 'https://picsum.photos/seed/joinin102/800/500', date: '2027-01-17T08:00:00.000Z', address: 'Fælledparken, København Ø', minAge: 16, maxAge: 70},
  {id: 103, title: 'Ramen-aften', description: 'Vi prøver menuen igennem sammen og deler regningen.', tags: ['food', 'social'], image: 'https://picsum.photos/seed/joinin103/800/500', date: '2027-01-20T17:30:00.000Z', address: 'Slurp Ramen Joint, Nansensgade 90, København', minAge: 18, maxAge: 99},
  {id: 104, title: 'Techno på Culture Box', description: 'Vi mødes i køen kl. 23. Husk ID.', tags: ['nightlife', 'music'], image: 'https://picsum.photos/seed/joinin104/800/500', date: '2027-01-23T22:00:00.000Z', address: 'Culture Box, Kronprinsessegade 54A, København', minAge: 18, maxAge: 35},
  {id: 105, title: 'Kunstmuseum-søndag', description: 'Rundtur i Your Rainbow Panorama og den nye udstilling. Kaffe bagefter.', tags: ['culture'], image: 'https://picsum.photos/seed/joinin105/800/500', date: '2027-01-24T11:00:00.000Z', address: 'ARoS, Aros Allé 2, Aarhus', minAge: 16, maxAge: 99},
  {id: 106, title: 'Vinterbadning', description: 'Et hurtigt dyp og sauna. Medbring håndklæde og godt humør.', tags: ['outdoor', 'sport'], image: 'https://picsum.photos/seed/joinin106/800/500', date: '2027-01-30T07:00:00.000Z', address: 'Den Permanente, Aarhus', minAge: 18, maxAge: 70},
  {id: 107, title: 'Pubquiz på Fermentoren', description: 'Hold på 4-6 personer. Vi danner hold på stedet.', tags: ['games', 'social'], image: 'https://picsum.photos/seed/joinin107/800/500', date: '2027-02-03T18:30:00.000Z', address: 'Fermentoren, Halmtorvet 29C, København', minAge: 18, maxAge: 99},
  {id: 108, title: 'Streetfood-tur', description: 'Vi smager os gennem boderne og stemmer om dagens bedste.', tags: ['food'], image: 'https://picsum.photos/seed/joinin108/800/500', date: '2027-02-06T12:00:00.000Z', address: 'Reffen, Refshalevej 167, København', minAge: 16, maxAge: 99},
  {id: 109, title: 'Koncert: Indie-aften', description: 'Tre upcoming bands. Billetter købes selv på forhånd.', tags: ['music', 'nightlife'], image: 'https://picsum.photos/seed/joinin109/800/500', date: '2027-02-11T19:00:00.000Z', address: 'VEGA, Enghavevej 40, København', minAge: 18, maxAge: 45},
  {id: 110, title: 'Fodbold i Kongens Have', description: 'Uformel 5-mands. Vi laver hold på stedet.', tags: ['sport', 'social'], image: 'https://picsum.photos/seed/joinin110/800/500', date: '2027-02-14T13:00:00.000Z', address: 'Kongens Have, København K', minAge: 16, maxAge: 50},
  {id: 111, title: 'Madlavningsaften: Italiensk', description: 'Frisk pasta fra bunden. Vi deler ingredienserne.', tags: ['food', 'social'], image: 'https://picsum.photos/seed/joinin111/800/500', date: '2027-02-18T16:30:00.000Z', address: 'Kulturhuset Islands Brygge, København S', minAge: 18, maxAge: 99},
  {id: 112, title: 'Vandretur i Rold Skov', description: '12 km med frokostpause. Gode sko anbefales.', tags: ['outdoor'], image: 'https://picsum.photos/seed/joinin112/800/500', date: '2027-02-21T09:00:00.000Z', address: 'Rold Skov, Rebild', minAge: 16, maxAge: 99},
  {id: 113, title: 'Karaoke-fest', description: 'Book af privat rum. Vi deler prisen.', tags: ['nightlife', 'music', 'social'], image: 'https://picsum.photos/seed/joinin113/800/500', date: '2027-02-26T20:00:00.000Z', address: 'Sing Sing Karaoke, Aarhus C', minAge: 18, maxAge: 30},
  {id: 114, title: 'Gaming LAN', description: 'Tag din egen computer med. Strøm og internet er på plads.', tags: ['games'], image: 'https://picsum.photos/seed/joinin114/800/500', date: '2027-03-05T15:00:00.000Z', address: 'Studenterhuset, Aalborg', minAge: 15, maxAge: 25},
  {id: 115, title: 'Teaterforestilling', description: 'Vi ser forestillingen sammen og tager en øl bagefter.', tags: ['culture'], image: 'https://picsum.photos/seed/joinin115/800/500', date: '2027-03-09T18:30:00.000Z', address: 'Odense Teater, Jernbanegade 21, Odense', minAge: 16, maxAge: 99},
  {id: 116, title: 'Akustisk jam', description: 'Tag guitar, ukulele eller bare din stemme med.', tags: ['music', 'social'], image: 'https://picsum.photos/seed/joinin116/800/500', date: '2027-03-12T18:00:00.000Z', address: 'Huset KBH, Rådhusstræde 13, København', minAge: 16, maxAge: 99},
  {id: 117, title: 'Kajak på Gudenåen', description: 'Halv dag på vandet. Kajak kan lejes på stedet.', tags: ['outdoor', 'sport'], image: 'https://picsum.photos/seed/joinin117/800/500', date: '2027-03-20T09:00:00.000Z', address: 'Silkeborg Kajakudlejning, Silkeborg', minAge: 16, maxAge: 70},
  {id: 118, title: 'Vinsmagning', description: 'Fem naturvine med en kort introduktion til hver.', tags: ['food', 'culture'], image: 'https://picsum.photos/seed/joinin118/800/500', date: '2027-03-25T18:00:00.000Z', address: 'Den Sorte Gryde, Odense C', minAge: 18, maxAge: 99},
  {id: 119, title: 'Rollespil for begyndere', description: 'En one-shot Dungeons & Dragons-session. Ingen erfaring nødvendig.', tags: ['games', 'culture'], image: 'https://picsum.photos/seed/joinin119/800/500', date: '2027-04-02T15:00:00.000Z', address: 'Faraos Cigarer, Skindergade 27, København', minAge: 16, maxAge: 40},
  {id: 120, title: 'Basketball 3-mod-3', description: 'Turnering med små hold. Vinderholdet giver is.', tags: ['sport'], image: 'https://picsum.photos/seed/joinin120/800/500', date: '2027-04-07T15:00:00.000Z', address: 'Streetbasket, Nørrebroparken, København N', minAge: 16, maxAge: 35},
  {id: 121, title: 'Fotowalk i Aarhus', description: 'Vi går rundt og fotograferer arkitekturen. Telefon er fint.', tags: ['culture', 'outdoor'], image: 'https://picsum.photos/seed/joinin121/800/500', date: '2027-04-11T09:00:00.000Z', address: 'Aarhus Ø, Aarhus', minAge: 16, maxAge: 99},
  {id: 122, title: 'Brunch og brætspil', description: 'Brunch-buffet og lette spil. Perfekt søndagshygge.', tags: ['food', 'games', 'social'], image: 'https://picsum.photos/seed/joinin122/800/500', date: '2027-04-18T09:00:00.000Z', address: 'Mellemrummet, Odense C', minAge: 18, maxAge: 99},
  {id: 123, title: 'Klubaften: House', description: 'DJ-line-up hele natten. Vi mødes før til en drink.', tags: ['nightlife', 'music'], image: 'https://picsum.photos/seed/joinin123/800/500', date: '2027-04-24T20:00:00.000Z', address: 'Kulturværftet, Aalborg', minAge: 18, maxAge: 30},
  {id: 124, title: 'Yoga i parken', description: 'Blid yoga for alle. Medbring måtte.', tags: ['sport', 'outdoor', 'social'], image: 'https://picsum.photos/seed/joinin124/800/500', date: '2027-05-02T07:00:00.000Z', address: 'Botanisk Have, Aarhus', minAge: 16, maxAge: 99},
  {id: 125, title: 'Filmklub: Klassikere', description: 'Vi ser en klassiker og snakker om den bagefter.', tags: ['culture', 'social'], image: 'https://picsum.photos/seed/joinin125/800/500', date: '2027-05-08T17:00:00.000Z', address: 'Cinemateket, Gothersgade 55, København', minAge: 16, maxAge: 99},
  {id: 126, title: 'Grill i Haveforeningen', description: 'Vi tænder grillen. Tag selv kød/grønt med, vi har salater.', tags: ['food', 'outdoor', 'social'], image: 'https://picsum.photos/seed/joinin126/800/500', date: '2027-05-15T14:00:00.000Z', address: 'Haveforeningen Nordvest, København NV', minAge: 18, maxAge: 99},
  {id: 127, title: 'Ungdoms-gamejam', description: 'Lav et spil på 24 timer i små hold. Kun for de 15-19-årige.', tags: ['games'], image: 'https://picsum.photos/seed/joinin127/800/500', date: '2027-05-22T08:00:00.000Z', address: 'Ungdomshuset Odense', minAge: 15, maxAge: 19},
  {id: 128, title: 'Bridge-aften (65+)', description: 'Hyggelig bridge for 65+. Ingen har meldt sig endnu.', tags: ['games', 'social'], image: 'https://picsum.photos/seed/joinin128/800/500', date: '2027-06-10T12:00:00.000Z', address: 'Seniorklubben, Frederiksberg Allé 10, Frederiksberg', minAge: 65, maxAge: 99},
  {id: 129, title: 'Loppemarked på Israels Plads', description: 'Værten har slettet sin konto, så eventet har ingen vært længere.', tags: ['social', 'outdoor'], image: 'https://picsum.photos/seed/joinin129/800/500', date: '2027-06-12T07:00:00.000Z', address: 'Israels Plads, København K', minAge: 0, maxAge: 99},
  {id: 130, title: 'Seniorvandring langs kysten', description: 'Rolig tur langs klinten med en guide fra området.', tags: ['outdoor', 'culture'], image: 'https://picsum.photos/seed/joinin130/800/500', date: '2027-06-05T08:00:00.000Z', address: 'Stevns Klint, Store Heddinge', minAge: 40, maxAge: 99},
  {id: 131, title: 'Julefrokost (overstået)', description: 'Klassisk julefrokost. Dette event ligger i fortiden.', tags: ['food', 'social'], image: 'https://picsum.photos/seed/joinin131/800/500', date: '2026-12-05T17:00:00.000Z', address: 'Mikkeller Bar, Viktoriagade 8, København', minAge: 18, maxAge: 99},
  {id: 132, title: 'Halloween-fest (overstået)', description: 'Udklædning påkrævet. Dette event ligger i fortiden.', tags: ['nightlife', 'social'], image: 'https://picsum.photos/seed/joinin132/800/500', date: '2026-10-31T20:00:00.000Z', address: 'Studenterhuset, Aalborg', minAge: 18, maxAge: 30},
  {id: 133, title: 'Efterårsløb (overstået)', description: '10 km. Dette event ligger i fortiden.', tags: ['sport', 'outdoor'], image: 'https://picsum.photos/seed/joinin133/800/500', date: '2026-11-08T09:00:00.000Z', address: 'Søndermarken, Frederiksberg', minAge: 16, maxAge: 70}
] AS row
MERGE (e:Event {id: row.id})
SET e.title       = row.title,
    e.description = row.description,
    e.tags        = row.tags,
    e.image       = row.image,
    e.date        = row.date,
    e.address     = row.address,
    e.minAge      = row.minAge,
    e.maxAge      = row.maxAge;


// ---------------------------------------------------------------------
// 3) Værter: (:User)-[:HOSTS]->(:Event)
//    Referencen ER kanten. Eventet har intet host_id-felt.
// ---------------------------------------------------------------------
UNWIND [
  {host: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 101},  // Mads → Fredagsbrætspil
  {host: '0e323d94-e4c4-50d0-ad00-453361a32886', event: 102},  // Jonas → Løbeklub i Fælledparken
  {host: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 103},  // Sofie → Ramen-aften
  {host: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 104},  // Lucas → Techno på Culture Box
  {host: 'f01d0ea0-4b8e-57e2-811e-b207d61304b9', event: 105},  // Ida → Kunstmuseum-søndag
  {host: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 106},  // Freja → Vinterbadning
  {host: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 107},  // Alexander → Pubquiz på Fermentoren
  {host: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 108},  // Oliver → Streetfood-tur
  {host: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 109},  // Clara → Koncert: Indie-aften
  {host: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 110},  // Noah → Fodbold i Kongens Have
  {host: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 111},  // Laura → Madlavningsaften: Italiensk
  {host: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 112},  // Victor → Vandretur i Rold Skov
  {host: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 113},  // Mathilde → Karaoke-fest
  {host: '0427efc8-93af-551b-a38c-b4707e7e025a', event: 114},  // Emil → Gaming LAN
  {host: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 115},  // Frederik → Teaterforestilling
  {host: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 116},  // Josefine → Akustisk jam
  {host: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 117},  // Freja → Kajak på Gudenåen
  {host: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 118},  // Asta → Vinsmagning
  {host: '14236126-b042-50b2-94e5-2ab90b745469', event: 119},  // Theo → Rollespil for begyndere
  {host: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 120},  // Sebastian → Basketball 3-mod-3
  {host: 'a002d181-a826-50b2-b666-d43eba933785', event: 121},  // Signe → Fotowalk i Aarhus
  {host: '998a09d6-3f10-55fb-9ed2-20dc82735482', event: 122},  // Marie → Brunch og brætspil
  {host: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 123},  // Oscar → Klubaften: House
  {host: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 124},  // Nora → Yoga i parken
  {host: '041b2349-d79f-5a10-b601-53c31e17f625', event: 125},  // Carl → Filmklub: Klassikere
  {host: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 126},  // Aksel → Grill i Haveforeningen
  {host: '24c32bdc-57fd-53d0-8306-e3283e4e06d5', event: 127},  // Vigga → Ungdoms-gamejam
  {host: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 128},  // Christian → Bridge-aften (65+)
  {host: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 130},  // Christian → Seniorvandring langs kysten
  {host: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 131},  // Sofie → Julefrokost (overstået)
  {host: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 132},  // Mathilde → Halloween-fest (overstået)
  {host: '0e323d94-e4c4-50d0-ad00-453361a32886', event: 133}   // Jonas → Efterårsløb (overstået)
] AS row
MATCH (u:User {id: row.host})
MATCH (e:Event {id: row.event})
MERGE (u)-[:HOSTS]->(e);


// ---------------------------------------------------------------------
// 4) Tilmeldinger: (:User)-[:PARTICIPATES_IN {joinedAt}]->(:Event)
//    joinedAt ligger PÅ kanten. I SQL kræver det en hel koblingstabel (events_users).
// ---------------------------------------------------------------------
UNWIND [
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 103, joinedAt: '2026-12-09T12:54:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 107, joinedAt: '2026-12-06T19:22:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 108, joinedAt: '2026-11-26T22:46:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 110, joinedAt: '2026-12-08T13:33:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 111, joinedAt: '2026-12-04T08:55:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 113, joinedAt: '2026-12-12T12:31:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 116, joinedAt: '2026-11-23T16:04:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 122, joinedAt: '2026-12-10T23:43:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 125, joinedAt: '2026-12-05T13:01:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 129, joinedAt: '2026-12-07T06:31:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 131, joinedAt: '2026-11-12T18:25:00.000Z'},
  {user: '8d34ab4d-9312-57f8-b748-3d0ee83f5e65', event: 132, joinedAt: '2026-10-19T18:46:00.000Z'},
  {user: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', event: 107, joinedAt: '2026-11-23T21:51:00.000Z'},
  {user: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', event: 114, joinedAt: '2026-11-29T09:12:00.000Z'},
  {user: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', event: 115, joinedAt: '2026-12-08T14:33:00.000Z'},
  {user: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', event: 119, joinedAt: '2026-12-13T14:14:00.000Z'},
  {user: '759b4719-bb4a-5c55-89c3-f8ce817ca52d', event: 125, joinedAt: '2026-12-05T19:12:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 108, joinedAt: '2026-12-11T00:04:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 111, joinedAt: '2026-12-11T12:29:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 116, joinedAt: '2026-12-09T03:27:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 118, joinedAt: '2026-12-07T13:41:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 124, joinedAt: '2026-11-25T18:46:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 126, joinedAt: '2026-12-07T09:03:00.000Z'},
  {user: 'fff7a819-0de4-5b3c-b1b8-4ae8088bb2fc', event: 129, joinedAt: '2026-12-07T03:18:00.000Z'},
  {user: '0e323d94-e4c4-50d0-ad00-453361a32886', event: 106, joinedAt: '2026-12-10T14:33:00.000Z'},
  {user: '0e323d94-e4c4-50d0-ad00-453361a32886', event: 110, joinedAt: '2026-12-12T23:14:00.000Z'},
  {user: '0e323d94-e4c4-50d0-ad00-453361a32886', event: 117, joinedAt: '2026-11-30T04:05:00.000Z'},
  {user: '0e53b32a-a123-593f-81aa-e2173a74d9a7', event: 104, joinedAt: '2026-12-13T23:44:00.000Z'},
  {user: '0e53b32a-a123-593f-81aa-e2173a74d9a7', event: 109, joinedAt: '2026-11-29T07:48:00.000Z'},
  {user: '0e53b32a-a123-593f-81aa-e2173a74d9a7', event: 113, joinedAt: '2026-12-12T17:30:00.000Z'},
  {user: '0e53b32a-a123-593f-81aa-e2173a74d9a7', event: 116, joinedAt: '2026-12-09T09:22:00.000Z'},
  {user: '0e53b32a-a123-593f-81aa-e2173a74d9a7', event: 123, joinedAt: '2026-11-25T17:27:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 103, joinedAt: '2026-12-11T18:47:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 109, joinedAt: '2026-11-26T13:41:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 113, joinedAt: '2026-12-11T07:44:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 123, joinedAt: '2026-11-23T22:07:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 125, joinedAt: '2026-12-06T06:13:00.000Z'},
  {user: '8598d0cc-afd6-5d1d-8ae3-23f16800b2a1', event: 132, joinedAt: '2026-09-30T21:03:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 101, joinedAt: '2026-12-09T22:52:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 102, joinedAt: '2026-12-03T05:17:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 110, joinedAt: '2026-12-08T22:59:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 121, joinedAt: '2026-12-07T21:38:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 124, joinedAt: '2026-12-02T01:43:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 129, joinedAt: '2026-11-27T01:59:00.000Z'},
  {user: '1a5a9ce8-2dba-5893-a7b0-c3818c7c7020', event: 133, joinedAt: '2026-10-29T07:54:00.000Z'},
  {user: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 111, joinedAt: '2026-12-08T00:33:00.000Z'},
  {user: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 119, joinedAt: '2026-12-03T23:16:00.000Z'},
  {user: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 122, joinedAt: '2026-12-08T16:24:00.000Z'},
  {user: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 125, joinedAt: '2026-11-25T16:19:00.000Z'},
  {user: 'af6dadfe-490f-5191-babc-01e5f5edd553', event: 126, joinedAt: '2026-12-07T19:30:00.000Z'},
  {user: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', event: 101, joinedAt: '2026-12-04T09:08:00.000Z'},
  {user: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', event: 106, joinedAt: '2026-11-25T09:31:00.000Z'},
  {user: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', event: 107, joinedAt: '2026-12-01T20:35:00.000Z'},
  {user: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', event: 110, joinedAt: '2026-12-01T04:49:00.000Z'},
  {user: 'e14a7ac9-8b44-5ca9-b1a2-7dd747171f6e', event: 117, joinedAt: '2026-11-26T16:40:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 104, joinedAt: '2026-12-04T01:03:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 115, joinedAt: '2026-11-25T13:59:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 118, joinedAt: '2026-12-01T22:26:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 123, joinedAt: '2026-12-02T01:18:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 125, joinedAt: '2026-12-09T16:26:00.000Z'},
  {user: '77f98353-b796-545f-a52f-8dcc6c8ee4ab', event: 126, joinedAt: '2026-12-14T09:19:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 101, joinedAt: '2026-12-02T03:12:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 103, joinedAt: '2026-12-13T12:26:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 106, joinedAt: '2026-12-14T04:48:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 116, joinedAt: '2026-11-24T12:15:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 117, joinedAt: '2026-12-10T17:59:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 124, joinedAt: '2026-12-10T13:11:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 125, joinedAt: '2026-12-10T17:10:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 126, joinedAt: '2026-12-03T09:28:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 131, joinedAt: '2026-11-20T01:54:00.000Z'},
  {user: 'ce7c8b60-cc18-507c-a3b2-399c9a1361aa', event: 132, joinedAt: '2026-10-17T23:03:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 102, joinedAt: '2026-12-05T16:09:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 108, joinedAt: '2026-11-30T04:12:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 112, joinedAt: '2026-12-04T06:29:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 120, joinedAt: '2026-11-30T20:25:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 126, joinedAt: '2026-12-07T02:18:00.000Z'},
  {user: 'd9cac753-1849-5975-9f2c-a4b431fa4911', event: 133, joinedAt: '2026-10-13T15:39:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 102, joinedAt: '2026-12-06T04:53:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 105, joinedAt: '2026-12-09T05:47:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 117, joinedAt: '2026-11-27T07:43:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 118, joinedAt: '2026-12-09T15:05:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 121, joinedAt: '2026-12-04T20:30:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 124, joinedAt: '2026-11-29T08:08:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 125, joinedAt: '2026-11-23T14:57:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 126, joinedAt: '2026-12-12T04:53:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 130, joinedAt: '2026-11-27T23:32:00.000Z'},
  {user: '0ae18475-3e7c-5129-83a8-abbdeeb26e7d', event: 133, joinedAt: '2026-10-18T19:41:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 104, joinedAt: '2026-12-08T03:18:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 109, joinedAt: '2026-12-05T10:46:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 110, joinedAt: '2026-11-30T09:17:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 111, joinedAt: '2026-12-07T22:53:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 122, joinedAt: '2026-12-04T13:35:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 126, joinedAt: '2026-12-03T16:44:00.000Z'},
  {user: 'cf9fbedf-947e-5513-ad9f-d9dffadb6d02', event: 129, joinedAt: '2026-11-25T17:59:00.000Z'},
  {user: '0427efc8-93af-551b-a38c-b4707e7e025a', event: 116, joinedAt: '2026-11-29T09:30:00.000Z'},
  {user: '0427efc8-93af-551b-a38c-b4707e7e025a', event: 119, joinedAt: '2026-12-09T01:34:00.000Z'},
  {user: '619942e5-9ee6-555a-a5be-56e0bf055ffa', event: 102, joinedAt: '2026-11-28T11:18:00.000Z'},
  {user: '619942e5-9ee6-555a-a5be-56e0bf055ffa', event: 110, joinedAt: '2026-11-28T15:32:00.000Z'},
  {user: '619942e5-9ee6-555a-a5be-56e0bf055ffa', event: 114, joinedAt: '2026-12-04T21:04:00.000Z'},
  {user: '619942e5-9ee6-555a-a5be-56e0bf055ffa', event: 120, joinedAt: '2026-12-13T18:34:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 105, joinedAt: '2026-12-06T21:25:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 111, joinedAt: '2026-11-28T03:08:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 112, joinedAt: '2026-11-25T17:18:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 118, joinedAt: '2026-11-26T23:31:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 125, joinedAt: '2026-12-03T12:30:00.000Z'},
  {user: 'e0748bb6-7ad2-5b12-89fa-6d855cca17ca', event: 131, joinedAt: '2026-11-11T20:51:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 101, joinedAt: '2026-12-10T21:54:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 107, joinedAt: '2026-11-24T13:35:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 113, joinedAt: '2026-11-27T10:21:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 122, joinedAt: '2026-12-10T21:50:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 125, joinedAt: '2026-12-03T00:33:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 126, joinedAt: '2026-12-09T06:49:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 129, joinedAt: '2026-12-06T20:02:00.000Z'},
  {user: '5aaf890a-2a00-5906-85db-b2789f216fa3', event: 132, joinedAt: '2026-10-09T11:31:00.000Z'},
  {user: '11b71ec7-344b-51be-b487-167372b44ca0', event: 101, joinedAt: '2026-12-04T14:26:00.000Z'},
  {user: '11b71ec7-344b-51be-b487-167372b44ca0', event: 102, joinedAt: '2026-12-04T15:33:00.000Z'},
  {user: '11b71ec7-344b-51be-b487-167372b44ca0', event: 109, joinedAt: '2026-12-05T11:07:00.000Z'},
  {user: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', event: 105, joinedAt: '2026-12-10T09:02:00.000Z'},
  {user: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', event: 106, joinedAt: '2026-12-08T07:10:00.000Z'},
  {user: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', event: 124, joinedAt: '2026-12-10T04:05:00.000Z'},
  {user: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', event: 129, joinedAt: '2026-12-12T00:00:00.000Z'},
  {user: '29646207-f2f5-5d6d-bfb5-9e1d921b2b8d', event: 130, joinedAt: '2026-12-05T17:36:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 101, joinedAt: '2026-11-24T18:40:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 103, joinedAt: '2026-11-29T13:41:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 108, joinedAt: '2026-12-06T18:52:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 110, joinedAt: '2026-11-30T17:13:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 119, joinedAt: '2026-11-29T21:45:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 122, joinedAt: '2026-12-12T23:43:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 124, joinedAt: '2026-12-07T15:20:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 126, joinedAt: '2026-12-09T17:47:00.000Z'},
  {user: '0ce34c85-5a6c-5430-a06d-01ef6cd148ef', event: 129, joinedAt: '2026-11-26T05:08:00.000Z'},
  {user: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', event: 103, joinedAt: '2026-11-27T03:09:00.000Z'},
  {user: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', event: 104, joinedAt: '2026-12-14T00:10:00.000Z'},
  {user: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', event: 107, joinedAt: '2026-11-30T19:53:00.000Z'},
  {user: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', event: 123, joinedAt: '2026-11-30T09:03:00.000Z'},
  {user: 'a28b529b-73d4-5617-96ea-2d4e48d647cf', event: 126, joinedAt: '2026-11-25T18:15:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 112, joinedAt: '2026-12-03T21:35:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 115, joinedAt: '2026-12-03T14:44:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 117, joinedAt: '2026-12-12T09:33:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 118, joinedAt: '2026-12-09T18:57:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 121, joinedAt: '2026-12-10T22:38:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 125, joinedAt: '2026-11-25T02:38:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 126, joinedAt: '2026-11-29T04:06:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 129, joinedAt: '2026-12-11T03:24:00.000Z'},
  {user: '6bc92904-fa5d-5690-987c-1231f897fef9', event: 133, joinedAt: '2026-10-19T13:21:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 106, joinedAt: '2026-12-05T01:38:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 107, joinedAt: '2026-12-02T09:51:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 110, joinedAt: '2026-11-30T21:39:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 111, joinedAt: '2026-11-25T16:55:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 113, joinedAt: '2026-12-12T03:32:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 116, joinedAt: '2026-11-28T08:38:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 122, joinedAt: '2026-12-14T05:41:00.000Z'},
  {user: 'a49a936e-28e1-518a-8002-e294a12f16be', event: 126, joinedAt: '2026-12-01T06:52:00.000Z'},
  {user: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 103, joinedAt: '2026-12-12T01:24:00.000Z'},
  {user: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 108, joinedAt: '2026-11-24T21:07:00.000Z'},
  {user: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 110, joinedAt: '2026-11-30T17:35:00.000Z'},
  {user: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 117, joinedAt: '2026-11-27T19:48:00.000Z'},
  {user: '920722bd-b1fa-51ec-a911-2598d90d6eff', event: 124, joinedAt: '2026-12-08T16:51:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 102, joinedAt: '2026-11-23T16:40:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 106, joinedAt: '2026-12-05T17:57:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 107, joinedAt: '2026-11-30T10:57:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 112, joinedAt: '2026-11-29T17:25:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 117, joinedAt: '2026-12-08T01:22:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 121, joinedAt: '2026-12-11T19:19:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 122, joinedAt: '2026-11-29T19:27:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 126, joinedAt: '2026-12-03T14:22:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 129, joinedAt: '2026-12-12T01:54:00.000Z'},
  {user: 'b1388a53-3e79-53aa-a29b-299b2a73a9db', event: 133, joinedAt: '2026-10-28T09:06:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 104, joinedAt: '2026-12-03T02:19:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 109, joinedAt: '2026-12-04T07:18:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 114, joinedAt: '2026-12-03T11:37:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 119, joinedAt: '2026-12-05T08:28:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 123, joinedAt: '2026-11-24T23:51:00.000Z'},
  {user: '9d915d02-0508-5f8c-82a9-5f49428adab6', event: 132, joinedAt: '2026-10-16T08:17:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 108, joinedAt: '2026-12-08T00:17:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 115, joinedAt: '2026-12-07T16:52:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 122, joinedAt: '2026-11-28T08:42:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 125, joinedAt: '2026-12-01T09:02:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 126, joinedAt: '2026-12-13T22:57:00.000Z'},
  {user: 'b62ddd1d-5a1d-5e58-baa9-a4a40e48ccd2', event: 130, joinedAt: '2026-12-07T11:40:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 104, joinedAt: '2026-12-09T13:30:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 106, joinedAt: '2026-12-08T07:25:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 109, joinedAt: '2026-12-05T08:57:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 110, joinedAt: '2026-12-12T08:07:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 113, joinedAt: '2026-12-10T02:33:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 114, joinedAt: '2026-12-01T06:18:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 117, joinedAt: '2026-11-27T18:59:00.000Z'},
  {user: '4e6ec6f1-e1fb-5895-98a9-bca4cd29d8bd', event: 123, joinedAt: '2026-12-06T12:18:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 101, joinedAt: '2026-11-28T15:49:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 103, joinedAt: '2026-12-05T05:58:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 107, joinedAt: '2026-12-06T10:12:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 111, joinedAt: '2026-12-11T00:33:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 122, joinedAt: '2026-12-08T18:42:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 124, joinedAt: '2026-11-29T16:15:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 125, joinedAt: '2026-11-30T10:14:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 129, joinedAt: '2026-12-13T09:18:00.000Z'},
  {user: 'ec425364-72e2-526b-adc6-7c5ee21f68fb', event: 132, joinedAt: '2026-10-03T20:17:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 102, joinedAt: '2026-11-30T10:52:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 103, joinedAt: '2026-12-02T23:24:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 105, joinedAt: '2026-12-03T00:32:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 112, joinedAt: '2026-12-08T20:27:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 117, joinedAt: '2026-12-07T16:42:00.000Z'},
  {user: 'fe05f4f8-dc67-529e-9d6a-b2a76899f695', event: 122, joinedAt: '2026-12-08T13:32:00.000Z'},
  {user: 'a002d181-a826-50b2-b666-d43eba933785', event: 104, joinedAt: '2026-12-09T00:28:00.000Z'},
  {user: 'a002d181-a826-50b2-b666-d43eba933785', event: 105, joinedAt: '2026-11-29T11:37:00.000Z'},
  {user: 'a002d181-a826-50b2-b666-d43eba933785', event: 119, joinedAt: '2026-11-29T21:17:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 102, joinedAt: '2026-12-07T00:27:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 109, joinedAt: '2026-11-24T06:23:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 118, joinedAt: '2026-11-26T03:19:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 122, joinedAt: '2026-12-04T15:41:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 132, joinedAt: '2026-10-14T05:47:00.000Z'},
  {user: 'a712014f-1330-5d17-bc04-8e8cba1e7b8a', event: 133, joinedAt: '2026-11-01T22:05:00.000Z'},
  {user: '998a09d6-3f10-55fb-9ed2-20dc82735482', event: 108, joinedAt: '2026-11-30T04:51:00.000Z'},
  {user: '998a09d6-3f10-55fb-9ed2-20dc82735482', event: 111, joinedAt: '2026-12-09T01:01:00.000Z'},
  {user: '998a09d6-3f10-55fb-9ed2-20dc82735482', event: 119, joinedAt: '2026-11-27T21:45:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 107, joinedAt: '2026-12-02T18:42:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 115, joinedAt: '2026-12-11T07:54:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 116, joinedAt: '2026-12-03T07:48:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 118, joinedAt: '2026-12-09T13:39:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 124, joinedAt: '2026-12-03T16:40:00.000Z'},
  {user: '041b2349-d79f-5a10-b601-53c31e17f625', event: 126, joinedAt: '2026-12-04T17:39:00.000Z'},
  {user: '14236126-b042-50b2-94e5-2ab90b745469', event: 102, joinedAt: '2026-11-30T17:41:00.000Z'},
  {user: '14236126-b042-50b2-94e5-2ab90b745469', event: 106, joinedAt: '2026-11-25T17:46:00.000Z'},
  {user: '14236126-b042-50b2-94e5-2ab90b745469', event: 116, joinedAt: '2026-12-13T21:40:00.000Z'},
  {user: '14236126-b042-50b2-94e5-2ab90b745469', event: 118, joinedAt: '2026-11-24T20:05:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 110, joinedAt: '2026-12-07T13:15:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 121, joinedAt: '2026-12-13T02:15:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 122, joinedAt: '2026-11-29T05:48:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 124, joinedAt: '2026-12-10T08:21:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 125, joinedAt: '2026-11-28T04:20:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 126, joinedAt: '2026-11-29T08:17:00.000Z'},
  {user: '92c4334b-48a0-5f4b-8d69-dcfec641fa02', event: 131, joinedAt: '2026-11-16T11:34:00.000Z'},
  {user: '0e26a920-2bc5-596e-a550-95737a4e8e57', event: 104, joinedAt: '2026-12-11T15:24:00.000Z'},
  {user: '0e26a920-2bc5-596e-a550-95737a4e8e57', event: 108, joinedAt: '2026-12-09T10:07:00.000Z'},
  {user: '0e26a920-2bc5-596e-a550-95737a4e8e57', event: 109, joinedAt: '2026-12-05T11:00:00.000Z'},
  {user: '0e26a920-2bc5-596e-a550-95737a4e8e57', event: 122, joinedAt: '2026-12-08T12:31:00.000Z'},
  {user: '0e26a920-2bc5-596e-a550-95737a4e8e57', event: 126, joinedAt: '2026-12-08T06:21:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 102, joinedAt: '2026-12-09T20:40:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 104, joinedAt: '2026-12-06T01:41:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 109, joinedAt: '2026-12-05T06:35:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 117, joinedAt: '2026-11-29T07:31:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 120, joinedAt: '2026-11-26T14:08:00.000Z'},
  {user: '7b6f8375-6d80-5a4e-b4d0-06d9460601df', event: 132, joinedAt: '2026-10-12T03:48:00.000Z'}
] AS row
MATCH (u:User {id: row.user})
MATCH (e:Event {id: row.event})
MERGE (u)-[r:PARTICIPATES_IN]->(e)
SET r.joinedAt = datetime(row.joinedAt);


// ---------------------------------------------------------------------
// 5) Event-tælleren: nye events fra appen skal få et id EFTER dummy-eventene.
//    (Counter-noden bruges af create() i events.repository.ts)
// ---------------------------------------------------------------------
MERGE (c:Counter {name: 'Event'})
ON CREATE SET c.value = 0
WITH c
MATCH (e:Event)
WITH c, max(e.id) AS highest
SET c.value = CASE WHEN c.value < highest THEN highest ELSE c.value END;


// =====================================================================
// Tjek at det virkede (kør dem én ad gangen bagefter):
//
//   MATCH (n) RETURN labels(n) AS type, count(*) AS antal;
//   MATCH ()-[r]->() RETURN type(r) AS kant, count(*) AS antal;
//
//   // Hele grafen omkring Fredagsbrætspil
//   MATCH (u:User)-[r]->(e:Event {id: 101}) RETURN u, r, e;
//
//   // "Andre der gik til Fredagsbrætspil, gik også til …" (to hop)
//   MATCH (e:Event {id: 101})<-[:PARTICIPATES_IN]-(u:User)-[:PARTICIPATES_IN]->(other:Event)
//   RETURN other.title AS event, count(DISTINCT u) AS faelles_deltagere
//   ORDER BY faelles_deltagere DESC;
//
//   // Hvem er vært for flest events?
//   MATCH (u:User)-[:HOSTS]->(e:Event) RETURN u.name, count(e) AS events ORDER BY events DESC;
// =====================================================================
