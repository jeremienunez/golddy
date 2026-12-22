import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';
import { GetUser } from '../auth/get-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/guards/jwt.strategy';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() currentUser: AuthenticatedUser,
  ): Promise<User> {
    this.assertOwnAccount(id, currentUser);
    return this.userService.findOne(id);
  }

  @Post(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: AuthenticatedUser,
  ): Promise<User> {
    this.assertOwnAccount(id, currentUser);
    return this.userService.update(id, updateUserDto);
  }

  private assertOwnAccount(id: number, currentUser: AuthenticatedUser): void {
    if (id !== currentUser.id) {
      throw new ForbiddenException('This account belongs to another user');
    }
  }
}
