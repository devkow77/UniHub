import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class FriendsService {
  constructor(private readonly prisma: PrismaService) {}

  // Wysyłanie zaproszenia do znajomego
  async sendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException(
        'Nie możesz wysłać zaproszenia do samego siebie.',
      );
    }

    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
      select: { id: true },
    });

    if (!receiver) {
      throw new NotFoundException('Użytkownik nie istnieje.');
    }

    const [existingRequest, reverseRequest, existingFriendship] =
      await Promise.all([
        this.prisma.friendRequest.findUnique({
          where: {
            senderId_receiverId: {
              senderId,
              receiverId,
            },
          },
        }),
        this.prisma.friendRequest.findUnique({
          where: {
            senderId_receiverId: {
              senderId: receiverId,
              receiverId: senderId,
            },
          },
        }),
        this.prisma.friendship.findFirst({
          where: {
            OR: [
              { user1Id: senderId, user2Id: receiverId },
              { user1Id: receiverId, user2Id: senderId },
            ],
          },
        }),
      ]);

    if (existingFriendship) {
      throw new ConflictException('Jesteście już znajomymi.');
    }

    if (existingRequest) {
      throw new ConflictException('Zaproszenie zostało już wysłane.');
    }

    if (reverseRequest) {
      throw new ConflictException(
        'Ten użytkownik wysłał Ci już zaproszenie. Zaakceptuj je zamiast wysyłać kolejne.',
      );
    }

    return this.prisma.friendRequest.create({
      data: {
        senderId,
        receiverId,
      },
      select: {
        id: true,
        createdAt: true,
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  // Pobieranie listy otrzymanych zaproszeń
  async getReceivedRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: {
        receiverId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        createdAt: true,
        sender: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            university: true,
            fieldOfStudy: true,
          },
        },
      },
    });
  }

  // Pobieranie listy wysłanych zaproszeń
  async getSentRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: {
        senderId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        createdAt: true,
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            university: true,
            fieldOfStudy: true,
          },
        },
      },
    });
  }

  // Akceptowanie zaproszenia
  async acceptRequest(userId: string, requestId: string) {
    const request = await this.prisma.friendRequest.findFirst({
      where: {
        id: requestId,
        receiverId: userId,
      },
    });

    if (!request) {
      throw new NotFoundException('Zaproszenie nie istnieje.');
    }

    const [user1Id, user2Id] = [request.senderId, request.receiverId].sort();

    return this.prisma.$transaction(async (tx) => {
      const friendship = await tx.friendship.create({
        data: {
          user1Id,
          user2Id,
        },
      });

      await tx.friendRequest.delete({
        where: {
          id: requestId,
        },
      });

      return friendship;
    });
  }

  // Odrzucanie zaproszenia
  async rejectRequest(userId: string, requestId: string) {
    const request = await this.prisma.friendRequest.findFirst({
      where: {
        id: requestId,
        receiverId: userId,
      },
    });

    if (!request) {
      throw new NotFoundException('Zaproszenie nie istnieje.');
    }

    await this.prisma.friendRequest.delete({
      where: {
        id: requestId,
      },
    });

    return {
      message: 'Zaproszenie zostało odrzucone.',
    };
  }

  // Usuwanie znajomości
  async removeFriend(userId: string, friendId: string) {
    const [user1Id, user2Id] = [userId, friendId].sort();

    const friendship = await this.prisma.friendship.findUnique({
      where: {
        user1Id_user2Id: {
          user1Id,
          user2Id,
        },
      },
    });

    if (!friendship) {
      throw new NotFoundException('Nie znaleziono takiej znajomości.');
    }

    await this.prisma.friendship.delete({
      where: {
        id: friendship.id,
      },
    });

    return {
      message: 'Znajomy został usunięty.',
    };
  }

  // Pobieranie listy znajomych
  async getFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            university: true,
            fieldOfStudy: true,
          },
        },
        user2: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            university: true,
            fieldOfStudy: true,
          },
        },
      },
    });

    return friendships.map((friendship) =>
      friendship.user1Id === userId ? friendship.user2 : friendship.user1,
    );
  }

  // Anulowanie zaproszenia
  async cancelRequest(userId: string, requestId: string) {
    const request = await this.prisma.friendRequest.findFirst({
      where: {
        id: requestId,
        senderId: userId,
      },
    });

    if (!request) {
      throw new NotFoundException('Nie znaleziono wysłanego zaproszenia.');
    }

    await this.prisma.friendRequest.delete({
      where: {
        id: requestId,
      },
    });

    return { message: 'Zaproszenie zostało anulowane.' };
  }
}
