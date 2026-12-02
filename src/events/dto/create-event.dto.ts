import { IsString, IsNotEmpty, IsLatitude, IsLongitude, IsArray, ArrayNotEmpty, IsIn } from "class-validator";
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
    // Koordinater: lat mellem -90 og 90, long mellem -180 og 180
    @IsLatitude()
    lat: number;
    @IsLongitude()
    long: number;
    @IsString()
    @IsNotEmpty()
    date: string;
    @IsString()
    @IsNotEmpty()
    address: string;
}
