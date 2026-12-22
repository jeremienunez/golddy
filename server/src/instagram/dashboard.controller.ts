import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GetUser } from '../auth/get-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/guards/jwt.strategy';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import { ImportInstagramDto } from './dto/import-instagram.dto';
import { DashboardService } from './services/dashboard.service';
import { InstagramImportService } from './services/import.service';

/** Tableau de bord du compte connecté, alimenté par un fichier importé. */
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly importService: InstagramImportService,
    private readonly dashboardService: DashboardService,
  ) {}

  @Get()
  getDashboard(
    @GetUser() user: AuthenticatedUser,
    @Query() { timeZone }: DashboardQueryDto,
  ) {
    return this.dashboardService.getDashboard(user.id, timeZone);
  }

  @Post('import')
  @HttpCode(200)
  importExport(
    @GetUser() user: AuthenticatedUser,
    @Body() instagramExport: ImportInstagramDto,
  ) {
    return this.importService.importExport(user.id, instagramExport);
  }
}
