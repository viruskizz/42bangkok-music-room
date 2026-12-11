import { Track } from './track.model.js'

export class PlayList {
    id: string
    name: string
    owner: string
    describe: string | null
    tracks: Track[]
}