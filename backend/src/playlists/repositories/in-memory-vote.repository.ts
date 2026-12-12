export class Vote {
    playListId: string
    trackId: string
    private voterIds: string[]

    constructor(playListId: string, trackId: string, voterId?: string) {
        this.playListId = playListId
        this.trackId = trackId
        if (voterId) {
            this.voterIds = [voterId]
        }
    }

    get point(): number {
        return this.voterIds.length
    }

    increase(voterId: string): boolean {
        this.voterIds.push(voterId)
        return true
    }

    decrease(voterId: string): boolean {
        let idx = this.voterIds.indexOf(voterId)
        if (idx === -1) return false
        this.voterIds.splice(idx, 1)
        return true
    }

    resetVote(): boolean {
        this.voterIds = []
        return true
    }

    isVoted(voterId: string) {
        return this.voterIds.includes(voterId)
    }

    clone() {
        const voteClone = new Vote(this.playListId, this.trackId)
        voteClone.voterIds = [...this.voterIds]
        return voteClone
    }
}

export class InMemoryVoteRepository {

    // private _votes: Map<playListId: string, Map<trackId: string, Vote>>
    // use map for access time O1 complexcity
    private _votes: Map<string, Map<string, Vote>>

    constructor() {
        this._votes = new Map<string, Map<string, Vote>>()
    }

    addVote(playListId: string, trackId: string, voterId: string): boolean {
       
        let vote = this._get(playListId, trackId)
        if (!vote) {
            vote = new Vote(playListId, trackId, voterId)
            this._votes.get(playListId)!.set(trackId, vote)
        } else {
            if (vote.isVoted(voterId)) return false
            vote.increase(voterId)
        }

        return true
    }

    
    devote(playListId: string, trackId: string, voterId: string): boolean {
        const vote = this._get(playListId, trackId)
        if (vote && vote.isVoted(voterId)) {
            return vote.decrease(voterId) 
        }
        return false
    }

    
    resetVoteAll(playListId: string): boolean {
        const votes = this._gets(playListId)
        if(!votes) return false

        for(let vote of votes.values()) {
            vote.resetVote()
        }

        return true
    }

    
    resetVote(playListId: string, trackId: string): boolean {
        const vote = this._get(playListId, trackId)
        if (vote) return vote.resetVote()
        return false
    }

    private _gets(playListId: string): Map<string,Vote>|undefined {
        return this._votes.get(playListId)
    }

    
    private _get(playListId: string, trackId: string): Vote | undefined {
        let votes = this._votes.get(playListId)
        if (!votes) {
            votes = new Map<string, Vote>()
            this._votes.set(playListId, votes)
        }
        return votes.get(trackId)
    }

    // must clone for protect data from external
    gets(playListId: string): Map<string,Vote>|undefined {
        const internalVotes = this._votes.get(playListId)
        if (!internalVotes) return undefined
        const cloneVotes = new Map<string, Vote>()
        for (let vote of internalVotes.values()) {
            cloneVotes.set(vote.trackId, vote.clone())
        }
        return cloneVotes
    }

    // must clone for protect data from external
    get(playListId: string, trackId: string): Vote | undefined {
        const internalVotes = this._votes.get(playListId)
        if (!internalVotes) return undefined
        const internalVote = internalVotes.get(trackId)
        if (!internalVote) return undefined
        return internalVote.clone()
    }
}