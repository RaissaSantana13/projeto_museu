import { Controller, Get, Header, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventBooking } from '../../event/entities/eventbooking.entity';
import JwtAuthenticationGuard from '../config/guards/jwt-authentication.guard';
import RequestWithUser from '../config/requestWithUser.interface';
import { AUTH } from '../constants/login.constants';

interface ProfileBooking {
  id: number;
  title: string;
  location: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
}

@Controller(AUTH.ENTITY)
@UseGuards(JwtAuthenticationGuard)
export class AccountProfileController {
  constructor(
    @InjectRepository(EventBooking)
    private readonly bookings: Repository<EventBooking>,
  ) {}

  @Get(`${AUTH.ROTAS.SESSION_ME}/profile`)
  @Header('Cache-Control', 'private, no-store')
  async getProfile(@Req() { user }: RequestWithUser) {
    const bookings = await this.bookings
      .createQueryBuilder('booking')
      .innerJoin('booking.event', 'event')
      .select('booking.id_booking', 'id')
      .addSelect('event.title', 'title')
      .addSelect('event.location', 'location')
      .addSelect('event.start_date', 'startsAt')
      .addSelect('event.end_date', 'endsAt')
      .addSelect('booking.status', 'status')
      .where('booking.usuario = :userId', { userId: user.idUsuario })
      .orderBy('event.start_date', 'ASC')
      .addOrderBy('booking.id_booking', 'ASC')
      .getRawMany<ProfileBooking>();

    return {
      fullName: [user.firstName, user.lastName].filter(Boolean).join(' ').trim(),
      phone: user.phone ?? null,
      // A conta não armazena CPF no esquema atual.
      cpf: null,
      bookings,
    };
  }
}
