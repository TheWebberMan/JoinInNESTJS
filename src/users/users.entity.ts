import { UserRole } from '../common/enums/user-role.enum.js';
import { Gender } from '../common/enums/gender.enum.js';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';

// Den fulde bruger som den ligger i databasen (User-noden), inkl. password-hash.
// Se UserDto for den udgave der er sikker at sende til klienten.
export class User {
  id: string;                         // UUID, sat ved signup
  name: string;
  gender: Gender;
  role: UserRole;                     // USER som standard
  age: number;
  email: string;
  profile_standing: ProfileStanding;  // OKAY som standard
  created_at: Date;
  password: string;                   // bcrypt-hash, aldrig klartekst
  reports: number;                    // Antal gange brugeren er rapporteret
  email_verified: boolean;            // false indtil brugeren har trykket på linket i mailen


}
