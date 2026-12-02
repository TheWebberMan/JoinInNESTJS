import { IsString, IsNotEmpty, IsLatitude, IsLongitude, IsArray, ArrayNotEmpty, IsIn } from "class-validator";
import { EVENT_TAGS, type EventTag } from "../event-tags.js";

// No "host" field: the host is always the logged-in user (the HOSTS edge).
export class CreateEventDto {
    @IsString()
    @IsNotEmpty()
    title: string;
    @IsString()
    @IsNotEmpty()
    description: string;
    @IsArray()
    @ArrayNotEmpty()
    @IsIn(EVENT_TAGS, { each: true })
    tags: EventTag[];
    @IsString()
    @IsNotEmpty()
    image: string;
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
