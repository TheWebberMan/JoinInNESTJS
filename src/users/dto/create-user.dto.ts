import { IsBoolean , IsNumber, IsNotEmpty, IsString, IsInt, IsEnum, Min, IsDate } from "class-validator"
import { Gender } from '../../common/enums/gender.enum.js';

// Body'en til POST /auth/signup. ValidationPipe tjekker felterne ud fra decoratorerne.
export class CreateUserDto {
  @IsNotEmpty()
  name: string;
  @IsEnum(Gender, {
        message: "Valid gender required"
    })
  gender: Gender;
  @IsInt()
  age: number;
  email: string;
  @IsString()
  password: string;

}