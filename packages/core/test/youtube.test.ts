import { describe, expect, it } from 'vitest';
import { parseYouTubeInput } from '../src/youtube';

describe('parseYouTubeInput', () => {
  it('parses watch URL', () => {
    const r = parseYouTubeInput('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(r?.videoId).toBe('dQw4w9WgXcQ');
    expect(r?.linkType).toBe('video');
  });

  it('parses youtu.be', () => {
    const r = parseYouTubeInput('https://youtu.be/dQw4w9WgXcQ');
    expect(r?.videoId).toBe('dQw4w9WgXcQ');
  });

  it('parses playlist-only URL', () => {
    const r = parseYouTubeInput('https://www.youtube.com/watch?list=PLtest123');
    expect(r?.linkType).toBe('playlist');
    expect(r?.playlistId).toBe('PLtest123');
  });
});
