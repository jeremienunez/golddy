import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Schéma de base attendu par les entités. Il était absent du dépôt : les
 * migrations suivantes (2FA, followers_history, growth_predictions) modifient
 * des tables que rien ne créait. L'horodatage précède donc volontairement le
 * leur, et une base déjà peuplée (table `users` présente) n'est pas touchée.
 */
export class InitialSchema1706171210000 implements MigrationInterface {
    name = 'InitialSchema1706171210000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        if (await queryRunner.hasTable('users')) {
            return;
        }

        await queryRunner.query(`
            CREATE TABLE "post_hashtags" (
                "id" SERIAL NOT NULL,
                "tag" character varying NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "postId" integer,
                CONSTRAINT "PK_352939b1a959e5a42b73e104b8f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "locations" (
                "id" SERIAL NOT NULL,
                "external_id" character varying NOT NULL,
                "name" character varying NOT NULL,
                "latitude" double precision,
                "longitude" double precision,
                "address" character varying,
                "city" character varying,
                "country" character varying,
                "additionalInfo" jsonb,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_e217171ae3f5d28836ca151de97" UNIQUE ("external_id"),
                CONSTRAINT "PK_7cc1c9e3853b94816c094825e74" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "posts_type_enum" AS ENUM('image', 'carousel', 'video', 'reel', 'igtv')
        `);
        await queryRunner.query(`
            CREATE TYPE "posts_sentiment_enum" AS ENUM('positive', 'neutral', 'negative')
        `);
        await queryRunner.query(`
            CREATE TABLE "posts" (
                "id" SERIAL NOT NULL,
                "user_id" integer NOT NULL,
                "external_id" character varying NOT NULL,
                "caption" character varying,
                "media_type" character varying NOT NULL,
                "media_url" character varying NOT NULL,
                "thumbnail_url" character varying,
                "permalink" character varying NOT NULL,
                "like_count" integer NOT NULL DEFAULT '0',
                "comments_count" integer NOT NULL DEFAULT '0',
                "insights" jsonb,
                "instagramId" character varying,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "type" "posts_type_enum" NOT NULL,
                "likes" integer NOT NULL DEFAULT '0',
                "comments" integer NOT NULL DEFAULT '0',
                "saves" integer NOT NULL DEFAULT '0',
                "shares" integer NOT NULL DEFAULT '0',
                "reach" integer NOT NULL DEFAULT '0',
                "engagementRate" double precision NOT NULL DEFAULT '0',
                "reachRate" double precision NOT NULL DEFAULT '0',
                "captionLength" integer NOT NULL DEFAULT '0',
                "hashtagCount" integer NOT NULL DEFAULT '0',
                "emojiCount" integer NOT NULL DEFAULT '0',
                "mentionCount" integer NOT NULL DEFAULT '0',
                "hasCallToAction" boolean NOT NULL DEFAULT false,
                "isTopPerforming" boolean NOT NULL DEFAULT false,
                "sentiment" "posts_sentiment_enum",
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "hashtags" jsonb,
                "locationId" integer,
                CONSTRAINT "UQ_42a238c3f771e261d0bda86e0c2" UNIQUE ("external_id"),
                CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "idx_posts_user_date" ON "posts" ("user_id", "created_at")
        `);
        await queryRunner.query(`
            CREATE TABLE "affinity_scores" (
                "id" SERIAL NOT NULL,
                "score" numeric(5,2) NOT NULL,
                "notes" text,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                "brandId" integer,
                CONSTRAINT "PK_71a873416af1a937b1c1360912f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "brands" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "website" character varying NOT NULL,
                "category" character varying,
                "description" text,
                "logo_url" character varying,
                "industries" text,
                "targetAudience" text,
                "averageBudget" numeric(10,2),
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "ownerId" integer,
                CONSTRAINT "PK_b0c437120b624da1034a81fc561" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "feedback" (
                "id" SERIAL NOT NULL,
                "rating" integer NOT NULL,
                "comment" character varying NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                "collaborationId" integer,
                CONSTRAINT "rating_check" CHECK (rating >= 1 AND rating <= 5),
                CONSTRAINT "PK_8389f9e087a57689cd5be8b2b13" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "collaborations_status_enum" AS ENUM('en cours', 'terminée', 'planifiée')
        `);
        await queryRunner.query(`
            CREATE TABLE "collaborations" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "startDate" TIMESTAMP NOT NULL,
                "endDate" TIMESTAMP NOT NULL,
                "budget" numeric(10,2) NOT NULL,
                "goals" text NOT NULL,
                "requirements" text NOT NULL,
                "status" "collaborations_status_enum" NOT NULL DEFAULT 'planifiée',
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "influencerId" integer,
                "brandId" integer,
                CONSTRAINT "PK_6d843532637cb55b078793e6811" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "social_networks" (
                "id" SERIAL NOT NULL,
                "platform" character varying NOT NULL,
                "username" character varying NOT NULL,
                "accessToken" character varying,
                "metrics" jsonb,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_973974c10fd4f3f1625c24178cc" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "notification_preferences" (
                "id" SERIAL NOT NULL,
                "emailNotifications" boolean NOT NULL DEFAULT true,
                "pushNotifications" boolean NOT NULL DEFAULT true,
                "smsNotifications" boolean NOT NULL DEFAULT true,
                "preferences" jsonb,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_e94e2b543f2f218ee68e4f4fad2" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "kpi_financiers" (
                "id" SERIAL NOT NULL,
                "metrics" jsonb NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_5ae0352f730cf7d191ced41ca89" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "followers_history" (
                "id" SERIAL NOT NULL,
                "followers_count" integer NOT NULL,
                "recorded_at" TIMESTAMP NOT NULL DEFAULT now(),
                "user_id" integer NOT NULL,
                CONSTRAINT "PK_276d8b6df7a1d977a6d9df2b275" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_86c0f0b7c746d798c99cdebc58" ON "followers_history" ("recorded_at")
        `);
        await queryRunner.query(`
            CREATE TABLE "activity_hours" (
                "id" SERIAL NOT NULL,
                "hours" jsonb NOT NULL,
                "peak_activity_score" double precision NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_3b49db367e9dd7bf4ae39297bc6" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "idx_activity_hours_user_date" ON "activity_hours" ("userId", "created_at")
        `);
        await queryRunner.query(`
            CREATE TABLE "audience_qualities" (
                "id" SERIAL NOT NULL,
                "overallScore" double precision NOT NULL,
                "engagementRate" double precision NOT NULL,
                "commentQuality" double precision NOT NULL,
                "reachEfficiency" double precision NOT NULL,
                "saveRate" double precision NOT NULL,
                "shareRate" double precision NOT NULL,
                "benchmarks" jsonb NOT NULL,
                "metrics" jsonb NOT NULL,
                "analyzed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "user_id" integer,
                CONSTRAINT "PK_f8f6bddba0b595043751a4505d2" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "benchmarks_category_enum" AS ENUM('engagement', 'reach', 'growth', 'conversion')
        `);
        await queryRunner.query(`
            CREATE TYPE "benchmarks_influencertier_enum" AS ENUM('micro', 'small', 'mid', 'macro', 'mega')
        `);
        await queryRunner.query(`
            CREATE TABLE "benchmarks" (
                "id" SERIAL NOT NULL,
                "category" "benchmarks_category_enum" NOT NULL,
                "influencerTier" "benchmarks_influencertier_enum" NOT NULL,
                "niche" character varying NOT NULL,
                "averageValue" double precision NOT NULL,
                "medianValue" double precision NOT NULL,
                "topPerformerValue" double precision NOT NULL,
                "additionalMetrics" jsonb,
                "sampleSize" integer NOT NULL,
                "industryMetrics" jsonb NOT NULL,
                "competitorMetrics" jsonb NOT NULL,
                "performanceScore" double precision NOT NULL,
                "recommendations" jsonb NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_7e1ca1c910680770da116e0b95c" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "demographics" (
                "id" SERIAL NOT NULL,
                "age_distribution" jsonb NOT NULL,
                "gender_distribution" jsonb NOT NULL,
                "top_countries" jsonb NOT NULL,
                "top_cities" jsonb NOT NULL,
                "languages" jsonb NOT NULL,
                "interests" jsonb NOT NULL,
                "activity_times" jsonb NOT NULL,
                "location_distribution" jsonb NOT NULL,
                "follower_types" jsonb NOT NULL,
                "total_followers" integer NOT NULL,
                "engagement_rate" double precision NOT NULL,
                "growth_metrics" jsonb NOT NULL,
                "verified_followers_percentage" double precision NOT NULL,
                "reach" integer,
                "metrics" jsonb,
                "recorded_at" TIMESTAMP NOT NULL DEFAULT now(),
                "last_updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_17bf4db5727bd0ad0462c67eda9" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "idx_demographics_user_date" ON "demographics" ("userId", "recorded_at")
        `);
        await queryRunner.query(`
            CREATE TABLE "marketplaces" (
                "id" SERIAL NOT NULL,
                "name" character varying(100) NOT NULL,
                "api_endpoint" character varying(255),
                CONSTRAINT "UQ_6a44b306d2a86b077d679e86a25" UNIQUE ("name"),
                CONSTRAINT "PK_e4d5b8aa6ae255c4ce370792f79" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "integrations" (
                "id" SERIAL NOT NULL,
                "oauth_token" character varying(255),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                "marketplaceId" integer,
                CONSTRAINT "unique_user_marketplace" UNIQUE ("userId", "marketplaceId"),
                CONSTRAINT "PK_9adcdc6d6f3922535361ce641e8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "idx_integrations_user_marketplace" ON "integrations" ("userId", "marketplaceId")
        `);
        await queryRunner.query(`
            CREATE TABLE "notifications" (
                "id" SERIAL NOT NULL,
                "type" character varying(50),
                "message" text NOT NULL,
                "is_read" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "recommendations" (
                "id" SERIAL NOT NULL,
                "recommendation_type" character varying(50),
                "recommendation" text NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "userId" integer,
                CONSTRAINT "PK_23a8d2db26db8cabb6ae9d6cd87" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "data_versions" (
                "id" SERIAL NOT NULL,
                "version" integer NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "source" character varying NOT NULL,
                "changes" jsonb NOT NULL,
                "metadata" jsonb,
                "syncMetadata" jsonb NOT NULL DEFAULT '{}',
                "userId" integer,
                CONSTRAINT "PK_5cc253399d3471daa779658886a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_bdace3b702fff2b37bb40b888d" ON "data_versions" ("userId", "version")
        `);
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL NOT NULL,
                "username" character varying(50) NOT NULL,
                "email" character varying(100) NOT NULL,
                "password_hash" character varying(255) NOT NULL,
                "social_network" character varying(50) NOT NULL,
                "bio" text,
                "profile_image_url" character varying(255),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "firebase_uid" character varying,
                "instagram_username" character varying,
                "instagram_id" character varying,
                "industry" character varying,
                "followers_count" integer NOT NULL DEFAULT '0',
                CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "hashtags" (
                "id" SERIAL NOT NULL,
                "tag" character varying NOT NULL,
                "frequency" double precision NOT NULL DEFAULT '0',
                "performanceScore" double precision NOT NULL DEFAULT '0',
                "engagementAverage" double precision NOT NULL DEFAULT '0',
                "postCount" integer NOT NULL DEFAULT '0',
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "category" character varying,
                "description" character varying,
                "userId" integer,
                CONSTRAINT "UQ_0b4ef8e83392129fb3373fdb3af" UNIQUE ("tag"),
                CONSTRAINT "PK_994c5bf9151587560db430018c5" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "post_hashtags" ADD CONSTRAINT "FK_003e77538237089ff217a1cfe74" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "posts" ADD CONSTRAINT "FK_c4f9a7bd77b489e711277ee5986" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "posts" ADD CONSTRAINT "FK_09b73f657fbdcd64cc7e1881ea0" FOREIGN KEY ("locationId") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "affinity_scores" ADD CONSTRAINT "FK_ea11d025d3ccc3588dc9fe84c45" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "affinity_scores" ADD CONSTRAINT "FK_27174295becdcfbd9846ec4a7f8" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "brands" ADD CONSTRAINT "FK_b73dd7df94b0a92f5419eb8705a" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "feedback" ADD CONSTRAINT "FK_4a39e6ac0cecdf18307a365cf3c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "feedback" ADD CONSTRAINT "FK_1206c605b832e82ff7cd5580c3a" FOREIGN KEY ("collaborationId") REFERENCES "collaborations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "collaborations" ADD CONSTRAINT "FK_d27ebe5a8a4cabc19ed70a08413" FOREIGN KEY ("influencerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "collaborations" ADD CONSTRAINT "FK_79760cbc7022aebf2d0915ec10a" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "social_networks" ADD CONSTRAINT "FK_583a8a894a5d3e893298e721b1c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "notification_preferences" ADD CONSTRAINT "FK_b70c44e8b00757584a393225593" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "kpi_financiers" ADD CONSTRAINT "FK_aef50c90b7cb17653f41d6e3517" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "followers_history" ADD CONSTRAINT "FK_733f6dc94e744b3612ca49d5f08" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "activity_hours" ADD CONSTRAINT "FK_fc3c809eb228717c40664ad9a00" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "audience_qualities" ADD CONSTRAINT "FK_3e2ad6f0dc7da6fc5fe9f3cb1ea" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "benchmarks" ADD CONSTRAINT "FK_e42571387b434bb545d58d31269" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "demographics" ADD CONSTRAINT "FK_bc8724ef8ad1013257d1469408b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "integrations" ADD CONSTRAINT "FK_c32758a01d05d0d1da56fa46ae1" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "integrations" ADD CONSTRAINT "FK_f5680315a61b507e7e8e61c45cc" FOREIGN KEY ("marketplaceId") REFERENCES "marketplaces"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "notifications" ADD CONSTRAINT "FK_692a909ee0fa9383e7859f9b406" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "recommendations" ADD CONSTRAINT "FK_fe2bbafb624389915b622d33041" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "data_versions" ADD CONSTRAINT "FK_17f85285c2ce4aa07a16ecd60ae" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hashtags" ADD CONSTRAINT "FK_b1a9b6a2db390c203a5ce171f97" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "post_hashtags", "locations", "posts", "affinity_scores", "brands", "feedback", "collaborations", "social_networks", "notification_preferences", "kpi_financiers", "followers_history", "activity_hours", "audience_qualities", "benchmarks", "demographics", "marketplaces", "integrations", "notifications", "recommendations", "data_versions", "users", "hashtags" CASCADE`);
        await queryRunner.query(`DROP TYPE "posts_type_enum", "posts_sentiment_enum", "collaborations_status_enum", "benchmarks_category_enum", "benchmarks_influencertier_enum"`);
    }
}
