import { UserRole } from '../common/enums/user-role.enum.js';
import { Gender } from '../common/enums/gender.enum.js';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';

export class User {
  id: string;
  name: string;
  gender: Gender;
  role: UserRole;
  age: number;
  email: string;
  profile_standing: ProfileStanding;
  created_at: Date;
  password: string;
  reports: number;


}
