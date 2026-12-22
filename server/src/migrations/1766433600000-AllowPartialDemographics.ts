import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * L'API officielle ne fournit ni langues, ni centres d'intérêt, ni types
 * d'abonnés : ces colonnes restent vides plutôt que remplies de valeurs inventées.
 */
export class AllowPartialDemographics1766433600000
  implements MigrationInterface
{
  name = 'AllowPartialDemographics1766433600000';

  private readonly columns = [
    'languages',
    'interests',
    'activity_times',
    'follower_types',
    'growth_metrics',
    'verified_followers_percentage',
  ];

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const column of this.columns) {
      await queryRunner.query(
        `ALTER TABLE "demographics" ALTER COLUMN "${column}" DROP NOT NULL`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const column of this.columns) {
      await queryRunner.query(
        `ALTER TABLE "demographics" ALTER COLUMN "${column}" SET NOT NULL`,
      );
    }
  }
}
