** profile


1. Track endpoints
Method	Endpoint	Purpose
- GET	/api/tracks/?query=	List tracks or search using query parameters
- GET	/api/tracks/:trackId	Get track metadata

Example search:
GET /api/tracks?q=interstellar&limit=20


2. Room endpoints
(should returns playlist / playback / guests as well???)
- Method	Endpoint	Purpose
- POST	/api/rooms	Create a room
- GET	/api/rooms/?query	List rooms or search using query parameters
- GET	/api/rooms/:roomId	Get room information
- POST	/api/rooms/:roomId/join	Join a room
- POST	/api/rooms/:roomId/leave	Leave a room
- DELETE	/api/rooms/	Remove a room
- PATCH	/api/rooms/	Update a room



3. Playlist endpoints
Method	Endpoint	Purpose	Permission
- GET	/api/rooms/:roomId/playlist				Get playlist in playback order	Member (no search)
- POST	/api/rooms/:roomId/playlist/tracks			Add a track	Member
- DELETE	/api/rooms/:roomId/playlist/tracks/:entryId		Remove a track	Owner / host
- POST	/api/rooms/:roomId/playlist/tracks/:entryId/votes	Vote for a track	Member
- DELETE	/api/rooms/:roomId/playlist/tracks/:entryId/votes	Remove a vote	Member
- PATCH	/api/rooms/:roomId/playlist/reorder			Manually reorder / pin a track	Host
- POST	/api/rooms/:roomId/playlist/reset-votes			Reset all votes	Host / authorized
- POST	/api/rooms/:roomId/playlist/reset			Reset the entire playlist	Host / authorized


4. Playback endpoints (memory only / no DB)
Method	Endpoint						Purpose	Permission
- GET	/api/rooms/:roomId/playback				Get current playback state	Member
- POST	/api/rooms/:roomId/playback/play			Start playback	Host
- POST	/api/rooms/:roomId/playback/pause			Pause playback	Host
- POST	/api/rooms/:roomId/playback/seek			Change playback position	Host
- POST	/api/rooms/:roomId/playback/skip			Skip current track	Host

These playback commands could also be combined into a single endpoint, but keeping them separate makes the API straightforward to understand.



5. WebSocket
Real-time communication
/ws/rooms/:roomId


Client → Backend

These are commands sent through REST in our current design, so the client doesn't need to send playlist or playback commands through WebSocket.

Backend → Clients
Event			Purpose
room_updated		Room information changed
member_joined		A guest joined
member_left		A guest left
track_added		A track was added
track_removed		A track was removed
playlist_delta		Playlist entries or positions changed
playlist_reset		Playlist was reset
votes_reset		Votes were reset
playback_updated	Playback state changed
track_changed		Current track changed
playback_sync		Periodic synchronization snapshot


1. Whether guests can remove only their own tracks or whether only the host can remove tracks.
2. Whether resetting the playlist immediately stops playback and clears playback history.
3. Whether joining and leaving should be handled through REST, WebSocket, or both.
4. Whether playback commands should remain separate endpoints or become one generic command endpoint.
I'd keep this as the current API proposal. It covers the functionality we've discussed without prematurely committing to PostgreSQL or NoSQL.
