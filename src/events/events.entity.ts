import { EventTag } from './event-tags.js';

export class EventHost {
    id: number;
    name: string;
}

export class Event {
    id: number;
    title: string;
    description: string;
    tags: EventTag[];
    image: string;
    lat: number;
    long: number;
    date: string;
    address: string;
    host: EventHost | null;      // built from the (:User)-[:HOSTS]->(:Event) edge
    participantCount: number;    // counted from PARTICIPATES_IN edges
}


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
