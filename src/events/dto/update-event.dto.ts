import { PartialType } from '@nestjs/mapped-types';
import { CreateEventDto } from './create-event.dto.js';

// Samme felter og validering som CreateEventDto, men alle er valgfrie,
// så PATCH kun behøver at sende de felter der skal ændres.
export class UpdateEventDto extends PartialType(CreateEventDto) {}
