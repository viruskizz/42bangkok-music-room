import { VoteObj } from "../models/vote.model.js"

export interface IVoteRepository {

    // CRUD Playlist
    createPlayList(playlistId: string): Promise<boolean>
    deletePlayList(playlistId: string): Promise<boolean>

    // CRUD Vote
    createVote(playListId: string, trackId: string): Promise<boolean>
    deleteVote(voteId: string): Promise<boolean>
    getVote(voteId: string): Promise<VoteObj>
    getVote(playListId: string, trackId: string): Promise<VoteObj>
    getVoteByPlayList(playListId: string): Promise<VoteObj[]>
    
    // Manage Vote
    addVote(voteId: string, voterId: string): Promise<boolean>
    deVote(voteId: string, voterId: string): Promise<boolean>
    resetVoteAll(playListId: string): Promise<void>
    resetVote(voteId: string): Promise<void>
}

export const I_VOTE_REPOSITORY = Symbol('I_VOTE_REPOSITORY')