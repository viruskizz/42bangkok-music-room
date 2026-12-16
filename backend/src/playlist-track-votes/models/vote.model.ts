import { randomUUID } from "node:crypto";

export class Vote {
    id: string
    readonly playListId: string
    readonly trackId: string
    private _voterIds: Set<string>

    constructor(playListId: string, trackId: string) {
        this.id = randomUUID()
        this.playListId = playListId
        this.trackId = trackId
        this._voterIds = new Set<string>()
    }

    get point(): number {
        return this._voterIds.size
    }

    increase(voterId: string): boolean {
        this._voterIds.add(voterId)
        return true
    }

    decrease(voterId: string): boolean {
        return this._voterIds.delete(voterId)
    }

    resetVote(): void {
        this._voterIds.clear()
    }

    isVoted(voterId: string) {
        return this._voterIds.has(voterId)
    }

    toObj(): VoteObj {
        return {
                id: this.id,
                playListId: this.playListId,
                trackId: this.trackId,
                point: this._voterIds.size,
                voter: [...this._voterIds]
        }
    }
}

export type VoteObj = {
    id: string
    playListId: string
    trackId: string
    point: number
    voter: string[]
}
