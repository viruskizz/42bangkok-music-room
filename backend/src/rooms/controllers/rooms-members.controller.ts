import { Controller, Delete, HttpCode, Param, Post, UseGuards } from "@nestjs/common";
import { RoomsMembersService } from "../services/rooms-members.service.js";
import { GetUser } from "../../common/decorators/get-user.decorator.js";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard.js";
import { ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";


@Controller('rooms/:id/members')
export class RoomsMembersController {

  constructor(private readonly roomsMembersService: RoomsMembersService) { }


  @Post()
  @HttpCode(201)
  @ApiOperation({summary: "Join user to spacific room"})
  @ApiResponse({status: 201, description: "Join successful"})
  @ApiResponse({status: 400, description: "Room error"})
  @ApiResponse({status: 404, description: "User not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async join(
    @Param('id') roomId: string,
    @GetUser('id') userId: string
  ) { return await this.roomsMembersService.join(roomId, userId) }



  @Delete()
  @HttpCode(204)
  @ApiOperation({summary: "Leave user from spacific room"})
  @ApiResponse({status: 204, description: "Remove successful"})
  @ApiResponse({status: 404, description: "User Or Room not found"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  async leave(
    @Param('id') roomId: string,
    @GetUser('id') userId: string
  ) { return await this.roomsMembersService.leave(roomId, userId) }
}