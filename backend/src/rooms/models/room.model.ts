export class Room {
    public id: string
    public name: string
    public description: string | null
    public genre: string | null
    public owner: string
    public members: Set<string> = new Set<string>()
    public trackId: Set<string> = new Set<string>()
}