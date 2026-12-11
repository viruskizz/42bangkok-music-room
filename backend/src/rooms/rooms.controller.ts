import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { RoomCreateDto } from './dto/room-create.dto.js';
import { RoomsService } from './rooms.service.js';
import { RoomUpdateDto } from './dto/room-update.dto.js';
import { RoomQueryDto } from './dto/room-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import type { UserSafety } from '../users/User.js';

/**





 */

@Controller('rooms')
export class RoomsController {

    constructor( private roomsService: RoomsService ) {}
    
    // - POST	/api/rooms	Create a room
    @Post()
    @ApiOperation({
        summary: 'Register a new room',
        description: 'Create a new room with user has permission'
    })
    @ApiOkResponse({
        type: RoomResponseDto,
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async createRoom(
        @GetUser('id') userId: string, 
        @Body() roomsCreateDto :RoomCreateDto
    ): Promise<RoomResponseDto>
    {
        return await this.roomsService.createRoom(userId, roomsCreateDto)
    }

    // - PATCH	/api/rooms/	Update a room
    @Patch(':id')
    @ApiOperation({
        summary: 'Update existing room',
        description: 'Update room name, setting etc'
    })
    @ApiOkResponse({
        type: RoomResponseDto
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async updateRoom(
        @Param('id') roomId: string,
        @Body() roomUpdateDto: RoomUpdateDto,
        @GetUser('id') userId: string
    ): Promise<RoomResponseDto>
    {
        return await this.roomsService.updateRoom(roomId, roomUpdateDto, userId)
    }

    // - GET	/api/rooms/:roomId	Get room information
    @Get(':id')
    @ApiOperation({
        summary: 'Get room by ID',
        description: 'This API is in construction, it can change in future'
    })
    @ApiOkResponse({
        type: RoomResponseDto,
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async getRoom(@Param('id') id: string): Promise<RoomResponseDto>{
        return await this.roomsService.getRoom(id)
    }

    // - GET	/api/rooms/?query	List rooms or search using query parameters
    @Get()
    @ApiOperation({
        summary: 'List rooms or search using query parameters'
    })
    @ApiOkResponse({
        type: Promise<RoomResponseDto[]>
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async getRooms(@Query() query: RoomQueryDto): Promise<RoomResponseDto[]>{
        return await this.roomsService.getRooms(query)
    }

    // - DELETE	/api/rooms/	Remove a room
    @Delete(':id')
    @HttpCode(204)
        @ApiOperation({
        summary: 'Delete specific room'
    })
    @ApiOkResponse({
        type: Promise<void>
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async deleteRoom(
        @Param('id') roomId: string,
        @GetUser('id') userId: string
    )
    {
        return await this.roomsService.deleteRoom(roomId, userId)
    }

    // - POST	/api/rooms/:roomId/join	Join a room
    @Post(':id/join')
    @HttpCode(200)
    @ApiOperation({
        summary: 'Join User to room members'
    })
    @ApiOkResponse({
        type: Promise<RoomResponseDto>
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async joinRoom(
        @Param('id') roomId: string, 
        @GetUser('id') userId: string) 
    {
        return this.roomsService.joinRoom(roomId, userId)
    }

    // - POST	/api/rooms/:roomId/leave	Leave a room
    @Post(':id/leave')
    @HttpCode(204)
    @ApiOperation({
        summary: 'Leave User from room members'
    })
    @ApiOkResponse({
        type: Promise<RoomResponseDto>
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async leaveRoom(
        @Param('id') roomId: string, 
        @GetUser('id') userId: string) 
    {
        return this.roomsService.leaveRoom(roomId, userId)
    }

}
