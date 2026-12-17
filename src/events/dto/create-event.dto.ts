import { IsString, IsNotEmpty, IsArray, ArrayNotEmpty, IsIn, IsInt, Min, Max } from "class-validator";
import { EVENT_TAGS, type EventTag } from "../event-tags.js";

// No "host" field: the host is always the logged-in user (the HOSTS edge).
// Body'en til POST /events. ValidationPipe tjekker felterne ud fra decoratorerne.
export class CreateEventDto {
    @IsString()
    @IsNotEmpty()
    title: string;
    @IsString()
    @IsNotEmpty()
    description: string;
    // Mindst ét tag, og hvert tag skal være på listen i EVENT_TAGS
    @IsArray()
    @ArrayNotEmpty()
    @IsIn(EVENT_TAGS, { each: true })
    tags: EventTag[];
    @IsString()
    @IsNotEmpty()
    image: string;
    @IsString()
    @IsNotEmpty()
    date: string;
    @IsString()
    @IsNotEmpty()
    address: string;
    // Aldersgruppe: kun brugere med minAge <= alder <= maxAge kan se eventet.
    // At minAge <= maxAge tjekkes i EventsService.
    @IsInt()
    @Min(0)
    @Max(120)
    minAge: number;
    @IsInt()
    @Min(0)
    @Max(120)
    maxAge: number;
}
