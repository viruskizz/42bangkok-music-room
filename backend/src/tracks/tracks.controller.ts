import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode } from '@nestjs/common';
import { TracksService } from './tracks.service.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResponseTrackDto } from './dto/response-track.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('tracks')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({summary: 'Register new track'})
  @ApiOkResponse({type: ResponseTrackDto})
  @ApiResponse({status: 400, description: "Error DTO"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  create(@Body() createTrackDto: CreateTrackDto, @GetUser('id') userId: string) {
    return this.tracksService.create(userId, createTrackDto);
  }

  @Get()
  @HttpCode(200)
  @ApiOperation({summary: "Get all track"})
  @ApiOkResponse({type: [ResponseTrackDto]})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  findAll() {
    return this.tracksService.findAll();
  }

  @Get(':id')
  @HttpCode(200)
  @ApiOperation({summary: "Get track by track ID"})
  @ApiOkResponse({type: ResponseTrackDto})
  @ApiResponse({status: 404, description: "Not found track"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  findOne(@Param('id') id: string) {
    return this.tracksService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({summary: "Update track by track ID"})
  @ApiOkResponse({type: ResponseTrackDto})
  @ApiResponse({status: 400, description: "Error DTO"})
  @ApiResponse({status: 404, description: "Not found track"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  update(@Param('id') id: string, @Body() updateTrackDto: UpdateTrackDto, @GetUser('id') userId: string) {
    return this.tracksService.update(id, updateTrackDto, userId);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({summary: "Soft remove track by track ID"})
  @ApiResponse({status: 404, description: "Not found track"})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  remove(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.tracksService.remove(id, userId);
  }
}
