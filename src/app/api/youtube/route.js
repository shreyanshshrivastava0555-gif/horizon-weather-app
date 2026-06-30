import { NextResponse } from 'next/server';
import yts from 'yt-search';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get('location');

    if (!location || !location.trim()) {
      return NextResponse.json({ error: 'Location parameter is required for YouTube search.' }, { status: 400 });
    }

    const searchQuery = `${location.trim()} travel guide weather`;
    
    // Search YouTube
    const searchResults = await yts(searchQuery);
    
    if (!searchResults || !searchResults.videos) {
      return NextResponse.json([]);
    }

    // Return the top 3 videos
    const videos = searchResults.videos.slice(0, 4).map(video => ({
      videoId: video.videoId,
      title: video.title,
      thumbnail: video.thumbnail,
      url: video.url,
      views: video.views,
      duration: video.timestamp,
      author: video.author.name
    }));

    return NextResponse.json(videos);
  } catch (error) {
    console.error('YouTube Search API Error:', error);
    // Don't fail the whole app if YouTube search fails, just return empty list
    return NextResponse.json([], { status: 200 });
  }
}
