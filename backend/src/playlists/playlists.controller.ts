import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PlaylistsService } from './playlists.service.js';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PlayListCreateDto } from './dto/playlist-create.dto.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { PlayListResponseDto } from './dto/playlist-response.dto.js';
import { PlaylistTrackDto } from './dto/playlist-track.dto.js';
import { PlaylistTrackReOrderDto } from './dto/playlist-track-re-order.dto.js';

@Controller('playlists')
export class PlaylistsController {

    constructor( private playlistsService: PlaylistsService ) {}

    // /playlist (crate)
    @Post()
    @HttpCode(201)
    @ApiOperation({
        summary: "Create new playlist",
        description: "User can own playlists"
    })
    @ApiResponse({
        status: 400,
        description: "Error PlayListCreateDto"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async create(
        @GetUser('id') userId: string,
        @Body() playlistCreateDto: PlayListCreateDto
    ): Promise<boolean> {
        return await this.playlistsService.create(playlistCreateDto, userId)
    }

    

    // /playlists/:id (delete)
    @Delete(":id")
    @HttpCode(204)
    @ApiOperation({
        summary: "Delete playlist"
    })
    @ApiResponse({
        status: 400,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Only Owner can delete playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async delete(
        @GetUser('id') userId: string,
        @Param('id') playlistId: string
    ): Promise<boolean> {
        return await this.playlistsService.delete(playlistId, userId)
    }


    @Get()
    @HttpCode(200)
    @ApiOperation({
        summary: "Get Playlist of user"
    })
    @ApiOkResponse({
        type: [PlayListResponseDto]
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async getPlaylistsByUser(
        @GetUser('id') userId: string
    ): Promise<PlayListResponseDto[]> {
        return this.playlistsService.getByUser(userId)
    }

    
    @Get(":id")
    @ApiOperation({
        summary: "Get Playlist by Playlist ID"
    })
    @ApiOkResponse({
        type: PlayListResponseDto
    })
    @ApiResponse({
        status: 400,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async getPlaylists(
        @Param('id') playlistId: string
    ): Promise<PlayListResponseDto> {
        return await this.playlistsService.get(playlistId)
    }


    // /playlists/:id/tracks (addTrack)
    @Post(":id/tracks")
    @ApiOperation({
        summary: "Add Track ID to Playlist"
    })
    @ApiResponse({
        status: 400,
        description: "Dto error"
    })
    @ApiResponse({
        status: 404,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async addTrack(
        @Param('id') playlistId: string,
        @Body() addTrackDto: PlaylistTrackDto
    ): Promise<boolean> {
        return await this.playlistsService.addTrack(playlistId, addTrackDto.id)
    }


    // /playlists/:id/track (removeTrack)
    @Delete(":playlistId/tracks/:trackId")
    @HttpCode(204)
    @ApiOperation({
        summary: "Remove Track ID from Playlist"
    })
    @ApiOkResponse({
        type: Boolean
    })
    @ApiResponse({
        status: 404,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 404,
        description: "Not found track"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async removeTrack(
        @Param('playlistId') playlistId: string, 
        @Param('trackId') trackId: string
    ): Promise<boolean> {
        return await this.playlistsService.removeTrack(playlistId, trackId)
    }


    @Patch(":id/tracks")
    @HttpCode(204)
    @ApiOperation({
        summary: "Re Orders Track ID in Playlist"
    })
    @ApiOkResponse({
        type: Boolean
    })
    @ApiResponse({
        status: 400,
        description: "Dto error"
    })
    @ApiResponse({
        status: 400,
        description: "Error Index out of bound"
    })
    @ApiResponse({
        status: 404,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async reOrderTrack(
        @Body() order: PlaylistTrackReOrderDto,
        @Param('id') playlistId: string
    ) {
        return await this.playlistsService
            .reOrderTrack(playlistId, order.from, order.to)
    }

    
    @Delete(":id/tracks")
    @HttpCode(204)
    @ApiOperation({
        summary: "Re Orders Track ID in Playlist"
    })
    @ApiOkResponse({
        type: Boolean
    })
    @ApiResponse({
        status: 404,
        description: "Not found playlist"
    })
    @ApiResponse({
        status: 403,
        description: "Error Forbidden"
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth("JWT-auth")
    async reset(
        @Param("id") playlistId: string
    ){
        return this.playlistsService.reset(playlistId)
    }
}
