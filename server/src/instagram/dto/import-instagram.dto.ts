import { Type } from 'class-transformer';
import {
  Allow,
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsObject,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  GraphDemographics,
  GraphMedia,
  GraphProfile,
  InstagramExport,
} from '../types/graph-api.types';

class ProfileDto implements GraphProfile {
  @IsString()
  @MinLength(1)
  id: string;

  @IsString()
  @MinLength(1)
  username: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  biography?: string;

  @IsOptional()
  @IsString()
  profile_picture_url?: string;

  @IsInt()
  @Min(0)
  followers_count: number;
}

class MediaDto implements GraphMedia {
  @IsString()
  @MinLength(1)
  id: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsIn(['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'])
  media_type: GraphMedia['media_type'];

  @IsOptional()
  @IsIn(['AD', 'FEED', 'STORY', 'REELS'])
  media_product_type?: GraphMedia['media_product_type'];

  @IsOptional()
  @IsString()
  media_url?: string;

  @IsOptional()
  @IsString()
  thumbnail_url?: string;

  @IsString()
  permalink: string;

  @IsISO8601()
  timestamp: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  like_count?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  comments_count?: number;

  @Allow()
  insights?: GraphMedia['insights'];
}

class MediaPageDto {
  @IsArray()
  @ArrayMaxSize(5000)
  @ValidateNested({ each: true })
  @Type(() => MediaDto)
  data: MediaDto[];
}

export class ImportInstagramDto implements InstagramExport {
  @IsObject()
  @ValidateNested()
  @Type(() => ProfileDto)
  profile: ProfileDto;

  @IsObject()
  @ValidateNested()
  @Type(() => MediaPageDto)
  media: MediaPageDto;

  @IsOptional()
  @IsArray()
  demographics?: { data: GraphDemographics[] }[];
}
