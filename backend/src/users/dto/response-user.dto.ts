import { ApiProperty } from "@nestjs/swagger"

export class ResponseUserDto {
  @ApiProperty({
    description: "User ID",
    example: "user-uuid"
  })
  id: string

  @ApiProperty({
    description: "Email for Identity",
    example: "handsome_cadet@cadet.in.th"
  })
  email: string

  @ApiProperty({
    description: "Refresh token"
  })
  refreshToken: string
}