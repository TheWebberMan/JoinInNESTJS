import { IsString, IsEmail} from "class-validator"

// Det body'en til POST /auth/login skal indeholde.
// Decoratorerne bruges af ValidationPipe til at afvise ugyldige requests.
export class LoginAuthDto {
  @IsEmail()
  email: string;
  @IsString()
  password: string;

}