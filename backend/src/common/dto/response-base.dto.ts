import { ApiProperty } from "@nestjs/swagger"

export abstract class ResponseBaseDto {
    
    @ApiProperty({description: "UUID", type: String, format: 'uuid'})
    id: string
    
    @ApiProperty({description: "Create time for Audit tail"})
    createdAt: Date

    @ApiProperty({description: "Create by user ID", type: String, format: 'uuid'})
    createdBy: string

    @ApiProperty({description: "Update time for Audit tail"})
    updatedAt: Date

    @ApiProperty({description: "Update by user ID", type: String, format: 'uuid'})
    updatedBy: string
}