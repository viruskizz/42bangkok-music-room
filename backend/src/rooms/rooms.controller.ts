import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { RoomCreateDto } from './dto/room-create.dto.js';
import { RoomsService } from './rooms.service.js';
import { RoomUpdateDto } from './dto/room-update.dto.js';
import { RoomQueryDto } from './dto/room-query.dto.js';

/**



- POST	/api/rooms/:roomId/leave	Leave a room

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
    async createRoom(@Body() roomsCreateDto :RoomCreateDto): Promise<RoomResponseDto>{
        return await this.roomsService.createRoom(roomsCreateDto)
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
    async updateRoom(
        @Param('id') id: string, 
        roomUpdateDto: RoomUpdateDto)
        : Promise<RoomResponseDto>
    {
        return await this.roomsService.updateRoom(id, roomUpdateDto)
    }

    // - GET	/api/rooms/:roomId	Get room information
    @ApiOperation({
        summary: 'Get room by ID',
        description: 'This API is in construction, it can change in future'
    })
    @ApiOkResponse({
        type: RoomResponseDto,
    })
    @Get(':id')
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
    async getRooms(@Query() query: RoomQueryDto): Promise<RoomResponseDto[]>{
        return await this.roomsService.getRooms(query)
    }

    // - DELETE	/api/rooms/	Remove a room
    @Delete(':id')
    @HttpCode(204)
    async deleteRoom(@Param('id') id: string) {}

    // - POST	/api/rooms/:roomId/join	Join a room
    // async joinRoom(@Param('id') id: string) {
        // use userId from AuthGuard
        // this.roomsService.joinRoom()
    // }

}
