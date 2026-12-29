import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateRoomDto } from '../dto/create-room.dto.js';
import { RoomsService } from '../services/rooms.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { ResponseRoomDto } from '../dto/response-room.dto.js';
import { UpdateRoomDto } from '../dto/update-room.dto.js';
import { QueryRoomDto } from '../dto/query-room.dto.js';


@Controller('rooms')
export class RoomsController {

  constructor(private readonly roomsService: RoomsService) { }

  @Post()
  @HttpCode(201)
  @ApiOperation({summary: 'Register a new room'})
  @ApiResponse({status: 201, type: ResponseRoomDto})
  @ApiResponse({status: 400, description: "Error DTO"})
  @ApiResponse({status: 404, description: "User not found"})
  @ApiResponse({status: 409, description: "User can own only one room"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async create(
    @GetUser('id') userId: string,
    @Body() createRoomDto: CreateRoomDto
  ) { return await this.roomsService.create(createRoomDto, userId) }


  @Patch(':id')
  @ApiOperation({summary: 'Update existing room'})
  @ApiOkResponse({type: ResponseRoomDto})
  @ApiResponse({status: 400, description: "Bad DTO"})
  @ApiResponse({status: 404, description: "User or Room not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async updateRoom(
      @Param('id') roomId: string,
      @Body() roomUpdateDto: UpdateRoomDto,
      @GetUser('id') userId: string
  ): Promise<ResponseRoomDto>
  { return await this.roomsService.update(roomId, roomUpdateDto, userId) }


  @Get(':id')
  @ApiOperation({summary: 'Get room by ID'})
  @ApiOkResponse({type: ResponseRoomDto})
  @ApiResponse({status: 404, description: "Room not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async getRoom(@Param('id') id: string): Promise<ResponseRoomDto>
  { return await this.roomsService.findOneById(id) }


  @Get()
  @ApiOperation({summary: 'List rooms or search using query parameters'})
  @ApiOkResponse({type: [ResponseRoomDto]})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async getRooms(@Query() query: QueryRoomDto): Promise<ResponseRoomDto[]>
  { return await this.roomsService.findAll(query) }


  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({summary: 'Delete specific room'})
  @ApiResponse({status: 204, description: "Remove successed"})
  @ApiResponse({status: 403, description: "Only Owner can be delete room"})
  @ApiResponse({status: 404, description: "Room not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async deleteRoom(
      @Param('id') roomId: string,
      @GetUser('id') userId: string
  )
  { return await this.roomsService.remove(roomId, userId) }
}
