import { IsOptional, IsTimeZone } from 'class-validator';

export class DashboardQueryDto {
  /** Fuseau dans lequel lire les heures de publication, par exemple Europe/Paris. */
  @IsOptional()
  @IsTimeZone()
  timeZone?: string;
}
