import { IsString, IsEmail} from "class-validator"

// Body'en til PATCH /users/:id: de felter en bruger kan ændre
export class UpdateUserDto {
  @IsEmail()
  email: string;
  @IsString()
  password: string;

}