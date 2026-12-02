import { UserRole } from '../../common/enums/user-role.enum.js';
import { Gender } from '../../common/enums/gender.enum.js';
import { ProfileStanding } from '../../common/enums/profile-standing.enum.js';
// Den "sikre" udgave af en bruger der sendes tilbage til klienten:
// uden password og andre interne felter.
export class UserDto {
  id: string;
  name: string;
  gender: Gender;
  role: UserRole;
  age: number;
  email: string;
  profile_standing: ProfileStanding;

}
