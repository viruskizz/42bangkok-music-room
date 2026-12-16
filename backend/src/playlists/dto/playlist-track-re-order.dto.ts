import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsNumber, IsPositive, Min } from "class-validator"

export class PlaylistTrackReOrderDto {

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    @ApiProperty({
        description: "Order index number of track"
    })
    from: number

    @IsNotEmpty()
    @Min(0)
    @ApiProperty({
        description: "Order index number of track"
    })
    to: number
}