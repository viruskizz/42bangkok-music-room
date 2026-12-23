import { ApiProperty } from "@nestjs/swagger"

export abstract class ResponseBaseDto<T> {
    
    @ApiProperty({description: "UUID"})
    id: string
    
    @ApiProperty({description: "Create time for Audit tail"})
    createdAt: Date

    @ApiProperty({description: "Create by user ID"})
    createdBy: string

    @ApiProperty({description: "Update time for Audit tail"})
    updatedAt: Date

    @ApiProperty({description: "Update by user ID"})
    updatedBy: string

    constructor(dto: Partial<T>) {
      Object.assign(this, dto);
    }
}