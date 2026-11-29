export class Event {
    id: number;
    title: string;
    description: string;
    tag: string;
    image: string;  
    long: number;
    host: string;
    date: string;     
    address: string;
}


export class Participation {
    userId: number;
    eventId: number;
    joinedAt: string;
}
