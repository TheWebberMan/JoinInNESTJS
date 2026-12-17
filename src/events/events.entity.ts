import { EventTag } from './event-tags.js';

// Hvordan data om events ser ud når de sendes tilbage som JSON.

// Den del af værten (brugeren) der vises på et event
export class EventHost {
    id: string;
    name: string;
}

// Et event som API'et returnerer det
export class Event {
    id: number;
    title: string;
    description: string;
    tags: EventTag[];
    image: string;
    date: string;
    address: string;
    minAge: number | null;       // null = ingen aldersgrænse (ældre events)
    maxAge: number | null;
    host: EventHost | null;      // built from the (:User)-[:HOSTS]->(:Event) edge
    participantCount: number;    // counted from PARTICIPATES_IN edges
}


// Svaret når en bruger tilmelder sig et event (PARTICIPATES_IN-kanten)
export class Participation {
    userId: number;
    eventId: number;
    joinedAt: string;
}

// What an admin sees in GET /events/:id/participants
export class Participant {
    id: number;
    name: string;
    joinedAt: string;
}
