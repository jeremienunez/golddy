import { MigrationInterface, QueryRunner } from 'typeorm';

/** Aligne `is_two_factor_enabled` sur l'entité `User`, qui ne l'accepte pas nul. */
export class RequireTwoFactorFlag1766432400000 implements MigrationInterface {
  name = 'RequireTwoFactorFlag1766432400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            UPDATE "users" SET "is_two_factor_enabled" = false
            WHERE "is_two_factor_enabled" IS NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "users" ALTER COLUMN "is_two_factor_enabled" SET NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users" ALTER COLUMN "is_two_factor_enabled" DROP NOT NULL
        `);
  }
}
