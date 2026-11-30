import {
  Controller,
  Post,
  Param,
  UseGuards,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { FriendsService } from './friends.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  // Pobieranie listy otrzymanych zaproszeń
  @Get('requests/received')
  getReceivedRequests(@CurrentUser() user: any) {
    return this.friendsService.getReceivedRequests(user.id);
  }

  // Pobieranie listy wysłanych zaproszeń
  @Get('requests/sent')
  getSentRequests(@CurrentUser() user: any) {
    return this.friendsService.getSentRequests(user.id);
  }

  // Pobieranie listy znajomych
  @Get()
  getFriends(@CurrentUser() user: any) {
    return this.friendsService.getFriends(user.id);
  }

  // Wysyłanie zaproszenia do znajomego
  @Post('requests/:userId')
  sendRequest(@CurrentUser() user: any, @Param('userId') userId: string) {
    return this.friendsService.sendRequest(user.id, userId);
  }

  // Akceptowanie zaproszenia
  @Patch('requests/:requestId/accept')
  acceptRequest(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
  ) {
    return this.friendsService.acceptRequest(user.id, requestId);
  }

  // Odrzucanie zaproszenia
  @Delete('requests/:requestId/reject')
  rejectRequest(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
  ) {
    return this.friendsService.rejectRequest(user.id, requestId);
  }

  // Usuwanie znajomości
  @Delete(':friendId')
  removeFriend(@CurrentUser() user: any, @Param('friendId') friendId: string) {
    return this.friendsService.removeFriend(user.id, friendId);
  }

  // Anulowanie zaproszenia
  @Delete('requests/:requestId/cancel')
  cancelRequest(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
  ) {
    return this.friendsService.cancelRequest(user.id, requestId);
  }
}
