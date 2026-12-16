import { Injectable } from "@nestjs/common"
import { Vote, VoteObj } from "../models/vote.model.js"
import { IVoteRepository } from "./vote.repository.js"
import { 
    DuplicateItemException,
    NotFoundPlayListException,
    NotFoundVoteException,
    NotFoundVoterException
} from "./exception.js"


@Injectable()
export class InMemoryVoteRepository implements IVoteRepository {

    // use map for access time O1 complexcity
    // _votes: Map<Vode.id, Vote>
    private _votes: Map<string, Vote>

    // private _votes: Map<playListId: string, Map<trackId: string, Vote>>
    // use map for access time O1 complexcity
    private _playlistVotes: Map<string, Map<string, Vote>>

    constructor() {
        this._votes = new Map<string, Vote>()
        this._playlistVotes = new Map<string, Map<string, Vote>>()
    }

    // Playlist handling
    async createPlayList (playlistId: string): Promise<boolean> {
        if (this._playlistVotes.get(playlistId)) 
            throw new DuplicateItemException()
        this._playlistVotes.set(playlistId, new Map<string, Vote>())
        return true
    }

    async deletePlayList (playlistId: string): Promise<boolean> {
        const playListVotes = this._playlistVotes.get(playlistId)
        if (!playListVotes) throw new NotFoundPlayListException()

        // remove all vote in this playlist
        const votes = [...playListVotes.values()] 
        votes.forEach(v => this._votes.delete(v.id))

        return this._playlistVotes.delete(playlistId)
    }

    // Vote handling
    async createVote(playListId: string, trackId: string): Promise<boolean> {

        const playListVotes = this._playlistVotes.get(playListId)
        if(!playListVotes)
            throw new NotFoundPlayListException()

        if (playListVotes.get(trackId)) 
            throw new DuplicateItemException()

        const vote = new Vote(playListId, trackId)

        //keep vote to Map for quick query
        this._votes.set(vote.id, vote)
        this._playlistVotes.get(playListId)?.set(trackId, vote)

        return true
    }

    async deleteVote(voteId: string): Promise<boolean> {
        const vote = this._votes.get(voteId)
        if (!vote) throw new NotFoundVoteException()

        const playlist = this._playlistVotes.get(vote.playListId)
        if (!playlist) throw new NotFoundPlayListException()

        // delete
        playlist.delete(vote.trackId)
        this._votes.delete(vote.id)
        return true
    }

    async addVote(voteId: string, voterId: string): Promise<boolean> {
        const vote = this._votes.get(voteId)
        if (!vote) throw new NotFoundVoteException()
        if (vote.isVoted(voterId)) throw new DuplicateItemException()
        return vote.increase(voterId)
    }
 
    async deVote(voteId: string, voterId: string): Promise<boolean> {
        const vote = this._votes.get(voteId)
        if (!vote) throw new NotFoundVoteException()
        if (!vote.isVoted(voterId)) throw new NotFoundVoterException()
        return vote.decrease(voterId)
    }

    async resetVoteAll(playListId: string): Promise<void> {
        const votes = this._playlistVotes.get(playListId)
        if(!votes) throw new NotFoundPlayListException()

        for(let vote of votes.values()) {
            vote.resetVote()
        }
    }

    async resetVote(voteId: string): Promise<void> {
        const vote = this._votes.get(voteId)
        if (!vote) throw new NotFoundVoteException()
        vote.resetVote()
    }

    // // must clone for protect data from external
    async getVoteByPlayList(playListId: string): Promise<VoteObj[]> {
        const playListVotes = this._playlistVotes.get(playListId)
        if (!playListVotes) throw new NotFoundPlayListException()

        const votes = playListVotes.values()
        const voteObj: VoteObj[] = []
        for(let vote of votes) {
            voteObj.push(vote.toObj())
        }
        return voteObj
    }

    // must clone for protect data from external
    getVote(voteId: string): Promise<VoteObj>
    getVote(playListId: string, trackId: string): Promise<VoteObj>
    async getVote(idOrPlayListId: string,trackId?: string)
    : Promise<VoteObj> {
        const vote = trackId === undefined
            ? this._votes.get(idOrPlayListId)
            : this._playlistVotes.get(idOrPlayListId)?.get(trackId)
        if (!vote) throw new NotFoundVoteException()
        return vote.toObj()
    }
}
