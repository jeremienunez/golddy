import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AuthenticatedUser } from './jwt.strategy';

/**
 * Réserve une route au titulaire du compte qu'elle vise, désigné par `userId`
 * (chemin ou requête) ou par `:username`. À placer après `JwtAuthGuard`.
 */
@Injectable()
export class OwnAccountGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user, params, query, body } = context.switchToHttp().getRequest<{
      user: AuthenticatedUser;
      params: Record<string, string>;
      query: Record<string, unknown>;
      body?: Record<string, unknown>;
    }>();

    const userIds = [params.userId, query.userId, body?.userId].filter(
      (id) => id !== undefined,
    );
    const ownsIds = userIds.every((id) => String(id) === String(user.id));
    const ownsUsername =
      params.username === undefined || params.username === user.username;

    if (!ownsIds || !ownsUsername) {
      throw new ForbiddenException('This account belongs to another user');
    }
    return true;
  }
}
