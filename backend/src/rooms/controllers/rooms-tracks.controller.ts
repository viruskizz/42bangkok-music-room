import { Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { RoomsTracksService } from "../services/rooms-tracks.service.js";
import { GetUser } from "../../common/decorators/get-user.decorator.js";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard.js";
import { ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { ResponseRoomTrackDto } from "../dto/response-room-track.dto.js";


@Controller('rooms/:id/tracks')
export class RoomsTracksController {

  constructor(private readonly roomsTracksService: RoomsTracksService) { }


  @Post('rebalance')
  @HttpCode(200)
  @ApiOperation({summary: "Re balance position of track in specific room"})
  @ApiResponse({status: 400, description: "Room error"})
  @ApiResponse({status: 404, description: "Track Or User not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async rebalanceRoomTrack(
    @Param('id') roomId: string,
    @GetUser('id') userId: string
  ){
    await this.roomsTracksService.rebalanceRoomTracks(roomId, userId)
  }


  @Post(':trackId')
  @HttpCode(201)
  @ApiOperation({summary: "Add track to specific room"})
  @ApiResponse({status: 400, description: "Room error"})
  @ApiResponse({status: 404, description: "Track Or User not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async add(
    @Param('id') roomId: string,
    @Param('trackId') trackId: string,
    @GetUser('id') userId: string
  ) { return await this.roomsTracksService.add(roomId, trackId, userId) }


  @Delete(':trackId')
  @HttpCode(204)
  @ApiOperation({summary: "Remove track to specific room"})
  @ApiResponse({status: 400, description: "Room error"})
  @ApiResponse({status: 404, description: "Track Or User not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async remove(
    @Param('id') roomId: string,
    @Param('trackId') trackId: string,
    @GetUser('id') userId: string
  ) { return await this.roomsTracksService.remove(roomId, trackId, userId) }


  @Patch(':trackId')
  @HttpCode(200)
  @ApiOperation({summary: "Move track to specific position, use either after, before"})
  @ApiResponse({status: 400, description: "Error query key"})
  @ApiResponse({status: 404, description: "Error track not found"})
  @ApiResponse({status: 409, description: "Error position, should call rebalance before move"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async move(
    @Param('id') roomId: string,
    @Param('trackId') trackId: string,
    @GetUser('id') userId: string,
    @Query('after') after: number,
    @Query('before') before: number
  ) {return await this.roomsTracksService.move(roomId, trackId, userId, after, before)}


  @Get(':trackId')
  @ApiResponse({status: 200, type: ResponseRoomTrackDto})
  @ApiResponse({status: 404, description: "Error track not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async findByRoomTrack(
    @Param('id') roomId: string,
    @Param('trackId') trackId: string
  ) {
    return await this.roomsTracksService.findByRoomTrack(roomId, trackId)
  }

}
